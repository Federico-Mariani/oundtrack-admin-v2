import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { BrnDialogRef, injectBrnDialogContext } from '@spartan-ng/brain/dialog';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { RequestErrorCode } from '@shared/state/request/request-error';
import { Button } from '@shared/ui/button/button';
import { MediaImage } from '@shared/ui/media-image/media-image';
import type { ModalContent } from '@shared/ui/modal/modal-content';
import { ModalFrame } from '@shared/ui/modal/modal-frame';
import { Shimmer } from '@shared/ui/shimmer/shimmer';
import { CatalogPostersFacade } from '../../../application/state/facades/catalog-posters.facade';
import {
  CATALOG_POSTERS_I18N_SCOPE,
  catalogPostersTranslationsLoader,
} from '../../i18n/catalog-posters-translations.loader';
import type { CatalogPostersModalParams } from './catalog-posters-modal-params';

const PAGE_SIZE = 12;

@Component({
  selector: 'app-catalog-posters-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Button, MediaImage, ModalFrame, Shimmer, TranslocoDirective],
  providers: [
    provideTranslocoScope({
      scope: CATALOG_POSTERS_I18N_SCOPE,
      loader: catalogPostersTranslationsLoader,
    }),
  ],
  templateUrl: './catalog-posters-modal.html',
})
export class CatalogPostersModal implements ModalContent<CatalogPostersModalParams, boolean> {
  readonly params = injectBrnDialogContext<{ params: CatalogPostersModalParams }>().params;
  readonly ref = inject<BrnDialogRef<boolean>>(BrnDialogRef);
  protected readonly facade = inject(CatalogPostersFacade);
  protected readonly selected = signal<string | null>(null);
  private readonly reconcilingPath = signal<string | null>(null);
  protected readonly visibleCount = signal(PAGE_SIZE);
  protected readonly placeholders = [0, 1, 2, 3];
  protected readonly conflicted = computed(
    () => this.facade.requests.select.error()?.code === RequestErrorCode.Conflict,
  );
  protected readonly needsReconciliation = computed(() => {
    const code = this.facade.requests.select.error()?.code;
    return (
      code === RequestErrorCode.Conflict ||
      code === RequestErrorCode.Network ||
      code === RequestErrorCode.Server ||
      code === RequestErrorCode.Unknown
    );
  });

  protected readonly refreshOnDismiss = computed(
    () => this.needsReconciliation() || this.reconcilingPath() !== null,
  );

  protected readonly canSave = computed(() => {
    const current = this.facade.data.options();
    const selected = this.selected();
    return (
      !!current &&
      !!selected &&
      !this.needsReconciliation() &&
      !(selected === current.currentSourcePath && current.currentStored) &&
      !this.facade.requests.select.isLoading()
    );
  });

  constructor() {
    this.reload();
    effect(() => {
      if (this.facade.requests.select.isSuccess())
        untracked(() => {
          this.finishSave();
        });
    });
    effect(() => {
      const path = this.reconcilingPath();
      if (!path || !this.facade.requests.load.isSuccess()) return;
      const current = this.facade.data.options();
      if (!current) return;
      untracked(() => {
        this.reconcilingPath.set(null);
        if (current.currentSourcePath === path && current.currentStored) {
          this.finishSave();
        } else if (current.options.some((option) => option.path === path)) {
          this.selected.set(path);
        }
      });
    });
    inject(DestroyRef).onDestroy(() => {
      this.facade.actions.reset();
    });
  }

  private finishSave(): void {
    // Finish the confirmed write even when no further render is scheduled.
    this.ref.forceClose(true);
  }

  protected reload(): void {
    if (this.needsReconciliation()) this.reconcilingPath.set(this.selected());
    this.selected.set(null);
    this.visibleCount.set(PAGE_SIZE);
    this.facade.actions.reset();
    this.facade.actions.load(this.params.target);
  }

  protected showMore(): void {
    this.visibleCount.update((count) => count + PAGE_SIZE);
  }

  protected save(): void {
    const options = this.facade.data.options();
    const path = this.selected();
    if (!options || !path || !this.canSave()) return;
    this.facade.actions.select({
      target: this.params.target,
      expectedRevision: options.revision,
      path,
    });
  }
}
