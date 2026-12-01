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
import { SUPPORTED_EFFECT_SCHEMA } from '../../../domain/models/effect-definition.model';
import {
  CatalogDialogMode,
  type CatalogDialogParams,
} from '../../view-models/catalog-dialog-mode.view-model';
import { operationErrorKey } from '../../view-models/operation-error.view-model';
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
    ConsumableIconEditor,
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
    () => this.req.change.isLoading() || this.req.icon.isLoading(),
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
      this.facade.data
        .definitions()
        .some(
          (d) =>
            d.schemaVersion === SUPPORTED_EFFECT_SCHEMA &&
            (!item || d.effectType === item.effectType),
        )
    );
  });
  constructor() {
    this.reload();
    afterRenderEffect(() => this.failureSummary()?.nativeElement.focus());
    inject(DestroyRef).onDestroy(() => {
      this.facade.actions.resetDialog();
    });
    effect(() => {
      if (this.req.change.isSuccess() || this.req.icon.isSuccess())
        untracked(() => {
          this.toast.success(this.i18n.translate('consumables.catalog.saved.' + this.params.mode));
          this.ref.close(true);
        });
      else if (this.failure())
        untracked(() => {
          this.toast.error(this.i18n.translate('consumables.catalog.changeFailed'));
        });
    });
  }
  protected reload(): void {
    this.facade.actions.resetDialog();
    if (this.params.mode !== CatalogDialogMode.Create)
      this.facade.actions.loadDetail(this.params.id);
    if (
      this.editing &&
      !this.req.definitions.isLoading() &&
      (!this.req.definitions.isSuccess() || !this.facade.data.definitions().length)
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
