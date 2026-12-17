import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { provideIcons } from '@ng-icons/core';
import { lucidePlay, lucideSquare, lucideVolume2 } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmSlider } from '@spartan-ng/helm/slider';
import { Button } from '@shared/ui/button/button';
import { LocaleFormatService } from '@app/core/i18n/language/locale-format.service';
import type { ProgramObject } from '../../../domain/models/effect-program.model';
import { EffectOperation } from '../../forms/effect-defaults.form';
import type { EffectTimelineViewModel } from '../../view-models/effect-timeline.view-model';
import { previewMix } from '../../view-models/audio-mix.view-model';
import { translatedOperation } from '../../view-models/effect-feedback.view-model';
import {
  soloTimeline,
  rehearsalFrame,
  sampleFamily,
  SampleFamily,
} from '../../view-models/effect-rehearsal.view-model';
import { RehearsalPlayer } from './rehearsal-player';
import { EffectScene } from './effect-scene';

@Component({
  selector: 'app-effect-sample',
  templateUrl: './effect-sample.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoDirective, Button, HlmButton, HlmSlider, EffectScene],
  providers: [RehearsalPlayer, provideIcons({ lucidePlay, lucideSquare, lucideVolume2 })],
  host: {
    class: 'block min-w-0 empty:hidden',
    '(document:visibilitychange)': 'onVisibilityChange()',
    '(window:pagehide)': 'player.stop()',
  },
})
export class EffectSample {
  readonly entry = input<ProgramObject>({});
  readonly view = input<EffectTimelineViewModel>();
  readonly enabled = input(true);
  readonly timeChanged = output<number | null>();
  private readonly format = inject(LocaleFormatService);
  protected readonly player = inject(RehearsalPlayer);
  protected readonly original = signal(false);
  protected readonly label = translatedOperation;
  private readonly timeline = computed(() => this.view() ?? soloTimeline(this.entry()));
  protected readonly duration = computed(() => this.timeline().end);
  protected readonly hasAudio = computed(() =>
    this.timeline().clips.some((clip) => sampleFamily(clip) === SampleFamily.Audio),
  );
  protected readonly playable = computed(() => {
    const op = this.entry()['op'];
    return (
      this.duration() > 0 &&
      (this.hasAudio() ||
        !!this.view() ||
        op === EffectOperation.Reveal ||
        op === EffectOperation.FrameTiles ||
        op === EffectOperation.Blackout ||
        op === EffectOperation.HideDigits ||
        op === EffectOperation.HideProgress ||
        'waitMs' in this.entry())
    );
  });
  protected readonly frame = computed(() =>
    rehearsalFrame(this.timeline().clips, this.player.position()),
  );
  protected readonly seconds = (time: number): string =>
    this.format.decimal(Math.floor(time / 100) / 10);
  protected readonly slider = computed(() => [Math.min(this.player.position(), this.duration())]);
  protected readonly withScene = computed(() =>
    this.timeline().clips.some((clip) => !!clip.label && sampleFamily(clip) !== SampleFamily.Audio),
  );
  protected readonly operation = computed(() => this.entry()['op']);
  protected readonly formatDuration = (ms: number): string => this.format.decimal(ms / 1000);

  constructor() {
    effect(() => {
      this.operation();
      this.hasAudio();
      this.enabled();
      untracked(() => {
        this.player.stop();
        this.original.set(false);
      });
    });
    effect(() => {
      const now = this.player.position();
      if (now > 0 && now >= this.duration()) this.player.stop();
      if (this.view()) this.timeChanged.emit(this.player.playing() || now > 0 ? now : null);
    });
  }

  protected onVisibilityChange(): void {
    if (document.hidden) this.player.stop();
  }

  protected toggle(): void {
    if (this.player.playing()) {
      this.player.stop();
      return;
    }
    if (!this.enabled()) return;
    void this.player.play(
      this.duration,
      this.hasAudio()
        ? () => previewMix(this.original() ? rehearsalFrame([], 0) : this.frame())
        : undefined,
    );
  }

  protected seek([time]: Array<number>): void {
    if (this.enabled() && Number.isFinite(time))
      this.player.seek(Math.min(this.duration() - 1, Math.max(0, time)));
  }
}
