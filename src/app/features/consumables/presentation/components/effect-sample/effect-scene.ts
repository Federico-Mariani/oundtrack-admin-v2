import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideLightbulb, lucideShieldCheck, lucideLock } from '@ng-icons/lucide';
import { EffectOperation } from '../../forms/effect-defaults.form';
import { DefenseOperation } from '../../forms/timeline-defense.form';
import {
  maskedExample,
  type RehearsalFrame,
  sampleNumber,
  sampleParameters,
  sampleFamily,
  SampleFamily,
  unlockedAnswers,
} from '../../view-models/effect-rehearsal.view-model';
import { previewArtwork } from '../../view-models/sample-artwork.view-model';
import { SampleArtwork } from './sample-artwork';

@Component({
  selector: 'app-effect-scene',
  templateUrl: './effect-scene.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoDirective, NgIcon, SampleArtwork],
  providers: [provideIcons({ lucideLightbulb, lucideShieldCheck, lucideLock })],
  host: { class: 'block min-w-0 empty:hidden' },
})
export class EffectScene {
  readonly frame = input.required<RehearsalFrame>();
  protected readonly op = EffectOperation;
  protected readonly effects = computed(() => this.frame().effects);
  protected readonly mask = maskedExample;
  protected readonly maskType = computed(
    () => sampleParameters(this.effects().get(EffectOperation.MaskWords))['hintType'],
  );
  protected readonly iconVisibility = computed(() =>
    sampleNumber(
      sampleParameters(this.effects().get(EffectOperation.IconOpacity))['value'],
      0,
      1,
      1,
    ),
  );
  protected readonly pictures = computed(() => {
    const effects = this.effects();
    const poster = Array.from(effects.values()).some(
      (clip) => sampleFamily(clip) === SampleFamily.Poster,
    );
    const hint =
      effects.has(EffectOperation.FrameTiles) ||
      effects.has(EffectOperation.ActorCrop) ||
      effects.has(EffectOperation.ImageBlur);
    return [false, true]
      .filter((isHint) => (isHint ? hint : poster))
      .map((isHint) => ({ isHint, ...previewArtwork(this.frame(), isHint) }));
  });
  protected readonly defenses = computed(() =>
    this.frame()
      .active.filter((clip) => sampleFamily(clip) === SampleFamily.Defense)
      .map((clip) => {
        const params = sampleParameters(clip);
        const target = clip.group ?? params['hintType'];
        const code = params['targetCode'];
        return {
          key: clip.key,
          scope: typeof target === 'string' ? target : null,
          code: typeof code === 'string' ? code : null,
          next: clip.label === DefenseOperation.ShieldNext,
        };
      }),
  );
  protected readonly choices = computed(() =>
    this.effects().has(EffectOperation.Shuffle) ? ['C', 'A', 'D', 'B'] : ['A', 'B', 'C', 'D'],
  );
  protected readonly unlocked = computed(() =>
    unlockedAnswers(this.effects().get(EffectOperation.Blackout), this.frame().elapsed),
  );
  protected readonly seconds = computed(() =>
    Math.max(0, 30 - this.frame().elapsed / 1000 - this.frame().cut / 1000),
  );
  protected readonly roundedSeconds = computed(() => Math.ceil(this.seconds()));
}
