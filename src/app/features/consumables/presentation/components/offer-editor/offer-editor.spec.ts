import { BreakpointObserver } from '@angular/cdk/layout';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideTransloco } from '@jsverse/transloco';
import { of } from 'rxjs';
import { LanguageService } from '@app/core/i18n/language/language.service';
import {
  CatalogChange,
  type CatalogChangeCommand,
} from '../../../application/commands/catalog-change.command';
import type { Consumable } from '../../../domain/models/consumable.model';
import type { ProgramObject } from '../../../domain/models/effect-program.model';
import { consumableFixture, definitionFixture } from '../../../testing/catalog.fixtures';
import catalog from '../../i18n/en/catalog.json';
import editor from '../../i18n/en/editor.json';
import table from '../../i18n/en/table.json';
import timeline from '../../i18n/en/timeline.json';
import { OfferEditor } from './offer-editor';

class TranslationLoader {
  getTranslation() {
    return of({ consumables: { catalog, editor, table, timeline } });
  }
}

async function setup(item: Consumable | null = consumableFixture()) {
  TestBed.configureTestingModule({
    providers: [
      provideTransloco({
        config: { availableLangs: ['en', 'it'], defaultLang: 'en', prodMode: true },
        loader: TranslationLoader,
      }),
      {
        provide: LanguageService,
        useValue: { activeLanguage: signal('en'), activeLocale: signal('en-US') },
      },
    ],
  });
  const fixture = TestBed.createComponent(OfferEditor);
  const saved = vi.fn<(command: CatalogChangeCommand) => void>();
  fixture.componentRef.setInput('item', item);
  fixture.componentRef.setInput('definitions', definitionFixture());
  fixture.componentInstance.save.subscribe(saved);
  await fixture.whenStable();
  const root = fixture.nativeElement as HTMLElement;
  const tabs = root.querySelectorAll<HTMLButtonElement>('[role="tab"]');
  const activate = async (index: number) => {
    tabs[index].click();
    await fixture.whenStable();
  };
  const submit = async () => {
    root
      .querySelector('form')
      ?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await fixture.whenStable();
  };
  const fill = async (selector: string, value: string) => {
    const field = root.querySelector<HTMLInputElement>(selector)!;
    field.value = value;
    field.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();
  };
  return { activate, fill, saved, submit, tabs, root, fixture };
}

describe('Consumable editor workspace', () => {
  it('keeps unsaved offer and translation edits in one revision across tabs', async () => {
    const { activate, fill, saved, submit, tabs } = await setup();
    expect(Array.from(tabs, (tab) => tab.textContent.trim())).toEqual([
      'Presentation',
      'Technical settings',
      'Timeline',
    ]);
    await activate(1);
    await fill('[data-editor-section="offer"] input[type="number"]', '200');
    await activate(0);
    await fill('[data-editor-section="languages"] input[type="text"]', 'New display name');
    await activate(2);
    expect(saved).not.toHaveBeenCalled();
    await submit();
    expect(saved).toHaveBeenCalledTimes(1);
    const command = saved.mock.calls[0][0];
    expect(command.kind).toBe(CatalogChange.Edit);
    if (command.kind !== CatalogChange.Edit) throw new Error('Expected a versioned edit');
    expect(command.revision).toMatchObject({ version: 4, coinPrice: 200 });
    expect(command.revision.translations?.map(({ name }) => name)).toContain('New display name');
  });

  it('opens the tab with invalid fields on save and makes the issue visible in navigation', async () => {
    const { activate, fill, saved, submit, tabs } = await setup();
    await activate(0);
    await fill('[data-editor-section="languages"] input[type="text"]', '');
    await activate(2);
    await submit();
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    expect(tabs[0].textContent).toContain('Needs attention');
    expect(saved).not.toHaveBeenCalled();
  });
  it('edits the selected nested effect directly on its track', async () => {
    TestBed.overrideProvider(BreakpointObserver, {
      useValue: { isMatched: () => true, observe: () => of({ matches: true, breakpoints: {} }) },
    });
    const offer = consumableFixture();
    const timeline: { sequence: ReadonlyArray<ProgramObject> } = {
      sequence: [
        { waitMs: 200 },
        { op: 'audio.lowPass', durationMs: 1000, params: { value: 700 } },
      ],
    };
    const { fixture, root, saved, submit } = await setup({
      ...offer,
      program: { ...offer.program, cues: [{ ...offer.program.cues[0], timeline }] },
    });
    const click = async (target: HTMLButtonElement) => {
      target.click();
      await fixture.whenStable();
    };
    const clip = root.querySelector<HTMLButtonElement>('[data-timeline-clip="1"]')!;
    await click(clip);
    expect(clip.getAttribute('aria-pressed')).toBe('true');
    expect(root.querySelector('[data-timeline-readouts]')?.textContent).toContain('1.2 s');

    const fields = Array.from(root.querySelectorAll<HTMLLabelElement>('aside label')).filter(
      (label) => label.textContent.trim() === 'Duration (s)',
    );
    expect(fields).toHaveLength(1);
    const duration = fields[0].control as HTMLInputElement;
    expect(duration.value).toBe('1');
    duration.value = '1,5';
    duration.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();
    await submit();

    const command = saved.mock.calls.at(0)?.[0];
    expect(command?.kind).toBe(CatalogChange.Edit);
    if (command?.kind !== CatalogChange.Edit) throw new Error('Expected a versioned edit');
    expect(command.revision.program?.cues[0]['timeline']).toEqual({
      sequence: [timeline.sequence[0], { ...timeline.sequence[1], durationMs: 1500 }],
    });
  });
  it('copies across events, edits the independent copy and leaves native field shortcuts alone', async () => {
    TestBed.overrideProvider(BreakpointObserver, {
      useValue: { isMatched: () => true, observe: () => of({ matches: true, breakpoints: {} }) },
    });
    const offer = consumableFixture();
    const source = offer.program.cues[0];
    const blur = { op: 'poster.blur', durationMs: 500, params: { value: 0.6 } };
    const target = { trigger: 'hint.unlocked', timeline: blur };
    const { fixture, root, submit, saved } = await setup({
      ...offer,
      program: { ...offer.program, cues: [source, target] },
    });
    const click = async (selector: string) => {
      root.querySelector<HTMLButtonElement>(selector)!.click();
      await fixture.whenStable();
    };
    const shortcut = async (element: Element, key: string) => {
      const event = new KeyboardEvent('keydown', {
        key,
        ctrlKey: true,
        bubbles: true,
        cancelable: true,
      });
      element.dispatchEvent(event);
      await fixture.whenStable();
      return event.defaultPrevented;
    };
    const clip = '[data-timeline-clip="root"]';
    await click(clip);
    expect(await shortcut(root.querySelector(clip)!, 'c')).toBe(true);
    await click('[data-timeline-stage="1"]');
    await click(clip);
    expect(await shortcut(root.querySelector(clip)!, 'v')).toBe(true);
    const duration = Array.from(root.querySelectorAll<HTMLLabelElement>('aside label')).find(
      (label) => label.textContent.trim() === 'Duration (s)',
    )!.control as HTMLInputElement;
    expect(await shortcut(duration, 'v')).toBe(false);
    duration.value = '1.25';
    duration.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();
    await submit();
    const command = saved.mock.calls.at(0)?.[0];
    if (command?.kind !== CatalogChange.Edit) throw new Error('Expected a versioned edit');
    expect(command.revision.program?.cues).toEqual([
      source,
      {
        ...target,
        timeline: {
          sequence: [blur, { op: 'audio.lowPass', durationMs: 1250, params: { value: 700 } }],
        },
      },
    ]);
  });

  it('retains the selected cue and focuses an invalid nested parameter rather than editing its twin', async () => {
    TestBed.overrideProvider(BreakpointObserver, {
      useValue: { isMatched: () => true, observe: () => of({ matches: true, breakpoints: {} }) },
    });
    const offer = consumableFixture();
    const blur = Object.freeze({
      op: 'poster.blur',
      params: Object.freeze({ value: 0.85 }),
      durationMs: 8000,
    });
    const second = Object.freeze({
      trigger: 'hint.unlocked',
      when: { hintType: 'year' },
      timeline: Object.freeze({ parallel: [blur, { ...blur }] }),
    });
    const { fixture, root, fill, submit, saved } = await setup({
      ...offer,
      program: { ...offer.program, cues: [...offer.program.cues, second] },
    });
    const click = async (selector: string) => {
      root.querySelector<HTMLButtonElement>(selector)!.click();
      await fixture.whenStable();
    };
    await click('[data-timeline-stage="1"]');
    await click('[data-timeline-clip="1"]');
    expect(root.querySelector('aside')?.textContent).toContain('Effect #2');
    await fill('aside app-effect-program-field:last-child input', '120');
    await click('[data-timeline-stage="0"]');
    await submit();
    expect(saved).not.toHaveBeenCalled();
    expect(root.querySelector('[data-timeline-stage="1"]')?.getAttribute('aria-pressed')).toBe(
      'true',
    );
    expect(root.querySelector('[data-timeline-clip="1"]')?.getAttribute('aria-pressed')).toBe(
      'true',
    );
    expect(root.querySelector('aside input[aria-invalid="true"]')).not.toBeNull();
    await fill('aside app-effect-program-field:last-child input', '42');
    await submit();
    const revision = saved.mock.calls.at(0)?.[0];
    expect(revision).toMatchObject({
      revision: {
        version: 4,
        program: {
          cues: [
            offer.program.cues[0],
            { ...second, timeline: { parallel: [blur, { ...blur, params: { value: 0.42 } }] } },
          ],
        },
      },
    });
  });
  it('creates in presentation, technical settings and timeline order without saving intermediate steps', async () => {
    const { fill, saved, submit, tabs } = await setup(null);
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    await submit();
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    await fill('[data-editor-section="languages"] input[type="text"]', 'Static signal');
    await fill('[data-editor-section="languages"] textarea', 'Makes the track sound muffled.');
    await submit();
    expect(tabs[1].getAttribute('aria-selected')).toBe('true');
    await submit();
    expect(tabs[1].getAttribute('aria-selected')).toBe('true');
    await fill('[data-editor-section="offer"] input[type="text"]', 'static_signal');
    await submit();
    expect(tabs[2].getAttribute('aria-selected')).toBe('true');
    expect(saved).not.toHaveBeenCalled();
  });
});
