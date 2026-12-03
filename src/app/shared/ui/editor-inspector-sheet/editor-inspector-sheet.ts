import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output, type TemplateRef } from '@angular/core';
import { HlmSheet, HlmSheetContent, HlmSheetPortal } from '@spartan-ng/helm/sheet';

@Component({
  selector: 'app-editor-inspector-sheet',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, HlmSheet, HlmSheetContent, HlmSheetPortal],
  template: `
    <hlm-sheet
      side="right"
      [state]="open() ? 'open' : 'closed'"
      [aria-label]="label()"
      [aria-modal]="true"
      autoFocus="first-heading"
      [restoreFocus]="true"
      (closed)="dismissed.emit()"
    >
      <ng-template hlmSheetPortal>
        <hlm-sheet-content
          [showCloseButton]="false"
          class="w-[min(100vw,28rem)] overflow-y-auto overscroll-contain p-5 motion-reduce:animate-none sm:p-6"
        >
          <ng-container [ngTemplateOutlet]="content()" />
        </hlm-sheet-content>
      </ng-template>
    </hlm-sheet>
  `,
})
export class EditorInspectorSheet {
  readonly label = input.required<string>();
  readonly content = input.required<TemplateRef<unknown>>();
  readonly open = input(false);
  readonly dismissed = output();
}
