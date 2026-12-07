import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { BrnDialogRef, injectBrnDialogContext } from '@spartan-ng/brain/dialog';
import { TranslocoDirective, TranslocoPipe } from '@jsverse/transloco';
import { Button } from '@shared/ui/button/button';
import { ModalFrame } from '@shared/ui/modal/modal-frame';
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
  imports: [TranslocoDirective, TranslocoPipe, Button, ModalFrame],
  template: `
    <app-modal-frame
      [title]="'maintenance.editor.confirm.' + params + '.title' | transloco"
      [description]="'maintenance.editor.confirm.' + params + '.description' | transloco"
      [dismissOnEscape]="true"
    >
      <div *transloco="let t; prefix: 'maintenance.editor'" class="grid gap-3 sm:grid-cols-2">
        <app-button
          variant="outline"
          buttonClass="h-11"
          [text]="t('actions.dismiss')"
          (click)="ref.close(false)"
        />
        <app-button
          buttonClass="h-11"
          [text]="t('confirm.' + params + '.action')"
          (click)="ref.close(true)"
        />
      </div>
    </app-modal-frame>
  `,
})
export class MaintenanceConfirmation implements ModalContent<MaintenanceIntent, boolean> {
  readonly params = injectBrnDialogContext<{ params: MaintenanceIntent }>().params;
  readonly ref = inject<BrnDialogRef<boolean>>(BrnDialogRef);
}
