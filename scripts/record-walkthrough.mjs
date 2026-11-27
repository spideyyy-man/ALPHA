/**
 * ALPHA V17 — Cinematic HD Walkthrough Screen Recorder (1280x720)
 * Smoothly scrolls all 5 acts and showcases Flagship inspection, 4 Persona Worlds,
 * Sound Plaza carousel + 360° drag momentum + Cutaway, and Bespoke Studio configurator.
 */
import { chromium } from '@playwright/test';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const BASE_URL = process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:5174';
const OUT_DIR = path.resolve('demos');
const RAW_DIR = path.join(OUT_DIR, 'raw');
fs.mkdirSync(RAW_DIR, { recursive: true });

async function smoothScrollToProgress(page, targetProgress, steps = 22, stepDelayMs = 45) {
  const { startY, maxScroll } = await page.evaluate(() => ({
    startY: window.scrollY,
    maxScroll: Math.max(1, document.documentElement.scrollHeight - window.innerHeight),
  }));
  const targetY = Math.round(targetProgress * maxScroll);
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const nextY = startY + (targetY - startY) * ease;
    await page.evaluate((y) => {
      if (window.lenis && typeof window.lenis.scrollTo === 'function') {
        window.lenis.scrollTo(y, { immediate: true });
      } else {
        window.scrollTo(0, y);
      }
    }, nextY);
    await page.waitForTimeout(stepDelayMs);
  }
}

async function safeClick(page, testId, waitAfterMs = 1100) {
  try {
    const loc = page.getByTestId(testId);
    await loc.click({ timeout: 2500, force: true });
    await page.waitForTimeout(waitAfterMs);
    return true;
  } catch {
    return false;
  }
}

async function run() {
  const browser = await chromium.launch({
    headless: false,
    args: ['--window-size=1280,760'],
  });

  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: 1,
    recordVideo: {
      dir: RAW_DIR,
      size: { width: 1280, height: 720 },
    },
  });

  const page = await context.newPage();
  const video = page.video();

  console.log(`Recording ALPHA V17 walkthrough from ${BASE_URL}...`);
  await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
  await page.waitForTimeout(2600);

  // 1. Hero subtle pointer parallax sweep
  await page.mouse.move(420, 340, { steps: 10 });
  await page.waitForTimeout(450);
  await page.mouse.move(860, 320, { steps: 12 });
  await page.waitForTimeout(450);
  await page.mouse.move(640, 360, { steps: 8 });

  // 2. Flagship Showroom Journey (Monolith -> Reference Duo -> Arc -> Master Trio)
  await smoothScrollToProgress(page, 0.145, 22, 42);
  await page.waitForTimeout(900);
  await smoothScrollToProgress(page, 0.21, 20, 42);
  await page.waitForTimeout(900);
  await smoothScrollToProgress(page, 0.258, 20, 42);
  await page.waitForTimeout(1200);

  if (await safeClick(page, 'flagship-select-alpha-studio-duo', 1200)) {
    await safeClick(page, 'flagship-return-btn', 800);
  }

  // 3. Four Grounded Persona Worlds
  await smoothScrollToProgress(page, 0.345, 22, 42); // Explorer
  await page.waitForTimeout(1100);
  await smoothScrollToProgress(page, 0.425, 20, 42); // Creator
  await page.waitForTimeout(1100);
  await smoothScrollToProgress(page, 0.505, 20, 42); // Social One
  await page.waitForTimeout(1100);
  await smoothScrollToProgress(page, 0.578, 20, 42); // Sanctuary
  await page.waitForTimeout(1100);

  // 4. Sound Plaza 5-Product Carousel + 3D Inspection + 360° Drag Coast
  await smoothScrollToProgress(page, 0.74, 24, 42);
  await page.waitForTimeout(1000);
  await safeClick(page, 'exhibition-next-btn', 850);
  await safeClick(page, 'exhibition-next-btn', 850);

  if (await safeClick(page, 'exhibition-inspect-btn', 1100)) {
    await page.mouse.move(640, 360);
    await page.mouse.down();
    await page.mouse.move(880, 340, { steps: 12 });
    await page.mouse.up();
    await page.waitForTimeout(900);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(700);
  }

  // 5. Bespoke Studio Design Lab (Finish swaps + Cutaway + 360° spin)
  await smoothScrollToProgress(page, 0.92, 24, 42);
  await page.waitForTimeout(1000);
  await safeClick(page, 'studio-finish-vermilion', 800);
  await safeClick(page, 'studio-finish-brass', 800);
  await safeClick(page, 'studio-preset-cutaway', 1200);

  await page.mouse.move(540, 360);
  await page.mouse.down();
  await page.mouse.move(760, 350, { steps: 14 });
  await page.mouse.up();
  await page.waitForTimeout(1200);

  await context.close();
  await browser.close();

  const rawWebm = await video.path();
  const finalMp4 = path.join(OUT_DIR, 'alpha-v17-walkthrough.mp4');
  console.log(`Raw WebM saved: ${rawWebm}`);
  execSync(
    `ffmpeg -y -loglevel error -i "${rawWebm}" -vcodec libx264 -crf 20 -preset medium -pix_fmt yuv420p -movflags +faststart "${finalMp4}"`,
    { stdio: 'inherit' }
  );
  fs.rmSync(RAW_DIR, { recursive: true, force: true });
  const sizeMb = (fs.statSync(finalMp4).size / (1024 * 1024)).toFixed(2);
  console.log(`WALKTHROUGH READY: ${finalMp4} (${sizeMb} MB)`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
