import { type ActionCreator, on, type ReducerTypes } from '@ngrx/store';
import {
  failedRequest,
  idleRequest,
  pendingRequest,
  succeededRequest,
} from '@shared/state/request/request-state.transitions';
import { UsersModerationActions as request } from '../actions/users-moderation.actions';
import type { UsersState } from '../users.state';

export const usersModerationReducer: Array<ReducerTypes<UsersState, ReadonlyArray<ActionCreator>>> =
  [
    on(request.requested, (state) => ({ ...state, moderationRequest: pendingRequest() })),
    on(request.succeeded, (state, { result, append }) => ({
      ...state,
      moderation:
        append && state.moderation
          ? {
              ...state.moderation,
              items: [...state.moderation.items, ...result.items],
              nextCursor: result.nextCursor,
            }
          : result,
      moderationRequest: succeededRequest(),
    })),
    on(request.failed, (state, { error }) => ({
      ...state,
      moderationRequest: failedRequest(error),
    })),
    on(request.reset, (state) => ({
      ...state,
      moderation: null,
      moderationRequest: idleRequest(),
    })),
  ];
