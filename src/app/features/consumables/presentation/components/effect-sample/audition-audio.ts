import type { PreviewMix } from '../../view-models/audio-mix.view-model';
import { PreviewPhrase } from './preview-phrase';

interface EchoPath {
  readonly key: string;
  readonly delay: DelayNode;
  readonly feedback: GainNode;
  readonly wet: GainNode;
}

export class AuditionAudio {
  private readonly instrument: PreviewPhrase;
  private readonly source: GainNode;
  private readonly low: BiquadFilterNode;
  private readonly high: BiquadFilterNode;
  private readonly phone: BiquadFilterNode;
  private readonly output: GainNode;
  private readonly processed: GainNode;
  private route = '';
  private echo?: EchoPath;

  constructor(private readonly context: AudioContext) {
    this.source = context.createGain();
    this.instrument = new PreviewPhrase(context, this.source);
    this.low = this.band('lowpass');
    this.high = this.band('highpass');
    this.phone = this.band('bandpass');
    this.phone.frequency.value = 1050;
    this.processed = context.createGain();
    this.output = context.createGain();
    this.output.gain.value = 0;
    const limiter = context.createDynamicsCompressor();
    limiter.threshold.value = -10;
    limiter.knee.value = 6;
    limiter.ratio.value = 12;
    this.output.connect(limiter).connect(context.destination);
    this.processed.connect(this.output);
  }

  update(mix: PreviewMix): void {
    const { gain, pitch, speed, lowPass, highPass, telephone, echo } = mix;
    const now = this.context.currentTime;
    this.instrument.update(speed, pitch);
    this.output.gain.setTargetAtTime(gain, now, 0.005);
    if (lowPass !== null) this.low.frequency.setTargetAtTime(lowPass, now, 0.01);
    if (highPass !== null) this.high.frequency.setTargetAtTime(highPass, now, 0.01);
    const route = [lowPass !== null, highPass !== null, telephone].join(':');
    if (route !== this.route) {
      this.route = route;
      for (const node of [this.source, this.low, this.high, this.phone]) node.disconnect();
      let tail: AudioNode = this.source;
      if (lowPass !== null) tail = tail.connect(this.low);
      if (highPass !== null) tail = tail.connect(this.high);
      if (telephone) tail = tail.connect(this.phone);
      tail.connect(this.processed);
    }
    if (this.echo?.key !== echo?.key) {
      this.disconnectEcho();
      if (echo) this.echo = this.connectEcho(echo);
    }
    if (this.echo && echo) {
      this.echo.delay.delayTime.setTargetAtTime(echo.delay, now, 0.012);
      this.echo.feedback.gain.setTargetAtTime(echo.feedback, now, 0.01);
      this.echo.wet.gain.setTargetAtTime(echo.mix, now, 0.01);
    }
  }

  private band(type: BiquadFilterType): BiquadFilterNode {
    const filter = this.context.createBiquadFilter();
    filter.type = type;
    filter.Q.value = type === 'bandpass' ? 0.707 : 20 * Math.log10(0.707);
    return filter;
  }

  private connectEcho(settings: NonNullable<PreviewMix['echo']>): EchoPath {
    const delay = this.context.createDelay(3);
    const feedback = this.context.createGain();
    const wet = this.context.createGain();
    delay.delayTime.value = settings.delay;
    feedback.gain.value = settings.feedback;
    wet.gain.value = settings.mix;
    this.processed.connect(delay);
    delay.connect(feedback).connect(delay);
    delay.connect(wet).connect(this.output);
    return { key: settings.key, delay, feedback, wet };
  }

  private disconnectEcho(): void {
    if (!this.echo) return;
    this.processed.disconnect(this.echo.delay);
    this.echo.delay.disconnect();
    this.echo.feedback.disconnect();
    this.echo.wet.disconnect();
    this.echo = undefined;
  }

  close(): void {
    this.disconnectEcho();
    this.output.disconnect();
    void this.context.close().catch(() => undefined);
  }
}
