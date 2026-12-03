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
  return { activate, fill, saved, submit, tabs };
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
