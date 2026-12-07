import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import type { PublishGameplayRulesCommand } from '../../commands/publish-gameplay-rules.command';
import {
  PublishGameplayRulesActions,
  ReadGameplayRulesActions,
} from '../actions/gameplay-rules.actions';
import { GameplayRulesStoreRequestsFacade } from './gameplay-rules-store-requests.facade';

@Injectable()
export class GameplayRulesStoreActionsFacade {
  private readonly store = inject(Store);
  private readonly requests = inject(GameplayRulesStoreRequestsFacade);

  read(): void {
    if (!this.isBusy()) this.store.dispatch(ReadGameplayRulesActions.requested());
  }

  publish(command: PublishGameplayRulesCommand): void {
    if (!this.isBusy()) this.store.dispatch(PublishGameplayRulesActions.requested({ command }));
  }

  private isBusy(): boolean {
    return this.requests.read.isLoading() || this.requests.publish.isLoading();
  }
}
