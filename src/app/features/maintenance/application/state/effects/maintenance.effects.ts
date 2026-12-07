import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { exhaustMap, takeUntil } from 'rxjs';
import { resolveRequest } from '@shared/state/request-rxjs';
import { MAINTENANCE_REPOSITORY } from '../../tokens/maintenance-repository.token';
import {
  UpdateMaintenanceActions,
  ReadMaintenanceActions,
  PollMaintenanceActions,
} from '../actions/maintenance.actions';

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

export const pollMaintenance = createEffect(
  (actions = inject(Actions), repository = inject(MAINTENANCE_REPOSITORY)) =>
    actions.pipe(
      ofType(PollMaintenanceActions.requested),
      exhaustMap(() =>
        resolveRequest(
          repository.read(),
          (result) => PollMaintenanceActions.succeeded({ result }),
          (error) => PollMaintenanceActions.failed({ error }),
        ).pipe(
          takeUntil(
            actions.pipe(
              ofType(ReadMaintenanceActions.requested, UpdateMaintenanceActions.requested),
            ),
          ),
        ),
      ),
    ),
  { functional: true },
);
