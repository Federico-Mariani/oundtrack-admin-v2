import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { HistoryTone } from './history-tone';

const tones: Record<HistoryTone, string> = {
  [HistoryTone.Neutral]: 'border-border bg-muted text-muted-foreground',
  [HistoryTone.Success]: 'border-success/30 bg-success/10 text-success',
  [HistoryTone.Warning]: 'border-warning/35 bg-warning/10 text-warning',
  [HistoryTone.Danger]: 'border-destructive/30 bg-destructive/10 text-destructive',
};

@Component({
  selector: 'app-user-history-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIcon],
  host: { class: 'block min-w-0' },
  templateUrl: './user-history-card.html',
})
export class UserHistoryCard {
  readonly title = input.required<string>();
  readonly icon = input.required<string>();
  readonly meta = input('');
  readonly status = input('');
  readonly tone = input<HistoryTone>(HistoryTone.Neutral);
  protected readonly colors = computed(() => tones[this.tone()]);
}
