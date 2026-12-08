import { ModalSize } from '@shared/ui/modal/modal-options';
import { DestroyRef, inject, type Type, ViewContainerRef } from '@angular/core';
import type { BrnDialogRef } from '@spartan-ng/brain/dialog';
import { ModalService } from '@shared/ui/modal/modal.service';
import type { ModalContent } from '@shared/ui/modal/modal-content';
export class CatalogDetailNavigation {
  private readonly modals = inject(ModalService);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly destroyRef = inject(DestroyRef);
  private ref?: BrnDialogRef<void>;
  private id: string | null = null;
  constructor() {
    this.destroyRef.onDestroy(() => {
      this.id = null;
      this.ref = undefined;
    });
  }
  synchronize(
    id: string | null,
    component: Type<ModalContent<{ id: string; onPosterChanged?: () => void }, void>>,
    closed: (id: string) => void,
    onPosterChanged?: () => void,
  ): void {
    if (id === this.id) return;
    const previous = this.ref;
    this.ref = undefined;
    this.id = id;
    previous?.forceClose();
    if (!id || this.destroyRef.destroyed) return;
    const ref = this.modals.open(
      component,
      { id, ...(onPosterChanged ? { onPosterChanged } : {}) },
      {
        viewContainerRef: this.viewContainerRef,
        size: ModalSize.Detail,
      },
    );
    this.ref = ref;
    ref.closed$.subscribe(() => {
      if (this.ref !== ref || this.destroyRef.destroyed) return;
      this.ref = undefined;
      this.id = null;
      closed(id);
    });
  }
}
