import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { exhaustMap } from 'rxjs';
import { resolveRequest } from '@shared/state/request-rxjs';
import { GAMEPLAY_RULES_REPOSITORY } from '../../tokens/gameplay-rules-repository.token';
import {
  PublishGameplayRulesActions,
  ReadGameplayRulesActions,
} from '../actions/gameplay-rules.actions';

export const readGameplayRules = createEffect(
  (actions = inject(Actions), repository = inject(GAMEPLAY_RULES_REPOSITORY)) =>
    actions.pipe(
      ofType(ReadGameplayRulesActions.requested),
      exhaustMap(() =>
        resolveRequest(
          repository.read(),
          (result) => ReadGameplayRulesActions.succeeded({ result }),
          (error) => ReadGameplayRulesActions.failed({ error }),
        ),
      ),
    ),
  { functional: true },
);

export const publishGameplayRules = createEffect(
  (actions = inject(Actions), repository = inject(GAMEPLAY_RULES_REPOSITORY)) =>
    actions.pipe(
      ofType(PublishGameplayRulesActions.requested),
      exhaustMap(({ command }) =>
        resolveRequest(
          repository.publish(command),
          (result) => PublishGameplayRulesActions.succeeded({ result }),
          (error) => PublishGameplayRulesActions.failed({ error }),
        ),
      ),
    ),
  { functional: true },
);
