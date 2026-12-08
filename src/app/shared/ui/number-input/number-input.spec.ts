import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';
import { provideTransloco } from '@jsverse/transloco';
import { of } from 'rxjs';
import { NumberInput } from './number-input';

@Component({
  imports: [NumberInput],
  template: `
    <app-number-input [formField]="fields.hints" label="Hints" [messages]="messages()" />
  `,
})
class NumberInputHost {
  private readonly draft = signal({ hints: '6' });
  protected readonly fields = form(this.draft);
  readonly messages = signal<ReadonlyArray<string>>(['Choose a value from 0 to 5']);
}

class EmptyTranslationLoader {
  getTranslation() {
    return of({});
  }
}

describe('Numeric input validation feedback', () => {
  it('associates external messages with the input and clears its invalid state when corrected', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideTransloco({
          config: { availableLangs: ['en'], defaultLang: 'en', prodMode: true },
          loader: EmptyTranslationLoader,
        }),
      ],
    });
    const fixture = TestBed.createComponent(NumberInputHost);
    fixture.detectChanges();
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    const input = host.querySelector('input');

    if (!input) throw new Error('Missing numeric input');
    const errorId = input.getAttribute('aria-describedby');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('data-matches-spartan-invalid')).toBe('true');
    if (!errorId) throw new Error('Missing link to the numeric input error');
    expect(host.querySelector('#' + errorId)?.textContent).toContain('Choose a value from 0 to 5');

    fixture.componentInstance.messages.set([]);
    fixture.detectChanges();
    expect(input.getAttribute('aria-invalid')).toBeNull();
    expect(input.getAttribute('aria-describedby')).toBeNull();
    expect(input.getAttribute('data-matches-spartan-invalid')).toBeNull();
  });
});
