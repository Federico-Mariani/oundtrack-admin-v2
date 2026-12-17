import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { HlmBadge } from '@spartan-ng/helm/badge';

export const TagTone = {
  Neutral: 'border-foreground/15 bg-tile text-foreground',
  Success: 'border-success/30 bg-success/10 text-success',
  Warning: 'border-warning/30 bg-warning/10 text-warning',
  Info: 'border-info/30 bg-info/10 text-info',
  Accent: 'border-ember/30 bg-ember/10 text-ember',
} as const;

export interface TagAppearance {
  readonly tone: (typeof TagTone)[keyof typeof TagTone];
  readonly icon: string;
}

@Component({
  selector: 'app-metadata-tag',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmBadge, NgIcon],
  host: { class: 'inline-flex min-w-0 max-w-full align-middle' },
  template: `
    <span
      hlmBadge
      variant="outline"
      class="w-full max-w-full gap-1.5 whitespace-normal"
      [class]="appearance().tone"
    >
      <ng-icon [svg]="appearance().icon" class="shrink-0" aria-hidden="true" />
      <span class="min-w-0 wrap-anywhere">{{ label() }}</span>
    </span>
  `,
})
export class MetadataTag {
  readonly label = input.required<string>();
  readonly appearance = input.required<TagAppearance>();
}
