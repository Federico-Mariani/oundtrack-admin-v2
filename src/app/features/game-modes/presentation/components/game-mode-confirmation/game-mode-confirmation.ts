import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { BrnDialogRef, injectBrnDialogContext } from '@spartan-ng/brain/dialog';
import { TranslocoDirective, TranslocoPipe } from '@jsverse/transloco';
import { Button } from '@shared/ui/button/button';
import { ModalFrame } from '@shared/ui/modal/modal-frame';
import type { ModalContent } from '@shared/ui/modal/modal-content';

export const GameModeConfirmationKind = {
  Save: 'save',
  Discard: 'discard',
} as const;
export type GameModeConfirmationKind =
  (typeof GameModeConfirmationKind)[keyof typeof GameModeConfirmationKind];

@Component({
  selector: 'app-game-mode-confirmation',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoDirective, TranslocoPipe, Button, ModalFrame],
  template: `
    <app-modal-frame
      [title]="'gameModes.editor.confirm.' + params + '.title' | transloco"
      [description]="'gameModes.editor.confirm.' + params + '.description' | transloco"
      [dismissOnEscape]="true"
    >
      <div
        *transloco="let t; prefix: 'gameModes.editor'"
        class="grid gap-(--layout-gap) sm:grid-cols-2"
      >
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
export class GameModeConfirmation implements ModalContent<GameModeConfirmationKind, boolean> {
  readonly params = injectBrnDialogContext<{ params: GameModeConfirmationKind }>().params;
  readonly ref = inject<BrnDialogRef<boolean>>(BrnDialogRef);
}
