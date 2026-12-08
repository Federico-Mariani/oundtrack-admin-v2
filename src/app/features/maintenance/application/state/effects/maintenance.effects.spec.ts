import { Actions } from '@ngrx/effects';
import type { Action } from '@ngrx/store';
import { of, Subject, throwError } from 'rxjs';
import { RequestErrorCode } from '@shared/state/request/request-error';
import {
  MaintenancePhase,
  type MaintenanceSnapshot,
} from '../../../domain/models/maintenance.model';
import type { MaintenanceRepositoryPort } from '../../ports/maintenance-repository.port';
import {
  ReadMaintenanceActions,
  PollMaintenanceActions,
  UpdateMaintenanceActions,
} from '../actions/maintenance.actions';
import { readMaintenance, pollMaintenance, updateMaintenance } from './maintenance.effects';

describe('Maintenance request effects', () => {
  const error = { code: RequestErrorCode.Network };
  const failed = () => throwError(() => error);
  const repository: MaintenanceRepositoryPort = { read: failed, update: failed };

  it.each([
    {
      trigger: ReadMaintenanceActions.requested(),
      effect: readMaintenance,
      expected: ReadMaintenanceActions.failed({ error }),
    },
    {
      trigger: PollMaintenanceActions.requested(),
      effect: pollMaintenance,
      expected: PollMaintenanceActions.failed({ error }),
    },
    {
      trigger: UpdateMaintenanceActions.requested({
        command: { active: true, expectedRevision: 0 },
      }),
      effect: updateMaintenance,
      expected: UpdateMaintenanceActions.failed({ error }),
    },
  ])('emits the matching failure for $trigger.type', ({ trigger, effect, expected }) => {
    const next = vi.fn();
    effect(new Actions(of(trigger)), repository).subscribe(next);
    expect(next).toHaveBeenCalledExactlyOnceWith(expected);
  });

  it('cancels a background read before an explicit write and ignores the late reply', () => {
    const responses = new Subject<MaintenanceSnapshot>();
    const actions = new Subject<Action>();
    const repository: MaintenanceRepositoryPort = {
      read: () => responses.asObservable(),
      update: vi.fn(),
    };
    const accepted = vi.fn();
    const subscription = pollMaintenance(new Actions(actions), repository).subscribe(accepted);
    actions.next(PollMaintenanceActions.requested());
    actions.next(
      UpdateMaintenanceActions.requested({ command: { active: true, expectedRevision: 0 } }),
    );
    responses.next({
      phase: MaintenancePhase.Open,
      revision: 0,
      updatedAt: null,
      activeGames: 0,
      activeMatches: 0,
    });
    expect(accepted).not.toHaveBeenCalled();
    subscription.unsubscribe();
  });
});
