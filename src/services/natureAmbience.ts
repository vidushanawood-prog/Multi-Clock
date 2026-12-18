export type NatureSoundMode = 'rain' | 'birds' | 'breeze';

export interface NatureAmbienceState {
  enabled: boolean;
  mode: NatureSoundMode;
  volume: number;
}

const STORAGE_KEY = 'meridian_nature_ambience_v1';

class NatureAmbienceEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeNodes: AudioNode[] = [];
  private timers: number[] = [];
  private state: NatureAmbienceState = {
    enabled: false,
    mode: 'rain',
    volume: 0.42,
  };
  private listeners = new Set<(state: NatureAmbienceState) => void>();

  constructor() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<NatureAmbienceState>;
        if (parsed.mode === 'rain' || parsed.mode === 'birds' || parsed.mode === 'breeze') {
          this.state.mode = parsed.mode;
        }
        if (typeof parsed.volume === 'number' && parsed.volume >= 0 && parsed.volume <= 1) {
          this.state.volume = parsed.volume;
        }
      }
    } catch {
      // Ignore storage errors
    }
  }

  public getState(): NatureAmbienceState {
    return { ...this.state };
  }

  public subscribe(listener: (state: NatureAmbienceState) => void): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ mode: this.state.mode, volume: this.state.volume })
      );
    } catch {
      // Ignore storage errors
    }
    const snapshot = this.getState();
    this.listeners.forEach((fn) => fn(snapshot));
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private clearActiveAudio() {
    this.timers.forEach((id) => window.clearInterval(id));
    this.timers = [];
    this.activeNodes.forEach((node) => {
      try {
        if ('stop' in node && typeof (node as AudioBufferSourceNode).stop === 'function') {
          (node as AudioBufferSourceNode).stop();
        }
        node.disconnect();
      } catch {
        // Ignore already-stopped nodes
      }
    });
    this.activeNodes = [];
    if (this.masterGain) {
      try {
        this.masterGain.disconnect();
      } catch {
        // Ignore
      }
      this.masterGain = null;
    }
  }

  private createNoiseBuffer(ctx: AudioContext, seconds = 3, brown = false): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      if (brown) {
        lastOut = (lastOut + 0.028 * white) / 1.028;
        data[i] = lastOut * 2.8;
      } else {
        // Soft pink-tinted white noise
        lastOut = lastOut * 0.65 + white * 0.35;
        data[i] = lastOut;
      }
    }
    return buffer;
  }

  private startSoundscape(mode: NatureSoundMode) {
    this.clearActiveAudio();
    const ctx = this.ensureContext();
    if (!ctx) return;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(
      Math.max(0.01, this.state.volume * 0.45),
      ctx.currentTime + 0.55
    );
    master.connect(ctx.destination);
    this.masterGain = master;

    if (mode === 'rain') {
      // Soft rain bed + gentle droplet shimmer
      const rainSrc = ctx.createBufferSource();
      rainSrc.buffer = this.createNoiseBuffer(ctx, 4, false);
      rainSrc.loop = true;

      const rainFilter = ctx.createBiquadFilter();
      rainFilter.type = 'lowpass';
      rainFilter.frequency.value = 1850;
      rainFilter.Q.value = 0.7;

      const rainGain = ctx.createGain();
      rainGain.gain.value = 0.42;

      rainSrc.connect(rainFilter);
      rainFilter.connect(rainGain);
      rainGain.connect(master);
      rainSrc.start();

      // Subtle warm low rumble
      const baseSrc = ctx.createBufferSource();
      baseSrc.buffer = this.createNoiseBuffer(ctx, 4, true);
      baseSrc.loop = true;
      const baseFilter = ctx.createBiquadFilter();
      baseFilter.type = 'lowpass';
      baseFilter.frequency.value = 340;
      const baseGain = ctx.createGain();
      baseGain.gain.value = 0.35;

      baseSrc.connect(baseFilter);
      baseFilter.connect(baseGain);
      baseGain.connect(master);
      baseSrc.start();

      this.activeNodes.push(rainSrc, rainFilter, rainGain, baseSrc, baseFilter, baseGain);
    } else if (mode === 'breeze') {
      // Gentle rustling leaves & forest wind modulation
      const windSrc = ctx.createBufferSource();
      windSrc.buffer = this.createNoiseBuffer(ctx, 5, true);
      windSrc.loop = true;

      const windFilter = ctx.createBiquadFilter();
      windFilter.type = 'bandpass';
      windFilter.frequency.value = 520;
      windFilter.Q.value = 1.4;

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.14;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 280;
      lfo.connect(lfoGain);
      lfoGain.connect(windFilter.frequency);
      lfo.start();

      const leafSrc = ctx.createBufferSource();
      leafSrc.buffer = this.createNoiseBuffer(ctx, 4, false);
      leafSrc.loop = true;
      const leafFilter = ctx.createBiquadFilter();
      leafFilter.type = 'bandpass';
      leafFilter.frequency.value = 2400;
      leafFilter.Q.value = 2.2;
      const leafGain = ctx.createGain();
      leafGain.gain.value = 0.16;

      windSrc.connect(windFilter);
      windFilter.connect(master);
      leafSrc.connect(leafFilter);
      leafFilter.connect(leafGain);
      leafGain.connect(master);
      windSrc.start();
      leafSrc.start();

      this.activeNodes.push(windSrc, windFilter, lfo, lfoGain, leafSrc, leafFilter, leafGain);
    } else {
      // Forest birds: quiet foliage bed + gentle melodic birdsong chirps
      const bedSrc = ctx.createBufferSource();
      bedSrc.buffer = this.createNoiseBuffer(ctx, 4, true);
      bedSrc.loop = true;
      const bedFilter = ctx.createBiquadFilter();
      bedFilter.type = 'lowpass';
      bedFilter.frequency.value = 460;
      const bedGain = ctx.createGain();
      bedGain.gain.value = 0.18;

      bedSrc.connect(bedFilter);
      bedFilter.connect(bedGain);
      bedGain.connect(master);
      bedSrc.start();
      this.activeNodes.push(bedSrc, bedFilter, bedGain);

      const triggerChirp = () => {
        if (!this.ctx || !this.masterGain || !this.state.enabled) return;
        const now = this.ctx.currentTime;
        const notes = [1950, 2320, 2650, 2940, 2180];
        const baseFreq = notes[Math.floor(Math.random() * notes.length)];
        const chirpCount = Math.random() > 0.45 ? 2 : 3;

        for (let i = 0; i < chirpCount; i++) {
          const t0 = now + i * 0.14;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(baseFreq, t0);
          osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.24, t0 + 0.055);
          osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.92, t0 + 0.11);

          gain.gain.setValueAtTime(0.0001, t0);
          gain.gain.exponentialRampToValueAtTime(0.11, t0 + 0.025);
          gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.12);

          osc.connect(gain);
          gain.connect(this.masterGain);
          osc.start(t0);
          osc.stop(t0 + 0.13);
        }
      };

      triggerChirp();
      const id = window.setInterval(() => {
        if (Math.random() > 0.28) triggerChirp();
      }, 2400);
      this.timers.push(id);
    }
  }

  public toggle(): void {
    this.setEnabled(!this.state.enabled);
  }

  public setEnabled(enabled: boolean): void {
    this.state.enabled = enabled;
    if (enabled) {
      this.startSoundscape(this.state.mode);
    } else {
      this.clearActiveAudio();
    }
    this.emit();
  }

  public setMode(mode: NatureSoundMode): void {
    this.state.mode = mode;
    if (this.state.enabled) {
      this.startSoundscape(mode);
    }
    this.emit();
  }

  public setVolume(volume: number): void {
    const clamped = Math.max(0, Math.min(1, volume));
    this.state.volume = clamped;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(Math.max(0.001, clamped * 0.45), this.ctx.currentTime, 0.08);
    }
    this.emit();
  }
}

export const natureAmbience = new NatureAmbienceEngine();
