import { Direction } from '../types/game';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private noiseBuffer: AudioBuffer | null = null;
  private pendingTimers: number[] = [];

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.clearPending();
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private clearPending(): void {
    for (const id of this.pendingTimers) {
      window.clearTimeout(id);
    }
    this.pendingTimers = [];
  }

  private schedule(fn: () => void, delayMs: number): void {
    const id = window.setTimeout(() => {
      this.pendingTimers = this.pendingTimers.filter((t) => t !== id);
      if (this.enabled) fn();
    }, delayMs);
    this.pendingTimers.push(id);
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  /** Pre-cache a short white-noise buffer once to avoid allocating on every arrow escape. */
  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const len = Math.floor(ctx.sampleRate * 0.14);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    volume: number,
    duration: number,
    type: OscillatorType = 'sine',
    delay = 0,
    cutoff = 2400
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(40, freqStart), now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
      }

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(cutoff, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + Math.min(0.01, duration * 0.25));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Ignore audio errors on restricted WebViews
    }
  }

  /** Soft tactile button press click. */
  public playTap(): void {
    this.playTone(540, 390, 0.055, 0.045, 'triangle', 0, 1800);
  }

  /** Cute silly pitch chirp matched to each arrow's direction personality. */
  public playCharacterSqueak(dir: Direction): void {
    switch (dir) {
      case 0: // Dizzy Up
        this.playTone(560, 880, 0.042, 0.075, 'sine', 0.01, 2200);
        break;
      case 1: // Cheeky Right
        this.playTone(460, 740, 0.042, 0.065, 'triangle', 0.01, 2000);
        break;
      case 2: // Goofy Down
        this.playTone(620, 410, 0.042, 0.08, 'sine', 0.01, 1800);
        break;
      case 3: // Sly Left
        this.playTone(500, 680, 0.04, 0.06, 'sine', 0.01, 2100);
        break;
    }
  }

  /** Satisfying arrow escape: crisp wooden pop + streak chime + light air whoosh. */
  public playEscape(streak = 0, dir?: Direction): void {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const semitoneBoost = Math.min(streak, 8);
      const baseFreq = 350 * Math.pow(2, semitoneBoost / 12);

      // Tactile wooden pop + gentle upward pitch flick
      this.playTone(baseFreq, baseFreq * 1.28, 0.095, 0.085, 'sine', 0, 1900);
      // Warm harmonic sparkle
      this.playTone(baseFreq * 1.5, baseFreq * 1.5, 0.032, 0.11, 'triangle', 0.025, 2800);

      if (dir !== undefined) {
        this.playCharacterSqueak(dir);
      }

      // Silky air slide whoosh using cached buffer
      const noise = ctx.createBufferSource();
      noise.buffer = this.getNoiseBuffer(ctx);

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(850, now);
      filter.frequency.exponentialRampToValueAtTime(2500, now + 0.11);
      filter.Q.value = 1.7;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.04, now + 0.016);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);
    } catch {
      // Ignore audio errors
    }
  }

  /** Funny comical bonk + springy rubbery boing when an arrow bumps into another. */
  public playBonk(): void {
    this.playTone(230, 115, 0.135, 0.075, 'triangle', 0, 1100);
    this.schedule(() => {
      this.playTone(170, 290, 0.085, 0.095, 'sine', 0, 1200);
      this.playTone(290, 150, 0.06, 0.11, 'sine', 0.055, 1000);
    }, 42);
  }

  /** Playful cartoon "oops / out of tries" sound on the 3rd bonk. */
  public playGameOver(): void {
    const notes: Array<[number, number, number, number]> = [
      [330, 305, 0.0, 0.16],
      [293.66, 265, 0.16, 0.16],
      [246.94, 175, 0.32, 0.34],
    ];
    for (const [start, end, delay, dur] of notes) {
      this.playTone(start, end, 0.095, dur, 'triangle', delay, 1400);
    }
  }

  /** Magical bright double chime for hints. */
  public playHint(): void {
    this.playTone(587.33, 587.33, 0.075, 0.18, 'sine', 0, 3000);
    this.playTone(880, 880, 0.068, 0.24, 'triangle', 0.075, 3200);
  }

  /** Soft reverse pop for Undo. */
  public playUndo(): void {
    this.playTone(360, 240, 0.08, 0.075, 'sine', 0, 1400);
  }

  /** Quick playful ripple for Shuffle. */
  public playShuffle(): void {
    this.playTone(330, 440, 0.055, 0.055, 'triangle', 0, 2000);
    this.playTone(440, 587.33, 0.055, 0.065, 'triangle', 0.05, 2200);
  }

  /** Joyful marimba victory fanfare. */
  public playVictory(): void {
    const melody: Array<[number, number, number]> = [
      [392.0, 0.0, 0.22],
      [493.88, 0.07, 0.24],
      [587.33, 0.14, 0.26],
      [783.99, 0.22, 0.42],
      [987.77, 0.31, 0.46],
    ];
    for (const [freq, delay, dur] of melody) {
      this.playTone(freq, freq, 0.085, dur, 'sine', delay, 3200);
      this.playTone(freq * 2, freq * 2, 0.022, dur * 0.7, 'triangle', delay, 4200);
    }
  }

  /** Sparkling star pop for trophy stars. */
  public playStar(starNumber: 1 | 2 | 3): void {
    const freqs = [587.33, 698.46, 880.0];
    const f = freqs[starNumber - 1];
    this.playTone(f, f * 1.04, 0.09, 0.18, 'sine', 0, 3400);
    this.playTone(f * 1.5, f * 1.5, 0.032, 0.16, 'triangle', 0.02, 4000);
  }

  /** Upbeat start pop when entering a level. */
  public playLevelStart(): void {
    this.playTone(392, 523.25, 0.07, 0.095, 'sine', 0, 2200);
    this.playTone(523.25, 659.25, 0.05, 0.11, 'triangle', 0.055, 2600);
  }
}

export const sound = new SoundEngine();
