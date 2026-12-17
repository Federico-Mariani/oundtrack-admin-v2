const melody = [64, 71, 76, 79, 74, 71, 67, 62, 60, 67, 72, 76, 74, 67, 64, 59];
const bass = [40, 43, 36, 38];

export class PreviewPhrase {
  private readonly pitch: ConstantSourceNode;
  private readonly timbre: PeriodicWave;
  private beat = 0;
  private nextNote = 0;
  private speed = 1;

  constructor(
    private readonly context: AudioContext,
    private readonly output: AudioNode,
  ) {
    this.pitch = context.createConstantSource();
    this.pitch.offset.value = 0;
    this.pitch.start();
    this.timbre = context.createPeriodicWave(
      new Float32Array(14),
      new Float32Array([
        0, 1, 0.52, 0.33, 0.15, 0.21, 0.08, 0.17, 0.07, 0.11, 0.08, 0.04, 0.05, 0.03,
      ]),
    );
    this.nextNote = context.currentTime;
  }

  update(speed: number, semitones: number): void {
    const now = this.context.currentTime;
    this.pitch.offset.setTargetAtTime(semitones * 100, now, 0.01);
    this.nextNote = now + (Math.max(0, this.nextNote - now) * this.speed) / speed;
    this.speed = speed;
    const step = 0.25 / speed;
    while (this.nextNote < now + 0.055) {
      this.note(melody[this.beat % melody.length], 0.24, Math.min(1.7, step * 2.7));
      if (this.beat % 4 === 0)
        this.note(bass[(this.beat / 4) % bass.length], 0.2, Math.min(3, step * 4));
      this.beat++;
      this.nextNote += step;
    }
  }

  private note(midi: number, level: number, length: number): void {
    const tone = this.context.createOscillator();
    tone.setPeriodicWave(this.timbre);
    tone.frequency.value = 440 * 2 ** ((midi - 69) / 12);
    this.pitch.connect(tone.detune);
    const envelope = this.context.createGain();
    const start = this.nextNote;
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(level, start + 0.009);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + length);
    tone.connect(envelope).connect(this.output);
    tone.onended = () => {
      this.pitch.disconnect(tone.detune);
      envelope.disconnect();
    };
    tone.start(start);
    tone.stop(start + length);
  }
}
