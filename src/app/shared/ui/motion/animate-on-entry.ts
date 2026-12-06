import { afterNextRender, DestroyRef, ElementRef, inject } from '@angular/core';
import type { gsap } from 'gsap';

export function animateOnEntry(
  create: (element: Element) => gsap.core.Tween,
  onFinish?: () => void,
): void {
  const element = inject<ElementRef<Element>>(ElementRef).nativeElement;
  const destroyRef = inject(DestroyRef);

  afterNextRender(() => {
    const view = element.ownerDocument.defaultView;
    if (
      !view ||
      typeof view.IntersectionObserver !== 'function' ||
      typeof view.matchMedia !== 'function'
    ) {
      return;
    }
    const reduced = view.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduced.matches || element.matches(':focus-within')) return;

    const tween = create(element);
    let finished = false;
    const observer = new view.IntersectionObserver((entries) => {
      if (finished || !entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      tween.play();
    });
    const finish = (): void => {
      if (finished) return;
      finished = true;
      observer.disconnect();
      element.removeEventListener('focusin', finish);
      reduced.removeEventListener('change', finish);
      tween.revert();
      if (!destroyRef.destroyed) {
        unregister();
        onFinish?.();
      }
    };
    const unregister = destroyRef.onDestroy(finish);

    tween.eventCallback('onComplete', finish);
    element.addEventListener('focusin', finish);
    reduced.addEventListener('change', finish);
    observer.observe(element.closest('svg') ?? element);
  });
}
