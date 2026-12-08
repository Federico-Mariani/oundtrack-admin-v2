import { GameModeLanguage } from '../../domain/models/game-mode-info.model';
import { assessCreateMode } from './create-game-mode.form';
import { assessGameModeContent, createGameModeContentDraft } from './game-mode-content.form';
import { createGameModeDraft } from './game-mode-draft.form';
import { rebaseGameModeContent } from './rebase-game-mode-content.form';

const italian = GameModeLanguage.Italian;
const en = GameModeLanguage.English;
const files = { [italian]: null, [en]: null };
const draft = createGameModeDraft({
  totalRounds: 4,
  totalHintsForRound: 2,
  totalSecondsForRespond: 45,
  maxPoints: 150,
  percentageOfSimilarity: null,
});
const initial = [
  {
    language: italian,
    name: 'Classica',
    description: null,
    image: 'https://media.example.test/classica.png?old',
  },
];

describe('Localized game mode content', () => {
  it('creates both supplied languages with independent image choices and null similarity', () => {
    const content = createGameModeContentDraft();
    expect(assessCreateMode(draft, content, files)).toBeNull();
    content[italian] = { name: '  Rapida  ', description: ' ', clearImage: false };
    content[en] = { name: 'Quick', description: ' Short sessions. ', clearImage: false };
    expect(assessCreateMode(draft, content, { ...files, [en]: 'file-key' })).toMatchObject({
      percentageOfSimilarity: null,
      info: [
        { language: italian, name: 'Rapida', description: null },
        { language: en, name: 'Quick', description: 'Short sessions.', imageFileKey: 'file-key' },
      ],
    });
  });

  it('does not send untouched content and treats clear as an explicit action', () => {
    const content = createGameModeContentDraft(initial);
    expect(assessGameModeContent(content, files, initial).commands).toEqual([]);
    content[italian] = { ...content[italian], clearImage: true };
    expect(assessGameModeContent(content, files, initial).commands).toEqual([
      { language: italian, name: 'Classica', description: null, clearImage: true },
    ]);
  });

  it('requires a title for a translated description, selected attachment or existing locale', () => {
    const content = createGameModeContentDraft(initial);
    content[italian] = { ...content[italian], name: '' };
    content[en] = { ...content[en], description: 'Description only' };
    expect(assessGameModeContent(content, files, initial).issues).toEqual({
      [italian]: ['required'],
      [en]: ['required'],
    });
  });

  it('rebases text changes without treating a refreshed image signature as a replacement', () => {
    const content = createGameModeContentDraft(initial);
    content[italian] = { ...content[italian], name: 'Nome locale', clearImage: true };
    const merged = rebaseGameModeContent(
      initial,
      content,
      [
        {
          ...initial[0],
          name: 'Nome remoto',
          description: 'Descrizione remota',
          image: 'https://media.example.test/classica.png?new',
        },
      ],
      files,
    );
    expect(merged.draft[italian]).toEqual({
      name: 'Nome locale',
      description: 'Descrizione remota',
      clearImage: true,
    });
    expect(merged.overlap).toEqual([italian + '|name']);
  });
});
