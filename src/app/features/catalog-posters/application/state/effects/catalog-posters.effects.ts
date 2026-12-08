import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { exhaustMap, switchMap, takeUntil } from 'rxjs';
import { resolveRequest } from '@shared/state/request-rxjs';
import { CATALOG_POSTER_REPOSITORY } from '../../tokens/catalog-poster-repository.token';
import { CatalogPostersLoadActions } from '../actions/catalog-posters-load.actions';
import { CatalogPostersSelectActions } from '../actions/catalog-posters-select.actions';

export const loadCatalogPosters$ = createEffect(
  (actions$ = inject(Actions), repository = inject(CATALOG_POSTER_REPOSITORY)) =>
    actions$.pipe(
      ofType(CatalogPostersLoadActions.requested),
      switchMap(({ target }) =>
        resolveRequest(
          repository.getOptions(target),
          (options) => CatalogPostersLoadActions.succeeded({ options }),
          (error) => CatalogPostersLoadActions.failed({ error }),
        ).pipe(takeUntil(actions$.pipe(ofType(CatalogPostersLoadActions.reset)))),
      ),
    ),
  { functional: true },
);

export const selectCatalogPoster$ = createEffect(
  (actions$ = inject(Actions), repository = inject(CATALOG_POSTER_REPOSITORY)) =>
    actions$.pipe(
      ofType(CatalogPostersSelectActions.requested),
      exhaustMap(({ command }) =>
        resolveRequest(
          repository.selectPoster(command),
          () => CatalogPostersSelectActions.succeeded(),
          (error) => CatalogPostersSelectActions.failed({ error }),
        ).pipe(takeUntil(actions$.pipe(ofType(CatalogPostersSelectActions.reset)))),
      ),
    ),
  { functional: true },
);
