import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { BrnDialogRef, injectBrnDialogContext } from '@spartan-ng/brain/dialog';
import { TranslocoDirective, TranslocoPipe } from '@jsverse/transloco';
import { Button } from '@shared/ui/button/button';
import { ModalFrame } from '@shared/ui/modal/modal-frame';
import { Reveal } from '@shared/ui/motion/reveal';
import type { ModalContent } from '@shared/ui/modal/modal-content';

export const MaintenanceIntent = {
  Schedule: 'schedule',
  Cancel: 'cancel',
  Reopen: 'reopen',
} as const;

export type MaintenanceIntent = (typeof MaintenanceIntent)[keyof typeof MaintenanceIntent];

@Component({
  selector: 'app-maintenance-confirmation',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoDirective, TranslocoPipe, Button, ModalFrame, Reveal],
  template: `
    <app-modal-frame
      [title]="'maintenance.editor.confirm.' + params + '.title' | transloco"
      [description]="'maintenance.editor.confirm.' + params + '.description' | transloco"
      [dismissOnEscape]="true"
      [closeResult]="false"
    >
      <div
        *transloco="let t; prefix: 'maintenance.editor'"
        appReveal="panel"
        class="@container grid min-w-0 gap-(--layout-panel)"
      >
        @if (params === schedule) {
          <ol
            data-reveal-item
            class="grid min-w-0 gap-(--layout-detail) rounded-md bg-tile p-(--layout-detail)"
          >
            @for (step of scheduleSteps; track step; let index = $index) {
              <li class="flex min-w-0 items-start gap-(--layout-gap)">
                <span
                  aria-hidden="true"
                  class="grid size-7 shrink-0 place-items-center rounded-md bg-warning/10 text-xs font-medium text-warning"
                  >{{ index + 1 }}</span
                >
                <div class="grid min-w-0 gap-1">
                  <p class="text-sm font-medium wrap-anywhere">{{ t(step + '.title') }}</p>
                  <p class="text-sm leading-relaxed wrap-anywhere text-muted-foreground">
                    {{ t(step + '.description') }}
                  </p>
                </div>
              </li>
            }
          </ol>
          <p data-reveal-item class="text-sm leading-relaxed text-muted-foreground">
            {{ t('confirm.schedule.adminAvailable') }}
          </p>
        }
        <div data-reveal-item class="grid min-w-0 gap-(--layout-gap) @sm:grid-cols-2">
          <app-button
            variant="outline"
            buttonClass="min-h-11 h-auto py-2 whitespace-normal"
            [text]="t('actions.dismiss')"
            (click)="ref.close(false)"
          />
          <app-button
            buttonClass="min-h-11 h-auto py-2 whitespace-normal"
            [text]="t('confirm.' + params + '.action')"
            (click)="ref.close(true)"
          />
        </div>
      </div>
    </app-modal-frame>
  `,
})
export class MaintenanceConfirmation implements ModalContent<MaintenanceIntent, boolean> {
  readonly params = injectBrnDialogContext<{ params: MaintenanceIntent }>().params;
  readonly ref = inject<BrnDialogRef<boolean>>(BrnDialogRef);
  protected readonly schedule = MaintenanceIntent.Schedule;
  protected readonly scheduleSteps = [
    'confirm.schedule.immediately',
    'confirm.schedule.afterGames',
  ] as const;
}
