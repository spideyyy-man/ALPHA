/**
 * Real-time Web Audio API acoustic synthesizer for ALPHA Resonance World.
 * Includes AnalyserNode FFT extraction, StereoPannerNode, and 96 BPM kick scheduler.
 */
class AcousticEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private panner: StereoPannerNode | null = null;
  private subOsc: OscillatorNode | null = null;
  private harmonicOsc: OscillatorNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private lfo: OscillatorNode | null = null;
  private freqData: Uint8Array<ArrayBuffer> | null = null;
  private kickIntervalId: number | null = null;
  private nextKickTime = 0;
  private lastKickTime = -10;
  private isEnabled = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private scheduleKickAt(time: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(120, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.35);

    gain.gain.setValueAtTime(0.5, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.35);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.36);
    this.lastKickTime = time;
  }

  private startKickScheduler() {
    if (!this.ctx || this.kickIntervalId !== null) return;
    const beatPeriod = 60 / 96; // 96 BPM
    this.nextKickTime = this.ctx.currentTime + 0.05;

    this.kickIntervalId = window.setInterval(() => {
      if (!this.ctx || !this.isEnabled) return;
      const lookahead = this.ctx.currentTime + 0.1;
      while (this.nextKickTime < lookahead) {
        this.scheduleKickAt(this.nextKickTime);
        this.nextKickTime += beatPeriod;
      }
    }, 25);
  }

  private stopKickScheduler() {
    if (this.kickIntervalId !== null) {
      window.clearInterval(this.kickIntervalId);
      this.kickIntervalId = null;
    }
  }

  public start(baseModulationHz = 2.4): boolean {
    const ctx = this.ensureContext();
    if (!ctx) return false;

    if (!this.masterGain) {
      this.masterGain = ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);

      this.analyser = ctx.createAnalyser();
      this.analyser.fftSize = 512;
      this.analyser.smoothingTimeConstant = 0.8;
      this.freqData = new Uint8Array(this.analyser.frequencyBinCount);

      this.panner = ctx.createStereoPanner();
      this.panner.pan.setValueAtTime(0, ctx.currentTime);

      this.filter = ctx.createBiquadFilter();
      this.filter.type = 'lowpass';
      this.filter.frequency.setValueAtTime(
        190 + baseModulationHz * 40,
        ctx.currentTime
      );
      this.filter.Q.setValueAtTime(3.0, ctx.currentTime);

      this.subOsc = ctx.createOscillator();
      this.subOsc.type = 'sine';
      this.subOsc.frequency.setValueAtTime(55, ctx.currentTime);

      this.harmonicOsc = ctx.createOscillator();
      this.harmonicOsc.type = 'sawtooth';
      this.harmonicOsc.frequency.setValueAtTime(110, ctx.currentTime);

      const harmonicGain = ctx.createGain();
      harmonicGain.gain.setValueAtTime(0.22, ctx.currentTime);

      this.lfo = ctx.createOscillator();
      this.lfo.type = 'sine';
      this.lfo.frequency.setValueAtTime(baseModulationHz, ctx.currentTime);
      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(120, ctx.currentTime);

      this.lfo.connect(lfoGain);
      lfoGain.connect(this.filter.frequency);

      this.subOsc.connect(this.filter);
      this.harmonicOsc.connect(harmonicGain);
      harmonicGain.connect(this.panner);
      this.panner.connect(this.filter);

      this.filter.connect(this.masterGain);
      this.masterGain.connect(this.analyser);
      this.analyser.connect(ctx.destination);

      this.subOsc.start();
      this.harmonicOsc.start();
      this.lfo.start();
    }

    this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
    this.masterGain.gain.exponentialRampToValueAtTime(
      0.08,
      ctx.currentTime + 0.35
    );
    this.isEnabled = true;
    this.startKickScheduler();
    return true;
  }

  public stop(): void {
    this.stopKickScheduler();
    if (!this.ctx || !this.masterGain) {
      this.isEnabled = false;
      return;
    }
    this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
    this.masterGain.gain.exponentialRampToValueAtTime(
      0.0001,
      this.ctx.currentTime + 0.2
    );
    this.isEnabled = false;
  }

  public setFrequency(modulationHz: number): void {
    if (!this.ctx || !this.isEnabled || !this.lfo || !this.filter) return;
    const now = this.ctx.currentTime;
    this.lfo.frequency.setTargetAtTime(modulationHz, now, 0.08);
    this.filter.frequency.setTargetAtTime(180 + modulationHz * 48, now, 0.08);
  }

  public setPan(v: number): void {
    if (!this.ctx || !this.panner) return;
    const clamped = Math.max(-1, Math.min(1, v));
    this.panner.pan.setTargetAtTime(clamped, this.ctx.currentTime, 0.05);
  }

  public getLevels(): {
    level: number;
    bass: number;
    mid: number;
    treble: number;
    kickAge: number;
  } {
    if (!this.ctx || !this.analyser || !this.freqData || !this.isEnabled) {
      return { level: 0, bass: 0, mid: 0, treble: 0, kickAge: 1 };
    }

    this.analyser.getByteFrequencyData(this.freqData);

    let bassSum = 0;
    for (let i = 1; i <= 6; i++) bassSum += this.freqData[i];
    const bass = bassSum / (6 * 255);

    let midSum = 0;
    for (let i = 7; i <= 40; i++) midSum += this.freqData[i];
    const mid = midSum / (34 * 255);

    let trebleSum = 0;
    for (let i = 41; i <= 120; i++) trebleSum += this.freqData[i];
    const treble = trebleSum / (80 * 255);

    const level = (bass + mid + treble) / 3;
    const kickAge = Math.max(
      0,
      Math.min(1, (this.ctx.currentTime - this.lastKickTime) / 0.65)
    );

    return { level, bass, mid, treble, kickAge };
  }

  public playClick(pitch = 680): void {
    if (!this.isEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(
      pitch * 0.45,
      ctx.currentTime + 0.045
    );

    gain.gain.setValueAtTime(0.045, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.05);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.055);
  }

  public dispose(): void {
    this.stopKickScheduler();
    try {
      this.subOsc?.stop();
      this.harmonicOsc?.stop();
      this.lfo?.stop();
      this.ctx?.close();
    } catch {
      // Ignore cleanup errors
    }
    this.ctx = null;
    this.masterGain = null;
    this.analyser = null;
    this.panner = null;
    this.subOsc = null;
    this.harmonicOsc = null;
    this.filter = null;
    this.lfo = null;
    this.freqData = null;
    this.isEnabled = false;
  }
}

export const acousticEngine = new AcousticEngine();
