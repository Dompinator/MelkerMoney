class FanAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private noiseFilter: BiquadFilterNode | null = null;
  private noiseGain: GainNode | null = null;
  private oscLow: OscillatorNode | null = null;
  private oscHigh: OscillatorNode | null = null;
  private oscGain: GainNode | null = null;
  private lfo: OscillatorNode | null = null;
  private lfoGain: GainNode | null = null;
  private active = false;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  startFan(initialDb = 38): void {
    if (this.active) {
      this.setIntensity(initialDb);
      return;
    }

    const ctx = this.ensureContext();

    // Limiter/compressor keeps speakers safe even at "1000 dB" visual scale
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -12;
    compressor.knee.value = 18;
    compressor.ratio.value = 8;
    compressor.attack.value = 0.005;
    compressor.release.value = 0.15;
    compressor.connect(ctx.destination);

    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.03;
    masterGain.connect(compressor);

    // Looping pink-ish fan airflow buffer
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.18;
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = buffer;
    noiseSource.loop = true;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = 260;
    noiseFilter.Q.value = 0.9;

    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.85;

    noiseSource.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(masterGain);

    // Dual turbine motor hum oscillators
    const oscLow = ctx.createOscillator();
    oscLow.type = 'sawtooth';
    oscLow.frequency.value = 62;

    const oscHigh = ctx.createOscillator();
    oscHigh.type = 'triangle';
    oscHigh.frequency.value = 124;

    const oscFilter = ctx.createBiquadFilter();
    oscFilter.type = 'lowpass';
    oscFilter.frequency.value = 480;

    const oscGain = ctx.createGain();
    oscGain.gain.value = 0.22;

    oscLow.connect(oscFilter);
    oscHigh.connect(oscFilter);
    oscFilter.connect(oscGain);
    oscGain.connect(masterGain);

    // Mechanical fan wobble LFO
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 6;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.0;
    lfo.connect(lfoGain);
    lfoGain.connect(masterGain.gain);

    noiseSource.start();
    oscLow.start();
    oscHigh.start();
    lfo.start();

    this.masterGain = masterGain;
    this.noiseSource = noiseSource;
    this.noiseFilter = noiseFilter;
    this.noiseGain = noiseGain;
    this.oscLow = oscLow;
    this.oscHigh = oscHigh;
    this.oscGain = oscGain;
    this.lfo = lfo;
    this.lfoGain = lfoGain;
    this.active = true;

    this.setIntensity(initialDb);
  }

  setIntensity(db: number): void {
    if (!this.active || !this.ctx || !this.masterGain || !this.noiseFilter || !this.oscLow || !this.oscHigh || !this.oscGain || !this.lfo || !this.lfoGain) {
      return;
    }

    const now = this.ctx.currentTime;
    const normalized = Math.max(0, Math.min(1, (db - 35) / (1000 - 35)));

    // Audibly louder curve capped safely at 0.36
    const targetGain = 0.03 + Math.pow(normalized, 1.45) * 0.33;
    this.masterGain.gain.setTargetAtTime(targetGain, now, 0.08);

    // Rising fan airflow frequency
    const filterFreq = 240 + Math.pow(normalized, 1.3) * 2400;
    this.noiseFilter.frequency.setTargetAtTime(filterFreq, now, 0.08);

    // Rising motor RPM pitch
    const baseHz = 58 + normalized * 290;
    this.oscLow.frequency.setTargetAtTime(baseHz, now, 0.08);
    this.oscHigh.frequency.setTargetAtTime(baseHz * 2.02, now, 0.08);
    this.oscGain.gain.setTargetAtTime(0.18 + normalized * 0.28, now, 0.08);

    // Mechanical bearing rattle at higher dB
    this.lfo.frequency.setTargetAtTime(6 + normalized * 26, now, 0.08);
    this.lfoGain.gain.setTargetAtTime(normalized > 0.45 ? (normalized - 0.45) * 0.09 : 0, now, 0.08);
  }

  stopFan(): void {
    if (!this.active) return;
    this.active = false;
    try {
      this.noiseSource?.stop();
      this.oscLow?.stop();
      this.oscHigh?.stop();
      this.lfo?.stop();
      this.noiseSource?.disconnect();
      this.noiseFilter?.disconnect();
      this.noiseGain?.disconnect();
      this.oscLow?.disconnect();
      this.oscHigh?.disconnect();
      this.oscGain?.disconnect();
      this.lfo?.disconnect();
      this.lfoGain?.disconnect();
      this.masterGain?.disconnect();
    } catch {
      // Ignore already-stopped nodes
    }
    this.noiseSource = null;
    this.noiseFilter = null;
    this.noiseGain = null;
    this.oscLow = null;
    this.oscHigh = null;
    this.oscGain = null;
    this.lfo = null;
    this.lfoGain = null;
    this.masterGain = null;
  }

  playExplosion(): void {
    this.stopFan();
    const ctx = this.ensureContext();
    const now = ctx.currentTime;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.45, now);
    master.gain.exponentialRampToValueAtTime(0.001, now + 1.8);
    master.connect(ctx.destination);

    // Sub-bass boom drop
    const boomOsc = ctx.createOscillator();
    boomOsc.type = 'sine';
    boomOsc.frequency.setValueAtTime(150, now);
    boomOsc.frequency.exponentialRampToValueAtTime(24, now + 1.1);
    const boomGain = ctx.createGain();
    boomGain.gain.setValueAtTime(0.9, now);
    boomGain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
    boomOsc.connect(boomGain);
    boomGain.connect(master);
    boomOsc.start(now);
    boomOsc.stop(now + 1.25);

    // Blast noise burst
    const len = Math.floor(ctx.sampleRate * 1.7);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.45));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3200, now);
    filter.frequency.exponentialRampToValueAtTime(85, now + 1.5);

    noise.connect(filter);
    filter.connect(master);
    noise.start(now);
    noise.stop(now + 1.7);
  }

  playXpErrorSound(): void {
    try {
      const ctx = this.ensureContext();
      const now = ctx.currentTime;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      gain.connect(ctx.destination);

      // Classic two-tone XP Critical Stop / Ding chord
      const freqs = [523.25, 392.0];
      freqs.forEach((hz, i) => {
        const osc = ctx.createOscillator();
        osc.type = i === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(hz, now);
        osc.connect(gain);
        osc.start(now + i * 0.04);
        osc.stop(now + 0.42);
      });
    } catch {
      // Ignore if AudioContext cannot start
    }
  }

  playIosPingSound(): void {
    try {
      const ctx = this.ensureContext();
      const now = ctx.currentTime;
      const notes = [880, 1174.66, 1318.51]; // Crisp tri-tone chime

      notes.forEach((hz, idx) => {
        const start = now + idx * 0.075;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(hz, start);
        g.gain.setValueAtTime(0.001, start);
        g.gain.linearRampToValueAtTime(0.18, start + 0.012);
        g.gain.exponentialRampToValueAtTime(0.001, start + 0.24);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.26);
      });
    } catch {
      // Ignore if AudioContext cannot start
    }
  }
}

export const fanAudio = new FanAudioEngine();
