import { afterNextRender, ElementRef, inject, Injectable, Injector, signal } from '@angular/core';
import type { ProgramObject } from '../../../domain/models/effect-program.model';
import { timelineEntryAt, type TimelinePath } from '../../forms/effect-timeline.form';
import { timelinePathKey } from '../../view-models/effect-timeline.view-model';

@Injectable()
export class TimelineWorkspace {
  private readonly root = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly selection = signal<{ index: number; path: TimelinePath } | null>(null);
  readonly selected = this.selection.asReadonly();

  clear(): void {
    this.selection.set(null);
  }

  select(index: number, path: TimelinePath): void {
    this.selection.set({ index, path });
    this.reveal(`[data-timeline-inspector="${String(index)}"]`);
  }

  jumpToStage(index: number): void {
    this.reveal(`[data-timeline-stage="${String(index)}"]`);
  }

  selectedKey(index: number): string | null {
    const selection = this.selected();
    return selection?.index === index ? timelinePathKey(selection.path) : null;
  }

  selectedNode(index: number, root: ProgramObject): ProgramObject | undefined {
    const selection = this.selected();
    return selection?.index === index ? timelineEntryAt(root, selection.path) : undefined;
  }

  private reveal(selector: string): void {
    afterNextRender(
      () => {
        const element = this.root.nativeElement.querySelector<HTMLElement>(selector);
        const control = element?.querySelector<HTMLElement>(
          'app-select button, [data-timeline-focus]',
        );
        if (!control) return;
        control.focus({ preventScroll: true });
        const reducedMotion = control.ownerDocument.defaultView?.matchMedia(
          '(prefers-reduced-motion: reduce)',
        ).matches;
        control.scrollIntoView({
          block: 'nearest',
          behavior: reducedMotion ? 'instant' : 'smooth',
        });
      },
      { injector: this.injector },
    );
  }
}
