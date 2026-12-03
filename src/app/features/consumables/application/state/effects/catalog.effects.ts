import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { switchMap, takeUntil } from 'rxjs';
import { resolveRequest } from '@shared/state/request-rxjs';
import { CONSUMABLES_REPOSITORY } from '../../tokens/consumables-repository.token';
import { CatalogActions } from '../actions/catalog.actions';
import { DefinitionsActions } from '../actions/definitions.actions';
import { DetailActions } from '../actions/detail.actions';
export const loadCatalog = createEffect(
  (actions$ = inject(Actions), repository = inject(CONSUMABLES_REPOSITORY)) =>
    actions$.pipe(
      ofType(CatalogActions.requested),
      switchMap(() =>
        resolveRequest(
          repository.list(),
          (items) => CatalogActions.succeeded({ items }),
          (error) => CatalogActions.failed({ error }),
        ).pipe(takeUntil(actions$.pipe(ofType(CatalogActions.reset)))),
      ),
    ),
  { functional: true },
);
export const loadDefinitions = createEffect(
  (actions$ = inject(Actions), repository = inject(CONSUMABLES_REPOSITORY)) =>
    actions$.pipe(
      ofType(DefinitionsActions.requested),
      switchMap(() =>
        resolveRequest(
          repository.definitions(),
          (definitions) => DefinitionsActions.succeeded({ definitions }),
          (error) => DefinitionsActions.failed({ error }),
        ).pipe(takeUntil(actions$.pipe(ofType(DefinitionsActions.reset)))),
      ),
    ),
  { functional: true },
);
export const loadDetail = createEffect(
  (actions$ = inject(Actions), repository = inject(CONSUMABLES_REPOSITORY)) =>
    actions$.pipe(
      ofType(DetailActions.requested),
      switchMap(({ id }) =>
        resolveRequest(
          repository.detail(id),
          (item) => DetailActions.succeeded({ item }),
          (error) => DetailActions.failed({ error }),
        ).pipe(takeUntil(actions$.pipe(ofType(DetailActions.reset)))),
      ),
    ),
  { functional: true },
);
