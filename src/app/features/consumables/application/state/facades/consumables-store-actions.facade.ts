import { inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { CatalogActions } from '../actions/catalog.actions';
import { DefinitionsActions } from '../actions/definitions.actions';
import { DetailActions } from '../actions/detail.actions';
import { ChangeActions } from '../actions/change.actions';
import { IconActions } from '../actions/icon.actions';
import type { CatalogChangeCommand } from '../../commands/catalog-change.command';
import type { UploadIconCommand } from '../../commands/upload-icon.command';
@Injectable({ providedIn: 'root' })
export class ConsumablesStoreActionsFacade {
  private readonly store = inject(Store);
  loadCatalog(): void {
    this.store.dispatch(CatalogActions.requested());
  }
  loadDefinitions(): void {
    this.store.dispatch(DefinitionsActions.requested());
  }
  loadDetail(id: string): void {
    this.store.dispatch(DetailActions.requested({ id }));
  }
  applyChange(command: CatalogChangeCommand): void {
    this.store.dispatch(IconActions.reset());
    this.store.dispatch(ChangeActions.requested({ command }));
  }
  uploadIcon(command: UploadIconCommand): void {
    this.store.dispatch(ChangeActions.reset());
    this.store.dispatch(IconActions.requested({ command }));
  }
  attachCreatedIcon(command: UploadIconCommand): void {
    // The creation receipt is needed if the operator has to retry this attachment.
    this.store.dispatch(IconActions.requested({ command }));
  }
  resetDialog(): void {
    this.store.dispatch(DetailActions.reset());
    this.store.dispatch(ChangeActions.reset());
    this.store.dispatch(IconActions.reset());
  }
  resetCatalog(): void {
    this.store.dispatch(CatalogActions.reset());
    this.store.dispatch(DefinitionsActions.reset());
  }
}
