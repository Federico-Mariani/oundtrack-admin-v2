import type { CreateGameModeCommand } from '../commands/create-game-mode.command';
import type { Observable } from 'rxjs';
import type { SaveGameModeCommand } from '../commands/save-game-mode.command';
import type { GameMode } from '../../domain/models/game-modes.model';

export interface GameModesRepositoryPort {
  read(): Observable<ReadonlyArray<GameMode>>;
  create(command: CreateGameModeCommand): Observable<GameMode>;
  save(command: SaveGameModeCommand): Observable<GameMode>;
}
