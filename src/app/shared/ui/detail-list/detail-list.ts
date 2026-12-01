import { ChangeDetectionStrategy, Component, input } from '@angular/core';
export interface DetailEntry {
  readonly label: string;
  readonly value: string;
  readonly identifier?: boolean;
  readonly wide?: boolean;
}
@Component({
  selector: 'app-detail-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    <dl class="grid min-w-0 gap-x-6 gap-y-4 text-sm sm:grid-cols-2">
      @for (entry of entries(); track entry.label) {
        <div class="min-w-0 space-y-1" [class.sm:col-span-2]="entry.wide">
          <dt class="text-muted-foreground">{{ entry.label }}</dt>
          <dd
            class="font-medium tabular-nums [overflow-wrap:anywhere]"
            [class.font-mono]="entry.identifier"
          >
            {{ entry.value }}
          </dd>
        </div>
      }
    </dl>
  `,
})
export class DetailList {
  readonly entries = input.required<ReadonlyArray<DetailEntry>>();
}
