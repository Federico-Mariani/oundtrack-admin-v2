import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { BrnDialogRef } from '@spartan-ng/brain/dialog';
import { TranslocoDirective, provideTranslocoScope } from '@jsverse/transloco';
import { provideIcons } from '@ng-icons/core';
import { lucideX } from '@ng-icons/lucide';
import { HlmDialogTitle, HlmDialogDescription } from '@spartan-ng/helm/dialog';
import { IconButton } from '../icon-button/icon-button';

/** Shared accessible chrome, used inside a dedicated modal component only. */
@Component({
  selector: 'app-modal-frame',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoDirective, IconButton, HlmDialogTitle, HlmDialogDescription],
  providers: [provideIcons({ lucideX })],
  viewProviders: [
    provideTranslocoScope({
      scope: 'modal',
      loader: {
        en: () => import('./i18n/en.json').then((m) => m.default),
        it: () => import('./i18n/it.json').then((m) => m.default),
      },
    }),
  ],
  host: { class: 'block', '(keydown.escape)': 'handleEscape($event)' },
  template: `
    <div
      *transloco="let t; prefix: 'modal'"
      [class]="
        overlayHeader()
          ? 'absolute end-(--layout-panel) top-(--layout-panel) z-20 rounded-lg border bg-popover/90 p-px shadow-sm backdrop-blur-md'
          : 'mb-(--layout-panel) flex items-start justify-between gap-4'
      "
    >
      <div [class.sr-only]="overlayHeader()">
        <h2 hlmDialogTitle class="text-2xl leading-tight font-medium tracking-tight wrap-anywhere">
          {{ title() }}
        </h2>
        <p hlmDialogDescription class="mt-2 text-sm leading-relaxed text-muted-foreground">
          {{ description() }}
        </p>
      </div>
      <div class="flex items-center gap-1">
        <ng-content select="[modalActions]" />
        <app-icon-button
          icon="lucideX"
          variant="ghost"
          size="icon-sm"
          [ariaLabel]="t('close')"
          [disabled]="closeDisabled()"
          (click)="ref.close(closeResult())"
        />
      </div>
    </div>
    <ng-content />
  `,
})
export class ModalFrame {
  protected readonly ref = inject<BrnDialogRef>(BrnDialogRef);
  readonly dismissOnEscape = input(false);
  readonly closeResult = input<unknown>(undefined);
  readonly closeDisabled = input(false);
  readonly overlayHeader = input(false);
  readonly title = input.required<string>();
  readonly description = input.required<string>();

  protected handleEscape(event: Event): void {
    if (!this.dismissOnEscape() || this.closeDisabled() || event.defaultPrevented) return;
    if (event.target instanceof Element && event.target.closest('[aria-expanded="true"]')) return;
    event.preventDefault();
    event.stopPropagation();
    this.ref.close(this.closeResult());
  }
}
