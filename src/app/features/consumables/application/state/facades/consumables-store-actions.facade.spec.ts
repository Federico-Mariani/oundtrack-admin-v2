import { TestBed } from '@angular/core/testing';
import { Store, type Action } from '@ngrx/store';
import { IconActions } from '../actions/icon.actions';
import { ConsumablesStoreActionsFacade } from './consumables-store-actions.facade';

describe('Consumable artwork after creation', () => {
  it('starts the icon request without clearing the saved creation receipt', () => {
    const dispatch = vi.fn<(action: Action) => void>();
    TestBed.configureTestingModule({ providers: [{ provide: Store, useValue: { dispatch } }] });
    const command = { id: 'existing-id', fileKey: 'file', confirmationId: 'intent' };
    TestBed.inject(ConsumablesStoreActionsFacade).attachCreatedIcon(command);
    expect(dispatch).toHaveBeenCalledExactlyOnceWith(IconActions.requested({ command }));
  });
});
