import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { exhaustMap, takeUntil } from 'rxjs';
import { resolveRequest } from '@shared/state/request-rxjs';
import { MAINTENANCE_REPOSITORY } from '../../tokens/maintenance-repository.token';
import { ReadMaintenanceActions } from '../actions/maintenance-read.actions';
import { PollMaintenanceActions } from '../actions/maintenance-poll.actions';
import { UpdateMaintenanceActions } from '../actions/maintenance-update.actions';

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
