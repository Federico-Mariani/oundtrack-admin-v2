import { afterNextRender, Directive, ElementRef, inject, Injector } from '@angular/core';
@Directive({
  selector: 'form[appFocusInvalidOnSubmit]',
  host: { '(submit)': 'focusInvalid()' },
})
export class FocusInvalidOnSubmit {
  private readonly element = inject<ElementRef<HTMLFormElement>>(ElementRef);
  private readonly injector = inject(Injector);
  protected focusInvalid(): void {
    afterNextRender(
      () => {
        this.element.nativeElement
          .querySelector<HTMLElement>(
            ':is(input, textarea, select, button, [role="combobox"])[aria-invalid="true"]:not(:disabled)',
          )
          ?.focus();
      },
      { injector: this.injector },
    );
  }
}
