import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { BrnDialogRef, injectBrnDialogContext } from '@spartan-ng/brain/dialog';
import { TranslocoDirective, TranslocoPipe } from '@jsverse/transloco';
import { Button } from '@shared/ui/button/button';
import { ModalFrame } from '@shared/ui/modal/modal-frame';
import type { ModalContent } from '@shared/ui/modal/modal-content';

export const RulesConfirmationKind = {
  Publish: 'publish',
  Reload: 'reload',
  Reset: 'reset',
  Leave: 'leave',
  KeepLocal: 'keepLocal',
} as const;
export type RulesConfirmationKind =
  (typeof RulesConfirmationKind)[keyof typeof RulesConfirmationKind];

@Component({
  selector: 'app-rules-confirmation',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoDirective, TranslocoPipe, Button, ModalFrame],
  template: `
    <app-modal-frame
      [title]="'gameplayRules.editor.confirm.' + params + '.title' | transloco"
      [description]="'gameplayRules.editor.confirm.' + params + '.description' | transloco"
      [dismissOnEscape]="true"
    >
      <div *transloco="let t; prefix: 'gameplayRules.editor'" class="grid gap-3 sm:grid-cols-2">
        <app-button
          variant="outline"
          buttonClass="h-11"
          [text]="t('actions.cancel')"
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
export class RulesConfirmation implements ModalContent<RulesConfirmationKind, boolean> {
  readonly params = injectBrnDialogContext<{ params: RulesConfirmationKind }>().params;
  readonly ref = inject<BrnDialogRef<boolean>>(BrnDialogRef);
}
