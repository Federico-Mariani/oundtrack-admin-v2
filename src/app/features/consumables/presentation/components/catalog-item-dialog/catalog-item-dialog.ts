import {
  afterRenderEffect,
  type ElementRef,
  viewChild,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  untracked,
} from '@angular/core';
import { ImageSelection } from '@app/core/uploads/image-selection';
import { IMAGE_SELECTION_POLICY } from '@app/core/uploads/image-selection-policy.token';
import { UploadProgress } from '@shared/ui/upload-progress/upload-progress';
import { CONSUMABLE_ICON_POLICY } from '../../../domain/policies/consumable-icon-policy';
import { IconUploadPhase } from '../../../application/workflows/icon-upload.phase';
import { delayedLoading } from '@shared/ui/shimmer/delayed-loading';
import { Shimmer } from '@shared/ui/shimmer/shimmer';
import { LanguageService } from '@app/core/i18n/language/language.service';
import { consumableName } from '../../view-models/consumable-name.view-model';
import { BrnDialogRef, injectBrnDialogContext } from '@spartan-ng/brain/dialog';
import { TranslocoDirective, TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { ModalFrame } from '@shared/ui/modal/modal-frame';
import type { ModalContent } from '@shared/ui/modal/modal-content';
import { Button } from '@shared/ui/button/button';
import { NotificationService } from '@app/core/notifications/notification.service';
import { RequestErrorCode } from '@shared/state/request/request-error';
import { ConsumablesFacade } from '../../../application/state/facades/consumables.facade';
import {
  CatalogChange,
  type CatalogChangeCommand,
} from '../../../application/commands/catalog-change.command';
import { CatalogStatus } from '../../../domain/models/catalog-status.model';
import { SUPPORTED_EFFECT_SCHEMA } from '../../../domain/models/effect-program.model';
import {
  CatalogDialogMode,
  type CatalogDialogParams,
} from '../../view-models/catalog-dialog-mode.view-model';
import { operationErrorKey } from '../../view-models/operation-error.view-model';
import { ConsumableArtwork } from '../consumable-artwork/consumable-artwork';
import { OfferEditor } from '../offer-editor/offer-editor';
import { ConsumableIconEditor } from '../consumable-icon-editor/consumable-icon-editor';
@Component({
  selector: 'app-catalog-item-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    TranslocoDirective,
    TranslocoPipe,
    Shimmer,
    ModalFrame,
    Button,
    OfferEditor,
    ConsumableArtwork,
    ConsumableIconEditor,
    UploadProgress,
  ],
  providers: [
    ImageSelection,
    { provide: IMAGE_SELECTION_POLICY, useValue: CONSUMABLE_ICON_POLICY },
  ],
  templateUrl: './catalog-item-dialog.html',
})
export class CatalogItemDialog implements ModalContent<CatalogDialogParams, boolean> {
  readonly params = injectBrnDialogContext<{ params: CatalogDialogParams }>().params;
  readonly ref = inject<BrnDialogRef<boolean>>(BrnDialogRef);
  protected readonly facade = inject(ConsumablesFacade);
  private readonly toast = inject(NotificationService);
  private readonly i18n = inject(TranslocoService);
  protected readonly modes = CatalogDialogMode;
  protected readonly statuses = CatalogStatus;
  protected readonly errorKey = operationErrorKey;
  protected readonly conflict = RequestErrorCode.Conflict;
  protected readonly item = this.facade.data.item;
  private readonly language = inject(LanguageService);
  private readonly failureSummary = viewChild<ElementRef<HTMLElement>>('failureSummary');
  protected readonly name = computed(() => {
    const item = this.item();
    return item ? consumableName(item, this.language.activeLocale()) : '';
  });
  protected readonly req = this.facade.requests;
  protected readonly artwork = inject(ImageSelection);
  protected readonly preparingIcon = IconUploadPhase.Preparing;
  protected readonly createdWithArtwork = computed(() => {
    if (this.params.mode !== CatalogDialogMode.Create || !this.artwork.fileKey()) return null;
    return this.facade.data.savedItem();
  });
  protected readonly editing =
    this.params.mode === CatalogDialogMode.Create || this.params.mode === CatalogDialogMode.Edit;
  protected readonly loadError = computed(
    () => this.req.detail.error() ?? (this.editing ? this.req.definitions.error() : null),
  );
  protected readonly loading = computed(
    () =>
      !this.loadError() &&
      ((this.params.mode !== CatalogDialogMode.Create && !this.item()) ||
        (this.editing && !this.req.definitions.isSuccess())),
  );
  protected readonly showSkeleton = delayedLoading(this.loading);
  protected readonly busy = computed(
    () =>
      this.req.change.isLoading() ||
      this.req.icon.isLoading() ||
      (this.createdWithArtwork() !== null && !this.req.icon.error() && !this.req.icon.isSuccess()),
  );
  protected readonly failure = computed(() => this.req.change.error() ?? this.req.icon.error());
  protected readonly stale = computed(
    () =>
      this.params.mode !== CatalogDialogMode.Create &&
      this.failure()?.code === RequestErrorCode.Conflict,
  );
  protected readonly supported = computed(() => {
    const item = this.item();
    return (
      (item?.schemaVersion ?? SUPPORTED_EFFECT_SCHEMA) === SUPPORTED_EFFECT_SCHEMA &&
      this.facade.data.definitions()?.schemaVersion === SUPPORTED_EFFECT_SCHEMA
    );
  });
  constructor() {
    this.reload();
    afterRenderEffect(() => this.failureSummary()?.nativeElement.focus());
    inject(DestroyRef).onDestroy(() => {
      this.facade.actions.resetDialog();
    });
    effect(() => {
      const prepared = this.createdWithArtwork();
      const changed = this.req.change.isSuccess();
      const uploaded = this.req.icon.isSuccess();
      const uploading = this.req.icon.isLoading();
      const error = this.failure();
      untracked(() => {
        if (uploaded || (changed && !prepared)) {
          this.toast.success(this.i18n.translate('consumables.catalog.saved.' + this.params.mode));
          this.ref.close(true);
        } else if (prepared && !uploading && !error) {
          this.uploadCreatedArtwork();
        } else if (error && !prepared) {
          this.toast.error(this.i18n.translate('consumables.catalog.changeFailed'));
        }
      });
    });
  }

  protected uploadCreatedArtwork(): void {
    const item = this.createdWithArtwork();
    const fileKey = this.artwork.fileKey();
    if (!item || !fileKey || this.req.icon.isLoading() || this.req.icon.isSuccess()) return;
    const error = this.req.icon.error()?.code;
    const canResume = error === RequestErrorCode.Network || error === RequestErrorCode.Server;
    const confirmationId = canResume
      ? (this.facade.data.progress()?.confirmationId ?? undefined)
      : undefined;
    this.facade.actions.attachCreatedIcon({ id: item.id, fileKey, confirmationId });
  }

  protected reload(): void {
    this.facade.actions.resetDialog();
    if (this.params.mode !== CatalogDialogMode.Create)
      this.facade.actions.loadDetail(this.params.id);
    if (
      this.editing &&
      !this.req.definitions.isLoading() &&
      (!this.req.definitions.isSuccess() || !this.facade.data.definitions())
    )
      this.facade.actions.loadDefinitions();
  }
  protected change(command: CatalogChangeCommand): void {
    if (!this.busy() && !this.stale()) this.facade.actions.applyChange(command);
  }
  protected archive(): void {
    const item = this.item();
    if (item && item.status !== CatalogStatus.Archived)
      this.change({ kind: CatalogChange.Archive, id: item.id, version: item.version });
  }
  protected detach(): void {
    const item = this.item();
    if (item?.iconKey)
      this.change({ kind: CatalogChange.Detach, id: item.id, version: item.version });
  }
}
