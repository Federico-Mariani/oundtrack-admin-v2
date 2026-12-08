import type { CreateGameModeCommand } from '../../commands/create-game-mode.command';
import { CreateGameModeActions } from '../actions/game-modes-create.actions';
import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import type { SaveGameModeCommand } from '../../commands/save-game-mode.command';
import { SaveGameModeActions, ReadGameModesActions } from '../actions/game-modes.actions';
import { GameModesStoreRequestsFacade } from './game-modes-store-requests.facade';

@Injectable()
export class GameModesStoreActionsFacade {
  private readonly store = inject(Store);
  private readonly requests = inject(GameModesStoreRequestsFacade);

  read(): void {
    if (!this.isBusy()) this.store.dispatch(ReadGameModesActions.requested());
  }

  save(command: SaveGameModeCommand): void {
    if (!this.isBusy()) this.store.dispatch(SaveGameModeActions.requested({ command }));
  }

  clearSaveError(): void {
    if (!this.isBusy()) this.store.dispatch(SaveGameModeActions.reset());
  }

  create(command: CreateGameModeCommand): void {
    if (!this.isBusy()) this.store.dispatch(CreateGameModeActions.requested({ command }));
  }

  clearCreate(): void {
    if (!this.isBusy()) this.store.dispatch(CreateGameModeActions.reset());
  }

  private isBusy(): boolean {
    return (
      this.requests.read.isLoading() ||
      this.requests.save.isLoading() ||
      this.requests.create.isLoading()
    );
  }
}
