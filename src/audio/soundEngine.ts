export type MusicTheme = 'none' | 'meadow' | 'forgotten' | 'boss' | 'proposal';
export type SfxName =
  | 'collect'
  | 'golden'
  | 'jump'
  | 'drop'
  | 'pickup'
  | 'blip'
  | 'hurt'
  | 'shoot'
  | 'sword'
  | 'bossHit'
  | 'bossDefeat'
  | 'portal'
  | 'heart'
  | 'shake'
  | 'ufo'
  | 'key'
  | 'button'
  | 'critter';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private currentTheme: MusicTheme = 'none';
  private loopTimer: number | null = null;
  private step = 0;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock() {
    this.ensureContext();
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.stopMusicLoop();
    } else if (this.currentTheme !== 'none') {
      const theme = this.currentTheme;
      this.currentTheme = 'none';
      this.playMusic(theme);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0,
    slideTo?: number
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playSfx(name: SfxName) {
    if (this.muted) return;
    switch (name) {
      case 'collect':
        this.playTone(587.33, 0.09, 'triangle', 0.1, 0);
        this.playTone(880, 0.14, 'triangle', 0.1, 0.06);
        this.playTone(1174.66, 0.18, 'sine', 0.08, 0.11);
        break;
      case 'golden':
        this.playTone(523.25, 0.12, 'triangle', 0.12, 0);
        this.playTone(659.25, 0.12, 'triangle', 0.12, 0.08);
        this.playTone(783.99, 0.12, 'triangle', 0.12, 0.16);
        this.playTone(1046.5, 0.35, 'sine', 0.14, 0.24);
        break;
      case 'jump':
        this.playTone(270, 0.11, 'sine', 0.06, 0, 540);
        break;
      case 'drop':
        this.playTone(480, 0.08, 'triangle', 0.08, 0, 300);
        break;
      case 'pickup':
        this.playTone(659.25, 0.08, 'sine', 0.08, 0);
        this.playTone(987.77, 0.12, 'sine', 0.08, 0.06);
        break;
      case 'blip':
        this.playTone(440 + Math.random() * 90, 0.04, 'square', 0.02, 0);
        break;
      case 'hurt':
        this.playTone(210, 0.16, 'sawtooth', 0.08, 0, 95);
        break;
      case 'shoot':
        this.playTone(720, 0.09, 'triangle', 0.055, 0, 960);
        break;
      case 'sword':
        this.playTone(540, 0.08, 'triangle', 0.08, 0, 190);
        this.playTone(880, 0.06, 'sine', 0.05, 0.02, 420);
        break;
      case 'bossHit':
        this.playTone(160, 0.12, 'square', 0.09, 0, 85);
        this.playTone(320, 0.08, 'triangle', 0.07, 0.03);
        break;
      case 'bossDefeat':
        this.playTone(392, 0.15, 'square', 0.08, 0);
        this.playTone(523.25, 0.15, 'square', 0.08, 0.12);
        this.playTone(659.25, 0.15, 'square', 0.08, 0.24);
        this.playTone(783.99, 0.2, 'triangle', 0.1, 0.36);
        this.playTone(1046.5, 0.5, 'sine', 0.12, 0.52);
        break;
      case 'portal':
        this.playTone(310, 0.28, 'sine', 0.08, 0, 680);
        this.playTone(465, 0.32, 'triangle', 0.07, 0.1, 980);
        break;
      case 'heart':
        this.playTone(523.25, 0.14, 'sine', 0.09, 0);
        this.playTone(659.25, 0.14, 'sine', 0.09, 0.1);
        this.playTone(783.99, 0.22, 'sine', 0.09, 0.2);
        break;
      case 'shake':
        this.playTone(85, 0.35, 'sawtooth', 0.05, 0, 55);
        break;
      case 'ufo':
        this.playTone(320, 0.55, 'sine', 0.07, 0, 640);
        this.playTone(480, 0.55, 'triangle', 0.05, 0.25, 280);
        break;
      case 'key':
        this.playTone(784, 0.1, 'sine', 0.09, 0);
        this.playTone(1046.5, 0.2, 'sine', 0.09, 0.08);
        break;
      case 'button':
        this.playTone(220, 0.09, 'square', 0.07, 0, 440);
        break;
      case 'critter':
        this.playTone(620, 0.06, 'triangle', 0.06, 0, 480);
        break;
    }
  }

  private stopMusicLoop() {
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
  }

  public playMusic(theme: MusicTheme) {
    if (this.currentTheme === theme && this.loopTimer !== null) return;
    this.currentTheme = theme;
    this.stopMusicLoop();
    if (theme === 'none' || this.muted) return;

    this.step = 0;

    if (theme === 'meadow') {
      // Extra-calming warm music-box waltz when in the meadow
      const melody = [
        523.25, 0, 659.25, 0, 587.33, 0, 523.25, 0,
        440.0, 0, 523.25, 0, 493.88, 0, 392.0, 0,
        349.23, 0, 440.0, 0, 523.25, 0, 587.33, 0,
        523.25, 0, 440.0, 0, 392.0, 0, 0, 0,
      ];
      const pad = [
        174.61, 0, 0, 0, 261.63, 0, 0, 0,
        220.0, 0, 0, 0, 196.0, 0, 0, 0,
        174.61, 0, 0, 0, 220.0, 0, 0, 0,
        196.0, 0, 0, 0, 261.63, 0, 0, 0,
      ];
      this.loopTimer = window.setInterval(() => {
        if (this.muted) return;
        const idx = this.step % melody.length;
        if (melody[idx] > 0) this.playTone(melody[idx], 0.45, 'sine', 0.038);
        if (pad[idx] > 0) this.playTone(pad[idx], 0.8, 'sine', 0.025);
        this.step++;
      }, 270);
    } else if (theme === 'forgotten') {
      // Mysterious gothic arpeggio in Forgotten Dimension
      const arp = [
        220, 261.63, 329.63, 415.3, 329.63, 261.63, 220, 196,
        174.61, 220, 261.63, 349.23, 261.63, 220, 164.81, 0,
      ];
      this.loopTimer = window.setInterval(() => {
        if (this.muted) return;
        const idx = this.step % arp.length;
        if (arp[idx] > 0) this.playTone(arp[idx], 0.35, 'triangle', 0.04);
        if (idx % 4 === 0) this.playTone(110, 0.55, 'sine', 0.045);
        this.step++;
      }, 220);
    } else if (theme === 'boss') {
      // Intense fast-paced driving battle theme!
      const lead = [
        440, 523.25, 587.33, 659.25, 587.33, 523.25, 493.88, 440,
        392, 440, 493.88, 523.25, 493.88, 440, 392, 329.63,
        440, 523.25, 659.25, 783.99, 659.25, 587.33, 523.25, 493.88,
        587.33, 523.25, 493.88, 440, 415.3, 440, 523.25, 659.25,
      ];
      const bass = [
        110, 110, 220, 110, 110, 110, 220, 110,
        98, 98, 196, 98, 123.47, 123.47, 196, 98,
        110, 110, 220, 110, 130.81, 130.81, 261.63, 130.81,
        146.83, 146.83, 123.47, 123.47, 110, 220, 110, 220,
      ];
      this.loopTimer = window.setInterval(() => {
        if (this.muted) return;
        const idx = this.step % lead.length;
        this.playTone(lead[idx], 0.11, 'square', 0.032);
        this.playTone(bass[idx], 0.12, 'sawtooth', 0.03);
        this.step++;
      }, 125);
    } else if (theme === 'proposal') {
      // Tender romantic sunset music-box
      const melody = [
        523.25, 0, 659.25, 783.99, 1046.5, 0, 987.77, 0,
        880.0, 0, 783.99, 659.25, 587.33, 0, 0, 0,
        523.25, 0, 587.33, 659.25, 880.0, 0, 783.99, 0,
        659.25, 0, 587.33, 523.25, 523.25, 0, 0, 0,
      ];
      const pad = [
        261.63, 0, 0, 0, 329.63, 0, 0, 0,
        220.0, 0, 0, 0, 196.0, 0, 0, 0,
        174.61, 0, 0, 0, 261.63, 0, 0, 0,
        196.0, 0, 0, 0, 261.63, 0, 0, 0,
      ];
      this.loopTimer = window.setInterval(() => {
        if (this.muted) return;
        const idx = this.step % melody.length;
        if (melody[idx] > 0) this.playTone(melody[idx], 0.55, 'sine', 0.05);
        if (pad[idx] > 0) this.playTone(pad[idx], 0.9, 'sine', 0.032);
        this.step++;
      }, 320);
    }
  }
}

export const soundEngine = new SoundEngine();
