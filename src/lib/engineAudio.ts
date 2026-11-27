/**
 * Dynamic Superbike Web Audio Engine
 * Real-time synthesis of inline-4 1000cc superbike acoustics (BMW S1000RR):
 * - Cylinder combustion firing pulses (sawtooth + triangle harmonics)
 * - Deep exhaust sub-bass resonator
 * - Overdrive / waveshaper for throaty mechanical rasp under throttle
 * - High-speed intake & aerodynamic wind rush
 * - Exhaust overrun crackles/pops on throttle release
 * - Tactile UI interaction haptics
 */

export class SuperbikeAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;

  // Synthesis Nodes
  private oscSub: OscillatorNode | null = null;
  private oscMain: OscillatorNode | null = null;
  private oscHarmonic: OscillatorNode | null = null;
  private oscLfo: OscillatorNode | null = null;

  private engineGain: GainNode | null = null;
  private throttleGain: GainNode | null = null;
  private lfoGain: GainNode | null = null;

  private filterResonator: BiquadFilterNode | null = null;
  private filterLowpass: BiquadFilterNode | null = null;
  private waveshaper: WaveShaperNode | null = null;

  // Wind / Rush noise
  private noiseNode: AudioBufferSourceNode | null = null;
  private noiseGain: GainNode | null = null;
  private noiseFilter: BiquadFilterNode | null = null;

  private isMuted: boolean = true;
  private isInitialized: boolean = false;
  private isAccelerating: boolean = false;
  private currentRpm: number = 1100;
  private lastHighRpm: number = 1100;

  constructor() {
    // AudioContext will be initialized on first user interaction
  }

  /** Initialize the Web Audio graph on user gesture */
  public init(): boolean {
    if (this.isInitialized && this.ctx) {
      if (this.ctx.state === "suspended") {
        this.ctx.resume();
      }
      return true;
    }

    try {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;

      if (!AudioContextClass) return false;

      this.ctx = new AudioContextClass();

      // Master output gain
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 0.28, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      // 1. Distortion Waveshaper Curve (throaty exhaust bite)
      this.waveshaper = this.ctx.createWaveShaper();
      this.waveshaper.curve = this.createDistortionCurve(18) as unknown as Float32Array<ArrayBuffer>;
      this.waveshaper.oversample = "4x";

      // 2. Resonant Exhaust Chamber Filter (Simulates tuned manifold)
      this.filterResonator = this.ctx.createBiquadFilter();
      this.filterResonator.type = "bandpass";
      this.filterResonator.Q.value = 3.2;
      this.filterResonator.frequency.value = 240;

      // 3. Lowpass muffler filter
      this.filterLowpass = this.ctx.createBiquadFilter();
      this.filterLowpass.type = "lowpass";
      this.filterLowpass.Q.value = 1.2;
      this.filterLowpass.frequency.value = 2200;

      // Connect filter chain -> waveshaper -> master
      this.filterResonator.connect(this.waveshaper);
      this.waveshaper.connect(this.filterLowpass);

      this.engineGain = this.ctx.createGain();
      this.engineGain.gain.setValueAtTime(0.7, this.ctx.currentTime);
      this.filterLowpass.connect(this.engineGain);
      this.engineGain.connect(this.masterGain);

      // 4. Oscillators for 4-cylinder firing harmonics
      const now = this.ctx.currentTime;
      const baseFreq = 1100 / 30; // ~36.6 Hz at 1100 RPM

      // Sub-bass exhaust thump
      this.oscSub = this.ctx.createOscillator();
      this.oscSub.type = "sine";
      this.oscSub.frequency.setValueAtTime(baseFreq * 0.5, now);

      // Main cylinder firing pulse
      this.oscMain = this.ctx.createOscillator();
      this.oscMain.type = "sawtooth";
      this.oscMain.frequency.setValueAtTime(baseFreq, now);

      // Mechanical cam / valvetrain harmonic
      this.oscHarmonic = this.ctx.createOscillator();
      this.oscHarmonic.type = "triangle";
      this.oscHarmonic.frequency.setValueAtTime(baseFreq * 2, now);

      // Throttle boost gain
      this.throttleGain = this.ctx.createGain();
      this.throttleGain.gain.setValueAtTime(0.4, now);

      // LFO for cylinder pulse rhythm
      this.oscLfo = this.ctx.createOscillator();
      this.oscLfo.frequency.setValueAtTime(baseFreq * 0.25, now);
      this.lfoGain = this.ctx.createGain();
      this.lfoGain.gain.setValueAtTime(0.15, now);
      this.oscLfo.connect(this.lfoGain);

      // Connect oscillators into filter chain
      this.oscSub.connect(this.filterResonator);
      this.oscMain.connect(this.throttleGain);
      this.oscHarmonic.connect(this.throttleGain);
      this.throttleGain.connect(this.filterResonator);

      // Start oscillators
      this.oscSub.start(now);
      this.oscMain.start(now);
      this.oscHarmonic.start(now);
      this.oscLfo.start(now);

      // 5. Procedural Wind / Speed Rush Noise
      this.initWindNoise();

      this.isInitialized = true;
      return true;
    } catch {
      return false;
    }
  }

  /** Procedural aerodynamic wind rush noise buffer */
  private initWindNoise() {
    if (!this.ctx || !this.masterGain) return;

    try {
      const bufferSize = this.ctx.sampleRate * 2;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        // Pink noise filter approximation for deep rushing air
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
        output[i] *= 2.8;
      }

      this.noiseNode = this.ctx.createBufferSource();
      this.noiseNode.buffer = noiseBuffer;
      this.noiseNode.loop = true;

      this.noiseFilter = this.ctx.createBiquadFilter();
      this.noiseFilter.type = "bandpass";
      this.noiseFilter.Q.value = 1.0;
      this.noiseFilter.frequency.value = 450;

      this.noiseGain = this.ctx.createGain();
      this.noiseGain.gain.setValueAtTime(0.04, this.ctx.currentTime);

      this.noiseNode.connect(this.noiseFilter);
      this.noiseFilter.connect(this.noiseGain);
      this.noiseGain.connect(this.masterGain);

      this.noiseNode.start();
    } catch {
      // Wind noise is optional enhancement
    }
  }

  /** S-curve distortion transfer function for metallic exhaust roar */
  private createDistortionCurve(amount: number): Float32Array {
    const k = typeof amount === "number" ? amount : 50;
    const nSamples = 44100;
    const curve = new Float32Array(nSamples);
    const deg = Math.PI / 180;
    for (let i = 0; i < nSamples; ++i) {
      const x = (i * 2) / nSamples - 1;
      curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
    }
    return curve;
  }

  /** Update RPM telemetry in real-time */
  public updateTelemetry(rpm: number, speedKmh: number) {
    if (!this.ctx || !this.isInitialized) return;

    this.currentRpm = rpm;
    const now = this.ctx.currentTime;
    const baseFreq = Math.max(30, rpm / 30); // 4-stroke firing pulse frequency

    // Update cylinder firing frequencies
    if (this.oscMain && this.oscSub && this.oscHarmonic) {
      this.oscSub.frequency.setTargetAtTime(baseFreq * 0.5, now, 0.05);
      this.oscMain.frequency.setTargetAtTime(baseFreq, now, 0.05);
      this.oscHarmonic.frequency.setTargetAtTime(baseFreq * 2, now, 0.05);
    }

    if (this.oscLfo) {
      this.oscLfo.frequency.setTargetAtTime(baseFreq * 0.25, now, 0.08);
    }

    // Dynamic exhaust resonator tracks engine RPM harmonics
    if (this.filterResonator && this.filterLowpass) {
      const resonanceFreq = 160 + (rpm / 11000) * 1400;
      this.filterResonator.frequency.setTargetAtTime(resonanceFreq, now, 0.06);

      const cutoff = 1800 + (rpm / 11000) * 4200;
      this.filterLowpass.frequency.setTargetAtTime(cutoff, now, 0.06);
    }

    // Wind noise intensity tracks highway speed
    if (this.noiseGain && this.noiseFilter) {
      const windTarget = Math.min(0.22, (speedKmh / 140) * 0.18 + 0.02);
      this.noiseGain.gain.setTargetAtTime(windTarget, now, 0.1);
      this.noiseFilter.frequency.setTargetAtTime(300 + (speedKmh / 140) * 800, now, 0.1);
    }
  }

  /** Handle throttle acceleration (rev on / off) */
  public setThrottle(accelerating: boolean) {
    if (!this.ctx || !this.isInitialized) {
      if (accelerating) {
        this.init();
      } else {
        return;
      }
    }

    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    if (accelerating && !this.isAccelerating) {
      // Throttle open: increase drive and gain
      this.isAccelerating = true;
      if (this.throttleGain) {
        this.throttleGain.gain.setTargetAtTime(0.85, now, 0.08);
      }
      if (this.engineGain) {
        this.engineGain.gain.setTargetAtTime(1.0, now, 0.08);
      }
      this.lastHighRpm = this.currentRpm;
    } else if (!accelerating && this.isAccelerating) {
      // Throttle released (Overrun): drop gain and trigger exhaust crackle
      this.isAccelerating = false;
      if (this.throttleGain) {
        this.throttleGain.gain.setTargetAtTime(0.4, now, 0.15);
      }
      if (this.engineGain) {
        this.engineGain.gain.setTargetAtTime(0.65, now, 0.12);
      }

      // If releasing from high RPM (> 6000), trigger authentic exhaust overrun pops
      if (this.lastHighRpm > 5500) {
        this.triggerExhaustPops();
      }
    }
  }

  /** Authentic exhaust crackles & pops on high-RPM throttle overrun */
  private triggerExhaustPops() {
    if (!this.ctx || !this.masterGain || this.isMuted) return;

    const numPops = Math.floor(Math.random() * 2) + 2; // 2 to 3 crackles
    for (let i = 0; i < numPops; i++) {
      const delay = 0.08 + i * 0.14 + Math.random() * 0.06;
      const popTime = this.ctx.currentTime + delay;

      const popOsc = this.ctx.createOscillator();
      const popGain = this.ctx.createGain();
      const popFilter = this.ctx.createBiquadFilter();

      popOsc.type = "triangle";
      popOsc.frequency.setValueAtTime(140 + Math.random() * 90, popTime);
      popOsc.frequency.exponentialRampToValueAtTime(35, popTime + 0.07);

      popFilter.type = "bandpass";
      popFilter.frequency.setValueAtTime(320 + Math.random() * 200, popTime);
      popFilter.Q.value = 4.0;

      popGain.gain.setValueAtTime(0.22, popTime);
      popGain.gain.exponentialRampToValueAtTime(0.001, popTime + 0.08);

      popOsc.connect(popFilter);
      popFilter.connect(popGain);
      popGain.connect(this.masterGain);

      popOsc.start(popTime);
      popOsc.stop(popTime + 0.09);
    }
  }

  /** Quick ignition-cut exhaust pop on gear upshift */
  public playGearShift() {
    if (!this.ctx || !this.masterGain || this.isMuted) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(80, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.05);

    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.07);
  }

  /** Tactile UI interaction click sound */
  public playClick(pitch: number = 800) {
    if (!this.ctx || !this.masterGain || this.isMuted) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(pitch, now);
      osc.frequency.exponentialRampToValueAtTime(pitch * 0.4, now + 0.035);

      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.045);
    } catch {}
  }

  /** Toggle audio mute state */
  public toggleMute(): boolean {
    if (!this.isInitialized) {
      this.init();
      this.isMuted = false;
    } else {
      this.isMuted = !this.isMuted;
    }

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : 0.28, now, 0.05);
    }
    return this.isMuted;
  }

  /** Force mute audio immediately */
  public mute() {
    this.isMuted = true;
    if (this.ctx && this.masterGain) {
      try {
        this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
      } catch {}
    }
    if (this.ctx && this.ctx.state === "running") {
      try {
        this.ctx.suspend().catch(() => {});
      } catch {}
    }
  }

  /** Explicitly unmute audio */
  public unmute() {
    if (!this.isInitialized) {
      this.init();
    }
    this.isMuted = false;
    if (this.ctx && this.ctx.state === "suspended") {
      try {
        this.ctx.resume().catch(() => {});
      } catch {}
    }
    if (this.ctx && this.masterGain) {
      try {
        this.masterGain.gain.setTargetAtTime(0.28, this.ctx.currentTime, 0.05);
      } catch {}
    }
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public getInitialized(): boolean {
    return this.isInitialized;
  }

  /** Stop and clean up audio nodes */
  public destroy() {
    try {
      if (this.ctx && this.ctx.state !== "closed") {
        this.ctx.close();
      }
    } catch {}
    this.isInitialized = false;
    this.ctx = null;
  }
}
