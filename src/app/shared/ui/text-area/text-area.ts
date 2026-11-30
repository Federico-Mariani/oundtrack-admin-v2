import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormField, type Field } from '@angular/forms/signals';
import { HlmTextarea } from '@spartan-ng/helm/textarea';
@Component({
  selector: 'app-text-area',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormField, HlmTextarea],
  template: `<label class="block space-y-1"
      ><span class="text-xs font-medium text-muted-foreground">{{ label() }}</span
      ><textarea
        hlmTextarea
        class="min-h-20 w-full"
        [formField]="formField()"
        [attr.aria-invalid]="messages().length > 0"
        [attr.aria-describedby]="messages().length ? errorId : null"
      ></textarea>
    </label>
    @if (messages().length) {
      <div [id]="errorId" class="mt-1 text-sm text-destructive" aria-live="polite">
        @for (message of messages(); track $index) {
          <p>{{ message }}</p>
        }
      </div>
    }`,
  host: { class: 'block' },
})
export class TextArea {
  private static nextId = 0;
  protected readonly errorId = 'textarea-errors-' + String(TextArea.nextId++);
  readonly label = input.required<string>();
  readonly formField = input.required<Field<string>>();
  readonly messages = input<ReadonlyArray<string>>([]);
}
