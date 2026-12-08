import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { exhaustMap } from 'rxjs';
import { resolveRequest } from '@shared/state/request-rxjs';
import { MAINTENANCE_REPOSITORY } from '../../tokens/maintenance-repository.token';
import { ReadMaintenanceActions } from '../actions/maintenance-read.actions';

export const readMaintenance = createEffect(
  (actions = inject(Actions), repository = inject(MAINTENANCE_REPOSITORY)) =>
    actions.pipe(
      ofType(ReadMaintenanceActions.requested),
      exhaustMap(() =>
        resolveRequest(
          repository.read(),
          (result) => ReadMaintenanceActions.succeeded({ result }),
          (error) => ReadMaintenanceActions.failed({ error }),
        ),
      ),
    ),
  { functional: true },
);
