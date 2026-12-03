import { afterNextRender, ElementRef, inject, Injectable, Injector, signal } from '@angular/core';
import type { ProgramObject } from '../../../domain/models/effect-program.model';
import { timelineEntryAt, type TimelinePath } from '../../forms/effect-timeline.form';
import { timelinePathKey } from '../../view-models/effect-timeline.view-model';

@Injectable()
export class TimelineWorkspace {
  private readonly root = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly selection = signal<{ index: number; path: TimelinePath } | null>(null);
  private readonly cue = signal(0);
  readonly activeCue = this.cue.asReadonly();
  readonly selected = this.selection.asReadonly();

  clear(): void {
    this.selection.set(null);
  }

  selectCue(index: number): void {
    if (this.activeCue() === index) return;
    this.cue.set(index);
    this.clear();
  }

  select(index: number, path: TimelinePath): void {
    this.selection.set({ index, path });
    this.reveal(`[data-timeline-inspector="${String(index)}"]`);
  }

  jumpToStage(index: number): void {
    this.reveal(`[data-timeline-stage="${String(index)}"]`);
  }

  focusNavigation(index: number): void {
    this.reveal(`[data-timeline-stage="${String(index)}"], [data-timeline-empty]`);
  }

  focusClip(index: number, key: string | null): void {
    if (key === null) {
      this.jumpToStage(index);
      return;
    }
    this.reveal(`[data-timeline-clip="${key}"]`, `[data-timeline-stage="${String(index)}"]`);
  }

  focusRemovalConfirmation(): void {
    this.reveal('[data-timeline-remove-confirmation] button');
  }

  focusRemoveEvent(): void {
    this.reveal('[data-timeline-remove] button');
  }

  focusRemovalUndo(): void {
    this.reveal('[data-timeline-undo] button');
  }

  focusTriggerConfirmation(): void {
    this.reveal('[data-timeline-trigger-confirmation] button');
  }

  focusTrigger(): void {
    this.reveal('[data-timeline-trigger] button');
  }

  focusPanel(): void {
    this.reveal('[data-timeline-panel]');
  }

  focusPanelControl(panel: string): void {
    this.reveal(`[data-timeline-panel-control="${panel}"] button`);
  }

  focusInvalidCue(index: number): void {
    afterNextRender(
      () => {
        const root = this.root.nativeElement;
        const cue = root.querySelector<HTMLElement>(`[data-timeline-cue="${String(index)}"]`);
        const panel = root.querySelector<HTMLElement>('[data-timeline-panel]');
        const fields = (cue ?? panel)?.querySelectorAll<HTMLElement>(
          ':is(input, select, button, [role="combobox"]):is([aria-invalid="true"], [data-matches-spartan-invalid="true"]):not(:disabled)',
        );
        const invalid = Array.from(fields ?? []).find((field) => field.getClientRects().length > 0);
        (invalid ?? root.querySelector<HTMLElement>('[data-editor-error]'))?.focus();
      },
      { injector: this.injector },
    );
  }

  selectedKey(index: number): string | null {
    const selection = this.selected();
    return selection?.index === index ? timelinePathKey(selection.path) : null;
  }

  selectedNode(index: number, root: ProgramObject): ProgramObject | undefined {
    const selection = this.selected();
    return selection?.index === index ? timelineEntryAt(root, selection.path) : undefined;
  }

  private reveal(selector: string, fallback?: string): void {
    afterNextRender(
      () => {
        const root = this.root.nativeElement;
        const element =
          root.querySelector<HTMLElement>(selector) ??
          (fallback ? root.querySelector<HTMLElement>(fallback) : null);
        const control = element?.matches('button')
          ? element
          : element?.querySelector<HTMLElement>(
              'app-select button, [data-timeline-focus], [data-timeline-empty] button',
            );
        if (!control) return;
        control.focus({ preventScroll: true });
        const reducedMotion = control.ownerDocument.defaultView?.matchMedia(
          '(prefers-reduced-motion: reduce)',
        ).matches;
        control.scrollIntoView({
          block: 'nearest',
          inline: 'nearest',
          behavior: reducedMotion ? 'instant' : 'smooth',
        });
      },
      { injector: this.injector },
    );
  }
}
