import { observeContentMotion } from './observe-content-motion';

describe('Dashboard content motion', () => {
  let root: HTMLElement;
  let stop: () => void;
  let reveal: () => void;
  const pending = new Set<Element>();
  const cancel = vi.fn();
  const animate = vi.fn(() => ({ cancel, onfinish: null, oncancel: null }));
  const original = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'animate');

  beforeEach(() => {
    pending.clear();
    cancel.mockClear();
    animate.mockClear();
    Object.defineProperty(HTMLElement.prototype, 'animate', { configurable: true, value: animate });
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(
          callback: (
            entries: Array<Pick<IntersectionObserverEntry, 'target' | 'isIntersecting'>>,
          ) => void,
        ) {
          reveal = () => {
            callback(Array.from(pending, (target) => ({ target, isIntersecting: true })));
          };
        }
        observe(target: Element): void {
          pending.add(target);
        }
        unobserve(target: Element): void {
          pending.delete(target);
        }
        disconnect(): void {
          pending.clear();
        }
      },
    );
    root = document.createElement('main');
    document.body.append(root);
    stop = observeContentMotion(root, 'main');
  });

  afterEach(() => {
    stop();
    root.remove();
    if (original) Object.defineProperty(HTMLElement.prototype, 'animate', original);
    else Reflect.deleteProperty(HTMLElement.prototype, 'animate');
    vi.unstubAllGlobals();
  });

  it('reveals late table values and dialog text individually, leaving placeholders alone', async () => {
    root.innerHTML =
      '<table><tbody><tr><td>Interstellar</td><td><span>Drama</span></td></tr></tbody></table><dialog open><h2>Edit</h2><label>Title</label><input><span data-slot="skeleton">Loading</span></dialog>';
    await Promise.resolve();
    expect(animate).not.toHaveBeenCalled();
    reveal();
    expect(animate.mock.contexts).toEqual(
      Array.from(root.querySelectorAll('td:first-child, td span, h2, label, input')),
    );
  });

  it('settles keyboard focus immediately and releases pending and active content on teardown', async () => {
    root.innerHTML = '<button><span>Save</span></button><p>Details</p>';
    await Promise.resolve();
    root.querySelector('button')?.focus();
    reveal();
    expect(animate.mock.contexts).toEqual([root.querySelector('p')]);
    root.insertAdjacentHTML('beforeend', '<p>More details</p>');
    await Promise.resolve();
    stop();
    expect(cancel).toHaveBeenCalledOnce();
    expect(root.querySelector('[data-motion-pending]')).toBeNull();
  });

  it('animates a newly opened panel and translated values without replaying a ticking clock', async () => {
    root.innerHTML =
      '<section data-motion-open="false"><p>Title</p><span data-live-value>0:00</span></section>';
    await Promise.resolve();
    reveal();
    expect(animate).not.toHaveBeenCalled();
    root.querySelector('section')?.setAttribute('data-motion-open', 'true');
    await Promise.resolve();
    reveal();
    expect(animate).toHaveBeenCalledTimes(2);
    for (const result of animate.mock.results) {
      const animation = result.value as Animation;
      animation.onfinish?.call(animation, new Event('finish') as AnimationPlaybackEvent);
    }
    const title = root.querySelector('p')!;
    title.textContent = 'Updated title';
    root.querySelector('span')!.textContent = '0:01';
    await Promise.resolve();
    expect(animate.mock.contexts.slice(2)).toEqual([title]);
  });
});
