import type { RequestError } from '@shared/state/request/request-error';
import type { RequestState } from '@shared/state/request/request-state';
import { idleRequest } from '@shared/state/request/request-state.transitions';
import type { GameMode } from '../../domain/models/game-modes.model';

export interface GameModesState {
  readonly snapshot: ReadonlyArray<GameMode> | null;
  readonly readRequest: RequestState<RequestError>;
  readonly created: GameMode | null;
  readonly createRequest: RequestState<RequestError>;
  readonly saveRequest: RequestState<RequestError>;
}

export const initialGameModesState: GameModesState = {
  snapshot: null,
  readRequest: idleRequest(),
  created: null,
  createRequest: idleRequest(),
  saveRequest: idleRequest(),
};
