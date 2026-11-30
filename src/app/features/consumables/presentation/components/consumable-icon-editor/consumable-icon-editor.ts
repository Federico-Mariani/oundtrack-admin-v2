import { ChangeDetectionStrategy, Component, inject, input, output, signal } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { ImageSelection } from '@app/core/uploads/image-selection';
import { IMAGE_SELECTION_POLICY } from '@app/core/uploads/image-selection-policy.token';
import { ImageUploadField } from '@shared/ui/image-upload-field/image-upload-field';
import { Button } from '@shared/ui/button/button';
import { UploadProgress } from '@shared/ui/upload-progress/upload-progress';
import { RequestErrorCode, type RequestError } from '@shared/state/request/request-error';
import type { Consumable } from '../../../domain/models/consumable.model';
import { CONSUMABLE_ICON_POLICY } from '../../../domain/policies/consumable-icon-policy';
import type { UploadIconCommand } from '../../../application/commands/upload-icon.command';
import {
  IconUploadPhase,
  type IconUploadProgress,
} from '../../../application/workflows/icon-upload.phase';
@Component({
  selector: 'app-consumable-icon-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoDirective, Button, UploadProgress, ImageUploadField],
  providers: [
    ImageSelection,
    { provide: IMAGE_SELECTION_POLICY, useValue: CONSUMABLE_ICON_POLICY },
  ],
  templateUrl: './consumable-icon-editor.html',
})
export class ConsumableIconEditor {
  readonly item = input.required<Consumable>();
  readonly busy = input(false);
  readonly blocked = input(false);
  readonly progress = input<IconUploadProgress | null>(null);
  readonly failure = input<RequestError | null>(null);
  readonly upload = output<UploadIconCommand>();
  readonly detach = output();
  readonly dismissed = output();
  protected readonly selection = inject(ImageSelection);
  protected readonly removing = signal(false);
  protected readonly preparing = IconUploadPhase.Preparing;
  private lastFile: string | null = null;
  protected submit(): void {
    const fileKey = this.selection.fileKey();
    if (!fileKey || this.busy() || this.blocked()) return;
    const error = this.failure();
    const canResume =
      error &&
      (error.code === RequestErrorCode.Network || error.code === RequestErrorCode.Server) &&
      this.lastFile === fileKey;
    const confirmationId = canResume ? (this.progress()?.confirmationId ?? undefined) : undefined;
    this.lastFile = fileKey;
    this.upload.emit({ id: this.item().id, fileKey, confirmationId });
  }
}
