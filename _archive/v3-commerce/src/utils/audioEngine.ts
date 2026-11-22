/**
 * Real-time Web Audio API acoustic synthesizer for ALPHA Flagship Store.
 * Generates a warm sub-bass harmonic pulse and tactile UI click feedback.
 */
class AcousticEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private subOsc: OscillatorNode | null = null;
  private harmonicOsc: OscillatorNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private lfo: OscillatorNode | null = null;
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

  public start(baseModulationHz = 2.4): boolean {
    const ctx = this.ensureContext();
    if (!ctx) return false;

    if (!this.masterGain) {
      this.masterGain = ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);

      this.filter = ctx.createBiquadFilter();
      this.filter.type = 'lowpass';
      this.filter.frequency.setValueAtTime(190 + baseModulationHz * 40, ctx.currentTime);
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
      harmonicGain.connect(this.filter);
      this.filter.connect(this.masterGain);
      this.masterGain.connect(ctx.destination);

      this.subOsc.start();
      this.harmonicOsc.start();
      this.lfo.start();
    }

    this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
    this.masterGain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.35);
    this.isEnabled = true;
    return true;
  }

  public stop(): void {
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
    this.subOsc = null;
    this.harmonicOsc = null;
    this.filter = null;
    this.lfo = null;
    this.isEnabled = false;
  }
}

export const acousticEngine = new AcousticEngine();
