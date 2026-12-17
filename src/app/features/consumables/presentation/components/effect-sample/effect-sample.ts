import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideClapperboard } from '@ng-icons/lucide';
import type { ProgramObject } from '../../../domain/models/effect-program.model';
import { EffectOperation } from '../../forms/effect-defaults.form';
import { numberOrZero, timelineNode } from '../../forms/effect-timeline.form';

const visuals = new Set<string>([
  EffectOperation.Blur,
  EffectOperation.Mirror,
  EffectOperation.Desaturate,
  EffectOperation.Opacity,
  EffectOperation.Crop,
  EffectOperation.ImageBlur,
  EffectOperation.IconOpacity,
  EffectOperation.ActorCrop,
]);

@Component({
  selector: 'app-effect-sample',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoDirective, NgIcon],
  providers: [provideIcons({ lucideClapperboard })],
  templateUrl: './effect-sample.html',
  host: { class: 'block min-w-0 empty:hidden' },
})
export class EffectSample {
  readonly entry = input.required<ProgramObject>();
  private readonly params = computed(() => timelineNode(this.entry()['params']));
  private readonly operation = computed(() => this.entry()['op']);
  protected readonly illustration = computed(() => {
    const op = this.operation();
    if (typeof op !== 'string' || !visuals.has(op)) return null;
    const params = this.params();
    const amount = this.fraction('value');
    const crop = op === EffectOperation.Crop || op === EffectOperation.ActorCrop;
    return {
      filter:
        op === EffectOperation.Blur || op === EffectOperation.ImageBlur
          ? 'blur(' + String(amount * 7) + 'px)'
          : op === EffectOperation.Desaturate
            ? 'grayscale(' + String(amount) + ')'
            : null,
      opacity: op === EffectOperation.Opacity || op === EffectOperation.IconOpacity ? amount : 1,
      transform: crop
        ? 'scale(' + String(Math.min(32, Math.max(1, numberOrZero(params['zoom'])))) + ')'
        : op === EffectOperation.Mirror
          ? 'scaleX(-1)'
          : null,
      origin: String(this.fraction('x') * 100) + '% ' + String(this.fraction('y') * 100) + '%',
    };
  });

  protected readonly echo = computed(() => {
    if (this.operation() !== EffectOperation.Echo) return null;
    const delay = numberOrZero(this.params()['delayMs']);
    const mix = this.fraction('mix');
    const feedback = this.fraction('feedback');
    const duration = numberOrZero(this.entry()['durationMs']);
    return Array.from({ length: 6 }, (_, index) => ({
      position: (index * delay) / 30,
      height: index === 0 ? 1 - mix : mix * Math.pow(feedback, index - 1),
    })).filter((pulse, index) => pulse.position <= 100 && index * delay < duration);
  });

  private fraction(key: string): number {
    return Math.max(0, Math.min(1, numberOrZero(this.params()[key])));
  }
}
