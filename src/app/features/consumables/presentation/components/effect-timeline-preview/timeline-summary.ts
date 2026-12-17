import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { LocaleFormatService } from '@app/core/i18n/language/locale-format.service';
import {
  parameterSummary,
  type EffectParameter,
} from '../../view-models/effect-parameters.view-model';
import { effectWarning, translatedOperation } from '../../view-models/effect-feedback.view-model';
import type { TimelinePath } from '../../forms/effect-timeline.form';
import type { EffectTimelineViewModel } from '../../view-models/effect-timeline.view-model';

@Component({
  selector: 'app-timeline-summary',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoDirective],
  host: { class: 'block min-w-0' },
  templateUrl: './timeline-summary.html',
})
export class TimelineSummary {
  readonly view = input.required<EffectTimelineViewModel>();
  readonly parameters = input.required<ReadonlyMap<string, ReadonlyArray<EffectParameter>>>();
  readonly selectedKey = input<string | null>(null);
  readonly disabled = input(false);
  readonly chosen = output<TimelinePath>();
  protected readonly summary = parameterSummary;
  protected readonly format = inject(LocaleFormatService);
  protected readonly decimal = (value: number): string => this.format.decimal(value);
  protected readonly feedback = effectWarning;
  protected readonly clipLabel = translatedOperation;
}
