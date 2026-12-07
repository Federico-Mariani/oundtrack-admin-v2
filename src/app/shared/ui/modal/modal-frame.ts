import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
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
  host: {
    class: 'flex max-h-(--dialog-height) min-w-0 flex-col overflow-y-auto',
    '[class]':
      "fullBleed() ? 'group/frame @container relative isolate bg-popover overscroll-contain scroll-pt-[calc(var(--layout-dialog)+var(--layout-detail)+2.25rem)] [scrollbar-width:thin]' : ''",
    '(scroll)': 'onScroll($event)',
    '(keydown.escape)': 'handleEscape($event)',
  },
  template: `
    <ng-content select="[modalBackdrop]" />
    <div
      data-slot="modal-header"
      [class.bg-popover/95]="scrolled()"
      [class.backdrop-blur-md]="scrolled()"
      *transloco="let t; prefix: 'modal'"
      class="grid shrink-0 grid-cols-[minmax(0,1fr)_auto] gap-x-(--layout-gap) gap-y-1 px-(--layout-dialog) pt-(--layout-dialog) pb-(--layout-detail)"
      [class]="
        fullBleed()
          ? 'sticky top-0 z-30 items-center [--control:color-mix(in_srgb,var(--popover)_82%,transparent)] motion-safe:transition-[background-color,backdrop-filter]'
          : 'items-start'
      "
    >
      <h2
        hlmDialogTitle
        [class.sr-only]="fullBleed()"
        class="min-w-0 text-2xl leading-9 font-medium tracking-tight wrap-anywhere"
      >
        {{ title() }}
      </h2>
      <ng-content select="[modalLeading]" />
      <div class="flex shrink-0 items-center gap-2">
        <ng-content select="[modalActions]" />
        <app-icon-button
          icon="lucideX"
          [ariaLabel]="t('close')"
          [disabled]="closeDisabled()"
          (click)="ref.close(closeResult())"
        />
      </div>
      <p
        hlmDialogDescription
        [class.sr-only]="fullBleed()"
        class="col-span-2 max-w-prose text-sm leading-relaxed wrap-anywhere text-muted-foreground"
      >
        {{ description() }}
      </p>
    </div>
    <div
      data-slot="modal-body"
      class="min-h-24 min-w-0 [&_form]:enter-sequence"
      [class]="
        fullBleed()
          ? 'shrink-0'
          : 'overflow-y-auto overscroll-contain scroll-py-(--layout-dialog) px-(--layout-dialog) pt-[calc(var(--layout-dialog)-var(--layout-detail))] pb-(--layout-dialog) [scrollbar-width:thin]'
      "
    >
      <ng-content />
    </div>
  `,
})
export class ModalFrame {
  protected readonly ref = inject<BrnDialogRef>(BrnDialogRef);
  readonly dismissOnEscape = input(false);
  readonly closeResult = input<unknown>(undefined);
  readonly closeDisabled = input(false);
  readonly fullBleed = input(false);
  readonly title = input.required<string>();
  readonly description = input.required<string>();

  protected readonly scrolled = signal(false);

  protected onScroll(event: Event): void {
    if (this.fullBleed() && event.target instanceof HTMLElement) {
      this.scrolled.set(event.target.scrollTop > 8);
    }
  }

  protected handleEscape(event: Event): void {
    if (!this.dismissOnEscape() || this.closeDisabled() || event.defaultPrevented) return;
    if (event.target instanceof Element && event.target.closest('[aria-expanded="true"]')) return;
    event.preventDefault();
    event.stopPropagation();
    this.ref.close(this.closeResult());
  }
}
