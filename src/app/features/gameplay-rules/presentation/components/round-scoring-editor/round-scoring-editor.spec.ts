import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';
import { provideTransloco } from '@jsverse/transloco';
import { of } from 'rxjs';
import { gameplayRulesFixture } from '../../../testing/gameplay-rules.fixture';
import { createGameplayRulesDraft } from '../../forms/gameplay-rules-draft.form';
import editor from '../../i18n/en/editor.json';
import { RoundScoringEditor } from './round-scoring-editor';

class TranslationLoader {
  getTranslation() {
    return of({ gameplayRules: { editor } });
  }
}

@Component({
  selector: 'app-round-scoring-editor-fixture',
  imports: [RoundScoringEditor],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-round-scoring-editor [fields]="fields" [messages]="messages" />`,
})
class RoundScoringEditorFixture {
  readonly draft = signal(createGameplayRulesDraft(gameplayRulesFixture()));
  readonly fields = form(this.draft);
  readonly messages = (): ReadonlyArray<string> => [];
}

describe('Round scoring editor tier identities', () => {
  it('can discard and recreate form fields while the editor remains mounted', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideTransloco({
          config: { defaultLang: 'en', prodMode: true },
          loader: TranslationLoader,
        }),
      ],
    });
    const fixture = TestBed.createComponent(RoundScoringEditorFixture);
    const host = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
    const [first, second] = host.querySelectorAll('input[type="number"]');
    expect(first).toBeDefined();
    expect(second).toBeDefined();
    fixture.componentInstance.draft.update((draft) => ({ ...draft, tiers: draft.tiers.slice(1) }));
    await fixture.whenStable();
    expect(host.querySelectorAll('input[type="number"]').length).toBe(2);

    fixture.componentInstance.fields().reset(createGameplayRulesDraft(gameplayRulesFixture()));
    await fixture.whenStable();
    const [restored] = host.querySelectorAll<HTMLInputElement>('input[type="number"]');
    expect(restored.value).toBe('5');
    expect(host.querySelectorAll('input[type="number"]').length).toBe(4);
  });
});
