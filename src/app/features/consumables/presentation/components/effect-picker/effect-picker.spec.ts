import { TestBed } from '@angular/core/testing';
import { EffectPicker } from './effect-picker';

async function setup() {
  const fixture = TestBed.createComponent(EffectPicker);
  fixture.componentRef.setInput('items', [
    { label: 'Filtro passa-basso', value: 'audio.lowPass' },
    { label: 'Tonalità', value: 'audio.pitch' },
    { label: 'Sfocatura', value: 'poster.blur' },
    { label: 'Attesa', value: 'wait' },
  ]);
  fixture.componentRef.setInput('categoryLabels', {
    audio: 'Audio',
    poster: 'Poster',
    wait: 'Attesa',
  });
  fixture.componentRef.setInput('addLabel', 'Aggiungi effetto o attesa');
  fixture.componentRef.setInput('closeLabel', 'Chiudi ricerca effetti');
  fixture.componentRef.setInput('searchLabel', 'Cerca un effetto');
  fixture.componentRef.setInput('emptyLabel', 'Nessun effetto corrispondente.');
  const picked = vi.fn<(value: string) => void>();
  fixture.componentInstance.picked.subscribe(picked);
  await fixture.whenStable();
  const root = fixture.nativeElement as HTMLElement;
  const trigger = root.querySelector('button')!;
  trigger.click();
  await fixture.whenStable();
  const search = root.querySelector('input')!;
  const fill = async (value: string) => {
    search.value = value;
    search.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();
  };
  return { fixture, root, trigger, search, picked, fill };
}

describe('Effect picker', () => {
  it('groups available operations and searches localized names without requiring accents', async () => {
    const { root, fill } = await setup();
    expect(
      Array.from(root.querySelectorAll('[role="group"]'), (el) => el.getAttribute('aria-label')),
    ).toEqual(['Audio', 'Poster', 'Attesa']);
    await fill('tonalita AUDIO');
    expect(root.querySelector('[role="group"]')?.textContent).toContain('Tonalità');
    expect(root.querySelectorAll('[role="group"] button')).toHaveLength(1);
    await fill('not found');
    expect(root.querySelector('[role="status"]')?.textContent).toContain('Nessun effetto');
  });

  it('does not submit the enclosing form on Enter and picks a unique result', async () => {
    const { fixture, root, trigger, search, picked, fill } = await setup();
    const enter = () =>
      search.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }),
      );
    expect(enter()).toBe(false);
    expect(picked).not.toHaveBeenCalled();
    await fill('passa-basso');
    expect(enter()).toBe(false);
    await fixture.whenStable();
    expect(picked).toHaveBeenCalledExactlyOnceWith('audio.lowPass');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(root.querySelector('input')).toBeNull();
  });

  it('uses Escape to return focus to the disclosure and resets the search on reopening', async () => {
    const { fixture, trigger, search, fill, root } = await setup();
    await fill('poster');
    search.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(root.ownerDocument.activeElement).toBe(trigger);
    trigger.click();
    await fixture.whenStable();
    expect(root.querySelector('input')?.value).toBe('');
    expect(root.querySelectorAll('[role="group"] button')).toHaveLength(4);
  });
});
