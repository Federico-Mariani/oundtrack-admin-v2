import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { exhaustMap, switchMap, takeUntil } from 'rxjs';
import { resolveRequest } from '@shared/state/request-rxjs';
import { OVERVIEW_REPOSITORY } from '../../tokens/overview-repository.token';
import { AnalyticsActions } from '../actions/analytics.actions';
import { InfrastructureActions } from '../actions/infrastructure.actions';
import { HealthActions } from '../actions/health.actions';

export const analyticsEffect = createEffect(
  (actions$ = inject(Actions), repository = inject(OVERVIEW_REPOSITORY)) =>
    actions$.pipe(
      ofType(AnalyticsActions.requested),
      switchMap(({ days }) =>
        resolveRequest(
          repository.analytics(days),
          (result) => AnalyticsActions.succeeded({ result }),
          (error) => AnalyticsActions.failed({ error }),
        ).pipe(takeUntil(actions$.pipe(ofType(AnalyticsActions.reset)))),
      ),
    ),
  { functional: true },
);

export const healthEffect = createEffect(
  (actions$ = inject(Actions), repository = inject(OVERVIEW_REPOSITORY)) =>
    actions$.pipe(
      ofType(HealthActions.requested),
      exhaustMap(() =>
        resolveRequest(
          repository.health(),
          (result) => HealthActions.succeeded({ result }),
          (error) => HealthActions.failed({ error }),
        ).pipe(takeUntil(actions$.pipe(ofType(HealthActions.reset)))),
      ),
    ),
  { functional: true },
);

export const infrastructureEffect = createEffect(
  (actions$ = inject(Actions), repository = inject(OVERVIEW_REPOSITORY)) =>
    actions$.pipe(
      ofType(InfrastructureActions.requested),
      exhaustMap(() =>
        resolveRequest(
          repository.infrastructure(),
          (result) => InfrastructureActions.succeeded({ result }),
          (error) => InfrastructureActions.failed({ error }),
        ).pipe(takeUntil(actions$.pipe(ofType(InfrastructureActions.reset)))),
      ),
    ),
  { functional: true },
);
