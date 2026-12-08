import { createRequestActions } from '@shared/state/ngrx/create-request-actions';
import type { RequestError } from '@shared/state/request/request-error';
import type { GameMode } from '../../../domain/models/game-modes.model';
import type { CreateGameModeCommand } from '../../commands/create-game-mode.command';
import { GAME_MODES_STATE_DEFINITION } from '../game-modes-state-definition';
import { GameModesOperation } from '../game-modes-request-operation';

export const CreateGameModeActions = createRequestActions<
  { readonly command: CreateGameModeCommand },
  { readonly result: GameMode },
  { readonly error: RequestError }
>(GAME_MODES_STATE_DEFINITION.source, GameModesOperation.Create);
