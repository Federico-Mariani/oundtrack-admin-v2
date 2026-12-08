import { Actions } from '@ngrx/effects';
import { of, throwError } from 'rxjs';
import { RequestErrorCode } from '@shared/state/request/request-error';
import { gameplayRulesFixture } from '../../../testing/gameplay-rules.fixture';
import type { GameplayRulesRepositoryPort } from '../../ports/gameplay-rules-repository.port';
import {
  ReadGameplayRulesActions,
  PublishGameplayRulesActions,
} from '../actions/gameplay-rules.actions';
import { readGameplayRules, publishGameplayRules } from './gameplay-rules.effects';

describe('GameplayRules request effects', () => {
  const error = { code: RequestErrorCode.Network };
  const failed = () => throwError(() => error);
  const repository: GameplayRulesRepositoryPort = { read: failed, publish: failed };

  it.each([
    {
      trigger: ReadGameplayRulesActions.requested(),
      effect: readGameplayRules,
      expected: ReadGameplayRulesActions.failed({ error }),
    },
    {
      trigger: PublishGameplayRulesActions.requested({
        command: { ...gameplayRulesFixture(), expectedRevision: 3 },
      }),
      effect: publishGameplayRules,
      expected: PublishGameplayRulesActions.failed({ error }),
    },
  ])('emits the matching failure for $trigger.type', ({ trigger, effect, expected }) => {
    const next = vi.fn();
    effect(new Actions(of(trigger)), repository).subscribe(next);
    expect(next).toHaveBeenCalledExactlyOnceWith(expected);
  });
});
