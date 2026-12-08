import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideTransloco } from '@jsverse/transloco';
import { of } from 'rxjs';
import { LanguageService } from '@app/core/i18n/language/language.service';
import { GameModeLanguage, type GameModeInfo } from '../../../domain/models/game-mode-info.model';
import { createGameModeContentDraft } from '../../forms/game-mode-content.form';
import editor from '../../i18n/en/editor.json';
import {
  GAME_MODE_CONTENT_IMAGES_PROVIDERS,
  GameModeContentImages,
} from '../../services/game-mode-content-images.service';
import { GameModeContentEditor } from './game-mode-content-editor';

class TranslationLoader {
  getTranslation() {
    return of({ gameModes: { editor } });
  }
}

const italian: GameModeInfo = {
  language: GameModeLanguage.Italian,
  name: 'Classica',
  description: null,
  image: 'https://storage.example.test/classica.png?signature=first',
};
const english: GameModeInfo = {
  language: GameModeLanguage.English,
  name: 'Classic',
  description: null,
  image: null,
};

async function setup(saved: ReadonlyArray<GameModeInfo> = []) {
  TestBed.configureTestingModule({
    providers: [
      ...GAME_MODE_CONTENT_IMAGES_PROVIDERS,
      {
        provide: LanguageService,
        useValue: { activeLanguage: signal('en') },
      },
      provideTransloco({
        config: { availableLangs: ['en', 'it'], defaultLang: 'en', prodMode: true },
        loader: TranslationLoader,
      }),
    ],
  });
  const fixture = TestBed.createComponent(GameModeContentEditor);
  fixture.componentRef.setInput('draft', createGameModeContentDraft(saved));
  fixture.componentRef.setInput('saved', saved);
  fixture.componentRef.setInput('modeId', saved.length ? 'first' : null);
  await fixture.whenStable();
  const element = fixture.nativeElement as HTMLElement;
  const tabs = Array.from(element.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
  const panels = Array.from(element.querySelectorAll<HTMLElement>('[role="tabpanel"]'));
  const open = async (index: number) => {
    tabs[index].click();
    await fixture.whenStable();
  };
  return { fixture, tabs, panels, open };
}

describe('Game mode content language selector', () => {
  it('initializes to the UI language on create, and to an existing language when needed', async () => {
    const { fixture, tabs, panels } = await setup();
    expect(tabs[1].getAttribute('aria-selected')).toBe('true');
    expect(panels[0].hidden).toBe(true);
    expect(panels[1].hidden).toBe(false);
    fixture.componentRef.setInput('saved', [italian]);
    fixture.componentRef.setInput('modeId', 'existing');
    await fixture.whenStable();
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
  });

  it('retains the active choice on image refresh and keeps locale fields and previews mounted', async () => {
    const { fixture, tabs, panels, open } = await setup([italian, english]);
    const input = panels[0].querySelector<HTMLInputElement>('input[type=text]')!;
    const photos = TestBed.inject(GameModeContentImages);
    await open(0);
    input.value = 'Nuovo nome';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    photos.byLanguage[GameModeLanguage.Italian].preview.set('blob:local-preview');
    await open(1);
    expect(panels[0].hidden).toBe(true);
    expect(photos.byLanguage[GameModeLanguage.Italian].preview()).toBe('blob:local-preview');
    await open(0);
    fixture.componentRef.setInput('saved', [
      { ...italian, image: 'https://storage.example.test/classica.png?signature=second' },
      english,
    ]);
    await fixture.whenStable();
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    expect(panels[0].querySelector('input[type=text]')).toBe(input);
    expect(input.value).toBe('Nuovo nome');
  });

  it('reveals and focuses a hidden invalid language on every submit attempt', async () => {
    const { fixture, tabs, panels } = await setup([italian, english]);
    const invalid = createGameModeContentDraft([italian, english]);
    invalid[GameModeLanguage.Italian] = { ...invalid[GameModeLanguage.Italian], name: '' };
    fixture.componentRef.setInput('draft', invalid);
    fixture.componentRef.setInput('submitted', true);
    fixture.componentRef.setInput('submitAttempt', 1);
    await fixture.whenStable();
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    expect(tabs[0].textContent).toContain('Contains errors');
    expect(panels[0].querySelector('input[aria-invalid=true]')).toBe(document.activeElement);
    tabs[1].click();
    await fixture.whenStable();
    expect(tabs[1].getAttribute('aria-selected')).toBe('true');
    fixture.componentRef.setInput('submitAttempt', 2);
    await fixture.whenStable();
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    expect(panels[0].querySelector('input[aria-invalid=true]')).toBe(document.activeElement);
  });
});
