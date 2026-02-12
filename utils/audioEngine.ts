
/**
 * Advanced Audio Engine to generate noise on the fly without external assets.
 * Uses the Web Audio API to synthesize various noise colors.
 */
export class NoiseEngine {
  private ctx: AudioContext | null = null;
  // Tracks active sound nodes to allow individual control (volume/stopping)
  private nodes: Map<string, { source: AudioBufferSourceNode, gain: GainNode }> = new Map();

  constructor() {
    this.ctx = null;
  }

  /**
   * Initializes or resumes the AudioContext. 
   * Browsers require a user interaction to start audio.
   */
  private initCtx() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  /**
   * Generates White Noise: random signal with equal intensity at different frequencies.
   */
  private createWhiteNoiseBuffer(): AudioBuffer {
    const bufferSize = 2 * this.ctx!.sampleRate;
    const buffer = this.ctx!.createBuffer(1, bufferSize, this.ctx!.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  /**
   * Generates Brown Noise: biased towards lower frequencies. 
   * Created by integrating white noise (random walk).
   */
  private createBrownNoiseBuffer(): AudioBuffer {
    const bufferSize = 2 * this.ctx!.sampleRate;
    const buffer = this.ctx!.createBuffer(1, bufferSize, this.ctx!.sampleRate);
    const output = buffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + (0.02 * white)) / 1.02;
      lastOut = output[i];
      output[i] *= 3.5; // Amplify slightly for better presence
    }
    return buffer;
  }

  /**
   * Generates Pink Noise: power spectral density is proportional to 1/f.
   * Sounds more natural and "rain-like" than white noise.
   */
  private createPinkNoiseBuffer(): AudioBuffer {
    const bufferSize = 2 * this.ctx!.sampleRate;
    const buffer = this.ctx!.createBuffer(1, bufferSize, this.ctx!.sampleRate);
    const output = buffer.getChannelData(0);
    let b0, b1, b2, b3, b4, b5, b6;
    b0 = b1 = b2 = b3 = b4 = b5 = b6 = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
      output[i] *= 0.11; // Standardize output amplitude
      b6 = white * 0.115926;
    }
    return buffer;
  }

  /**
   * Starts playing a synthesized noise loop.
   */
  public play(id: string, type: 'white' | 'brown' | 'pink', volume: number) {
    this.initCtx();
    if (this.nodes.has(id)) this.stop(id);

    const buffer = type === 'white' 
      ? this.createWhiteNoiseBuffer() 
      : type === 'brown' 
        ? this.createBrownNoiseBuffer() 
        : this.createPinkNoiseBuffer();

    const source = this.ctx!.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const gainNode = this.ctx!.createGain();
    // Start at silence and ramp up to avoid "popping"
    gainNode.gain.setValueAtTime(0, this.ctx!.currentTime);
    gainNode.gain.linearRampToValueAtTime(volume, this.ctx!.currentTime + 0.5);

    source.connect(gainNode);
    gainNode.connect(this.ctx!.destination);
    
    source.start();
    this.nodes.set(id, { source, gain: gainNode });
  }

  /**
   * Updates volume in real-time using a target ramp for smoothness.
   */
  public updateVolume(id: string, volume: number) {
    const node = this.nodes.get(id);
    if (node && this.ctx) {
      node.gain.gain.setTargetAtTime(volume, this.ctx.currentTime, 0.1);
    }
  }

  /**
   * Stops a specific sound with a short fade-out to prevent clicks.
   */
  public stop(id: string) {
    const node = this.nodes.get(id);
    if (node && this.ctx) {
      const { source, gain } = node;
      gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.5);
      setTimeout(() => {
        try { source.stop(); } catch(e) {}
        source.disconnect();
        gain.disconnect();
      }, 600);
      this.nodes.delete(id);
    }
  }

  /**
   * Stops all currently playing noise sources.
   */
  public stopAll() {
    this.nodes.forEach((_, id) => this.stop(id));
  }
}

// Single instance exported for global app use
export const noiseEngine = new NoiseEngine();
