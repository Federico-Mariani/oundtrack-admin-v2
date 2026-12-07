import { inject, Injectable, DestroyRef, type Type } from '@angular/core';
import { HlmDialogService } from '@spartan-ng/helm/dialog';
import type { BrnDialogRef } from '@spartan-ng/brain/dialog';
import type { ModalContent } from './modal-content';
import { ModalSize, type ModalOptions } from './modal-options';

/** Global component-based entry point using Spartan's dialog and overlay lifecycle. */
@Injectable({ providedIn: 'root' })
export class ModalService {
  private readonly dialog = inject(HlmDialogService);

  open<TParams, TResult>(
    component: Type<ModalContent<TParams, TResult>>,
    params: NoInfer<TParams>,
    options: ModalOptions,
  ): BrnDialogRef<TResult> {
    const ref = this.dialog.open<TResult, { params: TParams }>(component, {
      context: { params },
      viewContainerRef: options.viewContainerRef,
      ariaModal: true,
      autoFocus: 'first-tabbable',
      restoreFocus: true,
      disableClose: options.disableClose ?? false,
      showCloseButton: false,
      contentClass: `max-w-[calc(100vw-2*var(--layout-gutter))] overflow-hidden p-0 ${options.size ?? ModalSize.Form}`,
    });
    const unregister = options.viewContainerRef.injector.get(DestroyRef).onDestroy(() => {
      ref.forceClose();
    });
    ref.closed$.subscribe(() => {
      unregister();
    });
    return ref;
  }
}
