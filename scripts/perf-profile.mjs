/**
 * ALPHA Performance Forensics Profiler
 * Measures real browser FPS, frame-time percentiles, Long Tasks (>50ms),
 * JS Heap, WebGL draw calls/triangles/geometries/textures, and scroll responsiveness
 * against the live local server on real GPU-accelerated Chromium.
 */
import { chromium } from '@playwright/test';

const BASE_URL = process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:5174';
const LABEL = process.env.PROFILE_LABEL || 'BEFORE';

async function run() {
  const browser = await chromium.launch({
    headless: false,
    args: ['--window-size=1280,760'],
  });

  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
  });
  const page = await context.newPage();

  const consoleErrors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => consoleErrors.push(String(err)));

  // Instrument Long Tasks & frame times before page load
  await page.addInitScript(() => {
    window.__perf = {
      longTasks: [],
      frames: [],
      lastFrame: 0,
      recording: false,
    };
    try {
      const po = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (window.__perf.recording) {
            window.__perf.longTasks.push({
              start: Math.round(entry.startTime),
              duration: Math.round(entry.duration),
            });
          }
        }
      });
      po.observe({ type: 'longtask', buffered: false });
    } catch {}

    function tick(now) {
      if (window.__perf.recording && window.__perf.lastFrame > 0) {
        window.__perf.frames.push(now - window.__perf.lastFrame);
      }
      window.__perf.lastFrame = now;
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });

  const t0 = Date.now();
  await page.goto(`${BASE_URL}/?debug=1`, { waitUntil: 'load', timeout: 45000 });
  await page.waitForSelector('canvas', { timeout: 30000 });
  const loadMs = Date.now() - t0;
  await page.waitForTimeout(2400);

  // Detect WebGL renderer & initial quality tier
  const envInfo = await page.evaluate(() => {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    let renderer = 'unknown';
    if (gl) {
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      if (dbg) renderer = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL));
    }
    return {
      renderer,
      dpr: window.devicePixelRatio,
      qualityAttr: document.documentElement.dataset.quality || 'unset',
      cores: navigator.hardwareConcurrency,
      memMB: performance.memory
        ? Math.round(performance.memory.usedJSHeapSize / (1024 * 1024))
        : null,
    };
  });

  // Start recording metrics across continuous wheel scrolling through all 5 acts
  await page.evaluate(() => {
    window.__perf.frames = [];
    window.__perf.longTasks = [];
    window.__perf.lastFrame = 0;
    window.__perf.recording = true;
  });

  const stationSnapshots = [];
  const checkpoints = [
    { name: 'Hero', frac: 0.0 },
    { name: 'Flagship Trio', frac: 0.26 },
    { name: 'Worlds Explorer', frac: 0.345 },
    { name: 'Worlds Creator', frac: 0.425 },
    { name: 'Worlds Social', frac: 0.505 },
    { name: 'Worlds Sanctuary', frac: 0.578 },
    { name: 'Sound Plaza', frac: 0.74 },
    { name: 'Studio', frac: 0.92 },
  ];

  const maxScroll = await page.evaluate(
    () => Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
  );

  // Continuous real mouse wheel scroll + checkpoint sampling
  let currentY = 0;
  for (const cp of checkpoints) {
    const targetY = Math.round(cp.frac * maxScroll);
    const delta = targetY - currentY;
    if (delta > 0) {
      const wheelSteps = 12;
      for (let s = 0; s < wheelSteps; s++) {
        await page.mouse.wheel(0, delta / wheelSteps);
        await page.waitForTimeout(55);
      }
      currentY = targetY;
    }
    await page.waitForTimeout(450);

    const snap = await page.evaluate(() => {
      const dbgEl = document.querySelector('[data-testid="debug-readout"]');
      const text = dbgEl ? dbgEl.innerText : '';
      const fpsM = text.match(/FPS\s+(\d+)/i);
      const callsM = text.match(/CALLS\s+(\d+)/i);
      const trisM = text.match(/TRIS\s+([\d,]+)/i);
      return {
        scrollY: Math.round(window.scrollY),
        quality: document.documentElement.dataset.quality || 'unset',
        debugFps: fpsM ? Number(fpsM[1]) : null,
        drawCalls: callsM ? Number(callsM[1]) : null,
        triangles: trisM ? Number(trisM[1].replace(/,/g, '')) : null,
        memMB: performance.memory
          ? Math.round(performance.memory.usedJSHeapSize / (1024 * 1024))
          : null,
      };
    });
    stationSnapshots.push({ station: cp.name, ...snap });
  }

  // Reverse scroll test (Studio -> Flagship)
  for (let s = 0; s < 14; s++) {
    await page.mouse.wheel(0, -Math.round(maxScroll * 0.05));
    await page.waitForTimeout(50);
  }
  await page.waitForTimeout(350);

  const summary = await page.evaluate(() => {
    window.__perf.recording = false;
    const frames = window.__perf.frames.slice().sort((a, b) => a - b);
    const n = frames.length || 1;
    const sum = frames.reduce((a, b) => a + b, 0);
    const avgMs = sum / n;
    const p50 = frames[Math.floor(n * 0.5)] || 0;
    const p95 = frames[Math.floor(n * 0.95)] || 0;
    const maxMs = frames[n - 1] || 0;
    const jankCount = frames.filter((f) => f > 33.4).length; // < 30fps frames
    const severeCount = frames.filter((f) => f > 100).length; // > 100ms stalls
    return {
      frameCount: frames.length,
      avgFps: Number((1000 / Math.max(1, avgMs)).toFixed(1)),
      avgFrameMs: Number(avgMs.toFixed(1)),
      p50FrameMs: Number(p50.toFixed(1)),
      p95FrameMs: Number(p95.toFixed(1)),
      maxFrameMs: Number(maxMs.toFixed(1)),
      jankFramesOver33ms: jankCount,
      severeStallsOver100ms: severeCount,
      longTaskCount: window.__perf.longTasks.length,
      totalLongTaskMs: window.__perf.longTasks.reduce((a, b) => a + b.duration, 0),
      maxLongTaskMs: window.__perf.longTasks.reduce((m, b) => Math.max(m, b.duration), 0),
      finalMemMB: performance.memory
        ? Math.round(performance.memory.usedJSHeapSize / (1024 * 1024))
        : null,
    };
  });

  await browser.close();

  console.log(`\n================ PERF PROFILE [${LABEL}] ================`);
  console.log(JSON.stringify({ loadMs, envInfo, summary, stationSnapshots, consoleErrors }, null, 2));
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
