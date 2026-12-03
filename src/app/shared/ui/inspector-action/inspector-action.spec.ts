import { TestBed } from '@angular/core/testing';
import { InspectorAction } from './inspector-action';

describe('InspectorAction', () => {
  it('associates the open action with its inspector and uses the filled Spartan variant', async () => {
    const fixture = TestBed.createComponent(InspectorAction);
    fixture.componentRef.setInput('text', 'Event settings');
    fixture.componentRef.setInput('controls', 'inspector');
    await fixture.whenStable();

    const host = fixture.nativeElement as HTMLElement;
    const button = host.querySelector('button')!;
    expect(button.textContent.trim()).toBe('Event settings');
    expect(button.getAttribute('type')).toBe('button');
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(button.getAttribute('aria-controls')).toBeNull();
    expect(button.classList.contains('bg-primary')).toBe(false);

    fixture.componentRef.setInput('active', true);
    await fixture.whenStable();
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(button.getAttribute('aria-controls')).toBe('inspector');
    expect(button.classList.contains('bg-primary')).toBe(true);
  });

  it('bubbles only enabled native button clicks to the host', async () => {
    const fixture = TestBed.createComponent(InspectorAction);
    fixture.componentRef.setInput('text', 'Event settings');
    fixture.componentRef.setInput('disabled', true);
    await fixture.whenStable();

    const host = fixture.nativeElement as HTMLElement;
    const button = host.querySelector('button')!;
    const click = vi.fn();
    host.addEventListener('click', click);
    expect(button.disabled).toBe(true);
    button.click();
    expect(click).not.toHaveBeenCalled();

    fixture.componentRef.setInput('disabled', false);
    await fixture.whenStable();
    button.click();
    expect(click).toHaveBeenCalledTimes(1);
  });
});
