import { inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import type { CatalogPosterTargetQuery } from '../../queries/catalog-poster-target.query';
import type { SelectCatalogPosterCommand } from '../../commands/select-catalog-poster.command';
import { CatalogPostersLoadActions } from '../actions/catalog-posters-load.actions';
import { CatalogPostersSelectActions } from '../actions/catalog-posters-select.actions';

@Injectable({ providedIn: 'root' })
export class CatalogPostersStoreActionsFacade {
  private readonly store = inject(Store);

  load(target: CatalogPosterTargetQuery): void {
    this.store.dispatch(CatalogPostersLoadActions.requested({ target }));
  }

  select(command: SelectCatalogPosterCommand): void {
    this.store.dispatch(CatalogPostersSelectActions.requested({ command }));
  }

  reset(): void {
    this.store.dispatch(CatalogPostersLoadActions.reset());
    this.store.dispatch(CatalogPostersSelectActions.reset());
  }
}
