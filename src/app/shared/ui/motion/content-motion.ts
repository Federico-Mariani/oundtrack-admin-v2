import {
  afterNextRender,
  DestroyRef,
  Directive,
  DOCUMENT,
  ElementRef,
  inject,
} from '@angular/core';
import { observeContentMotion } from './observe-content-motion';

@Directive({ selector: '[appContentMotion]' })
export class ContentMotion {
  constructor() {
    const document = inject(DOCUMENT);
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const view = document.defaultView;
      if (
        !view ||
        typeof view.matchMedia !== 'function' ||
        typeof view.IntersectionObserver !== 'function' ||
        typeof view.HTMLElement.prototype.animate !== 'function'
      )
        return;
      const reduced = view.matchMedia('(prefers-reduced-motion: reduce)');
      const scope = `${host.localName}, .cdk-overlay-container, [data-sonner-toaster]`;
      let stop = reduced.matches ? undefined : observeContentMotion(document.body, scope);
      const sync = (): void => {
        stop?.();
        stop = reduced.matches ? undefined : observeContentMotion(document.body, scope, false);
      };
      reduced.addEventListener('change', sync);
      destroy.onDestroy(() => {
        reduced.removeEventListener('change', sync);
        stop?.();
      });
    });
  }
}
