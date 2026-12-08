import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { exhaustMap } from 'rxjs';
import { resolveRequest } from '@shared/state/request-rxjs';
import { MAINTENANCE_REPOSITORY } from '../../tokens/maintenance-repository.token';
import { UpdateMaintenanceActions } from '../actions/maintenance-update.actions';

export const updateMaintenance = createEffect(
  (actions = inject(Actions), repository = inject(MAINTENANCE_REPOSITORY)) =>
    actions.pipe(
      ofType(UpdateMaintenanceActions.requested),
      exhaustMap(({ command }) =>
        resolveRequest(
          repository.update(command),
          (result) => UpdateMaintenanceActions.succeeded({ result }),
          (error) => UpdateMaintenanceActions.failed({ error }),
        ),
      ),
    ),
  { functional: true },
);
