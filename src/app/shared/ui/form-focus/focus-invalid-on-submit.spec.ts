import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FocusInvalidOnSubmit } from './focus-invalid-on-submit';

@Component({
  selector: 'app-focus-test-form',
  imports: [FocusInvalidOnSubmit],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form
      novalidate
      appFocusInvalidOnSubmit
      (submit)="$event.preventDefault(); submitted.set(true)"
    >
      <input disabled aria-invalid="true" />
      <input aria-label="Name" [attr.aria-invalid]="submitted() && !valid()" />
      <textarea aria-label="Description" [attr.aria-invalid]="submitted() && !valid()"></textarea>
      <button type="submit">Save</button>
    </form>
  `,
})
class FocusTestForm {
  readonly submitted = signal(false);
  readonly valid = signal(false);
}

describe('Focus after form submission', () => {
  it('moves to the first editable error after validation, but keeps focus on a valid submission', async () => {
    const fixture = TestBed.createComponent(FocusTestForm);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    const save = host.querySelector('button')!;
    save.focus();
    save.click();
    await fixture.whenStable();
    expect(document.activeElement).toBe(host.querySelector('input:not(:disabled)'));
    fixture.componentInstance.valid.set(true);
    save.focus();
    save.click();
    await fixture.whenStable();
    expect(document.activeElement).toBe(save);
  });
});
