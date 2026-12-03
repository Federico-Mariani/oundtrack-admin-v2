import { Injectable } from '@angular/core';
import { StoreFacade } from '@shared/state/store-facade';
import { UsersStoreActionsFacade } from './users-store-actions.facade';
import { UsersStoreDataFacade } from './users-store-data.facade';
import { UsersStoreRequestsFacade } from './users-store-requests.facade';
@Injectable({ providedIn: 'root' })
export class UsersFacade extends StoreFacade<
  UsersStoreDataFacade,
  UsersStoreRequestsFacade,
  UsersStoreActionsFacade
> {
  constructor() {
    super({
      data: UsersStoreDataFacade,
      requests: UsersStoreRequestsFacade,
      actions: UsersStoreActionsFacade,
    });
  }
}
