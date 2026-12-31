type Note = readonly [hertz: number, seconds: number];

export class AudioManager {
  static readonly instance = new AudioManager();

  private readonly muteKey = 'nurse-trail.muted';
  private muted = false;
  private context?: AudioContext;
  private master?: GainNode;
  private resuming?: Promise<void>;

  private constructor() {
    try {
      this.muted = globalThis.localStorage.getItem(this.muteKey) === 'true';
    } catch {
      // Muting remains available when storage is blocked.
    }

    if (typeof window !== 'undefined') {
      window.addEventListener('pointerdown', this.onGesture, true);
      window.addEventListener('pointerup', this.onGesture, true);
      window.addEventListener('keydown', this.onGesture, true);
      window.addEventListener('touchend', this.onGesture, true);
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.16;
    try {
      globalThis.localStorage.setItem(this.muteKey, String(this.muted));
    } catch {
      // The new setting still applies for the current page.
    }
    if (!this.muted) void this.unlock();
    return this.muted;
  }

  playClick(): void {
    this.play([[440, 0.045]], 'square');
  }

  playConfirm(): void {
    this.play([[523, 0.07], [659, 0.07], [784, 0.11]], 'square');
  }

  playStep(): void {
    this.play([[160, 0.045], [0, 0.035], [123, 0.065]], 'triangle');
  }

  playSuccess(): void {
    this.play([[659, 0.08], [784, 0.08], [1047, 0.17]], 'square');
  }

  playError(): void {
    this.play([[233, 0.09], [174, 0.17]], 'sawtooth');
  }

  playPoopQuestion(): void {
    this.play([[185, 0.065], [247, 0.07], [0, 0.025], [123, 0.13], [277, 0.09]], 'triangle');
  }

  playAlarm(): void {
    this.play([[880, 0.11], [587, 0.11], [880, 0.11], [587, 0.16]], 'square');
  }

  playPhoneRing(): void {
    this.play([[659, 0.065], [698, 0.065], [659, 0.065], [698, 0.065], [0, 0.13],
      [659, 0.065], [698, 0.065], [659, 0.065], [698, 0.09]], 'triangle');
  }

  playVictory(): void {
    this.play([[392, 0.085], [523, 0.085], [659, 0.085], [784, 0.13], [0, 0.04],
      [659, 0.08], [784, 0.08], [1047, 0.29]], 'square');
  }

  playGameOver(): void {
    this.play([[392, 0.13], [311, 0.13], [262, 0.16], [196, 0.32]], 'triangle');
  }

  private readonly onGesture = (): void => {
    if (!this.muted) void this.unlock();
  };

  private async unlock(): Promise<void> {
    if (typeof window === 'undefined' || this.context?.state === 'running') return;
    if (this.resuming) return this.resuming;
    if (!this.hasUserGesture()) return;

    try {
      if (!this.context) {
        const Context = window.AudioContext;
        if (!Context) return;
        this.context = new Context();
        this.master = this.context.createGain();
        this.master.gain.value = this.muted ? 0 : 0.16;
        this.master.connect(this.context.destination);
      }

      if (this.context.state !== 'running' && this.context.state !== 'closed') {
        this.resuming = this.context.resume().catch(() => undefined);
        await this.resuming;
      }
    } catch {
      // Audio is optional; a denied or unavailable audio device never interrupts play.
    } finally {
      this.resuming = undefined;
    }
  }

  private play(notes: readonly Note[], type: OscillatorType): void {
    if (this.muted) return;
    if (this.context?.state === 'running') {
      this.schedule(notes, type);
    } else if (this.resuming || this.hasUserGesture()) {
      void this.unlock().then(() => {
        if (!this.muted && this.context?.state === 'running') this.schedule(notes, type);
      });
    }
  }

  private hasUserGesture(): boolean {
    return typeof window !== 'undefined' && (window.navigator.userActivation?.isActive ?? true);
  }

  private schedule(notes: readonly Note[], type: OscillatorType): void {
    const { context, master } = this;
    if (!context || !master) return;

    let start = context.currentTime + 0.01;
    for (const [frequency, seconds] of notes) {
      if (frequency > 0) {
        const oscillator = context.createOscillator();
        const envelope = context.createGain();
        oscillator.type = type;
        oscillator.frequency.value = frequency;
        oscillator.connect(envelope);
        envelope.connect(master);
        envelope.gain.setValueAtTime(0, start);
        envelope.gain.linearRampToValueAtTime(0.5, start + 0.008);
        envelope.gain.exponentialRampToValueAtTime(0.001, start + seconds);
        oscillator.onended = () => {
          oscillator.disconnect();
          envelope.disconnect();
        };
        oscillator.start(start);
        oscillator.stop(start + seconds);
      }
      start += seconds;
    }
  }
}

export const audioManager = AudioManager.instance;
