import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnimatedTotal } from './animated-total';
import { Reveal } from './reveal';

@Component({
  imports: [Reveal, AnimatedTotal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section appReveal="panel">
      <button type="button">Open</button>
      <app-animated-total [value]="1250" locale="en" />
    </section>
  `,
})
class MotionFixture {}

describe('Dashboard entry motion', () => {
  const preference = Object.assign(new EventTarget(), { matches: false });
  const disconnect = vi.fn();

  beforeEach(() => {
    disconnect.mockClear();
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        readonly observe = vi.fn();
        readonly disconnect = disconnect;
      },
    );
    vi.stubGlobal('matchMedia', () => preference);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  async function render(): Promise<HTMLElement> {
    const fixture = TestBed.createComponent(MotionFixture);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('exposes the final total immediately and settles an offscreen panel on keyboard focus', async () => {
    const root = await render();
    expect(root.querySelector('app-animated-total .sr-only')?.textContent).toBe('1,250');
    expect(root.querySelector('app-animated-total [aria-hidden]')?.textContent).toBe('0');
    root.querySelector('button')?.focus();
    expect(root.querySelector('section')?.style.opacity).toBe('');
    expect(disconnect).toHaveBeenCalled();
  });

  it('restores the final values if motion is disabled during an entrance', async () => {
    const root = await render();
    preference.dispatchEvent(new Event('change'));
    TestBed.tick();
    expect(root.querySelector('app-animated-total [aria-hidden]')?.textContent).toBe('1,250');
    expect(root.querySelector('section')?.style.transform).toBe('');
  });

  it('shows the final state when motion is reduced', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    const root = await render();
    expect(root.querySelector('app-animated-total [aria-hidden]')?.textContent).toBe('1,250');
    expect(root.querySelector('section')?.style.opacity).toBe('');
  });
});
