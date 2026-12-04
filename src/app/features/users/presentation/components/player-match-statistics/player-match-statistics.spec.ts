import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideTransloco } from '@jsverse/transloco';
import { of } from 'rxjs';
import { LanguageService } from '@app/core/i18n/language/language.service';
import type { GameStatistics } from '../../../domain/models/player-game.model';
import support from '../../i18n/en/support.json';
import { PlayerMatchStatistics } from './player-match-statistics';

class TranslationLoader {
  getTranslation() {
    return of({ usersSupport: { support } });
  }
}

async function render(statistics: GameStatistics, ranked: boolean) {
  TestBed.configureTestingModule({
    providers: [
      provideTransloco({
        config: { availableLangs: ['en'], defaultLang: 'en', prodMode: true },
        loader: TranslationLoader,
      }),
      { provide: LanguageService, useValue: { activeLocale: signal('en-US') } },
    ],
  });
  const fixture = TestBed.createComponent(PlayerMatchStatistics);
  fixture.componentRef.setInput('statistics', statistics);
  fixture.componentRef.setInput('ranked', ranked);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe(PlayerMatchStatistics.name, () => {
  it('distinguishes a genuine zero accuracy and uses the outcome counts to size the ring', async () => {
    const host = await render(
      {
        reliable: true,
        totals: {
          games: 5,
          completedGames: 5,
          interruptedGames: 0,
          wins: 3,
          draws: 0,
          losses: 2,
          totalScore: 200,
          accuracy: 0,
        },
      },
      true,
    );
    expect(host.querySelector('h2')?.textContent.trim()).toBe('Ranked');
    const distribution = host.querySelector('[data-slot="outcome-distribution"]');
    expect(distribution?.closest('[aria-hidden="true"]')).not.toBeNull();
    expect(
      distribution?.querySelector('[data-outcome="wins"]')?.getAttribute('stroke-dasharray'),
    ).toBe('60 100');
    expect(distribution?.querySelector('[data-outcome="draws"]')).toBeNull();
    expect(
      distribution?.querySelector('[data-outcome="losses"]')?.getAttribute('stroke-dashoffset'),
    ).toBe('-60');
    expect(host.textContent).toContain('0%');
  });

  it('omits the ring for no results and does not present unavailable accuracy as zero', async () => {
    const host = await render(
      {
        reliable: false,
        totals: {
          games: 1,
          completedGames: 0,
          interruptedGames: 1,
          wins: 0,
          draws: 0,
          losses: 0,
          totalScore: 0,
          accuracy: null,
        },
      },
      false,
    );
    expect(host.querySelector('h2')?.textContent.trim()).toBe('Friend matches');
    expect(host.querySelector('[data-slot="outcome-distribution"]')).toBeNull();
    expect(host.textContent).toContain('Not enough data');
    expect(host.textContent).not.toContain('0%');
  });
});
