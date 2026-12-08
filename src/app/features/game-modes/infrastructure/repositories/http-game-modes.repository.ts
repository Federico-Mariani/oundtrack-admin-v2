import type { CreateGameModeCommand } from '../../application/commands/create-game-mode.command';
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, type Observable } from 'rxjs';
import { environment } from '@environments/environment';
import { mapHttpFailure } from '@app/core/http/map-http-failure';
import type { SaveGameModeCommand } from '../../application/commands/save-game-mode.command';
import type { GameModesRepositoryPort } from '../../application/ports/game-modes-repository.port';
import type { GameMode } from '../../domain/models/game-modes.model';
import {
  decodeCreatedGameMode,
  decodeGameModes,
  decodeSavedGameMode,
} from '../mappers/game-modes-response.mapper';

@Injectable()
export class HttpGameModesRepository implements GameModesRepositoryPort {
  private readonly http = inject(HttpClient);
  private readonly url = environment.apiUrl + '/admin/game-modes';
  private readonly options = { timeout: 10_000 };

  read(): Observable<ReadonlyArray<GameMode>> {
    return this.http
      .get<unknown>(this.url, this.options)
      .pipe(map(decodeGameModes), mapHttpFailure());
  }

  create(command: CreateGameModeCommand): Observable<GameMode> {
    return this.http
      .post<unknown>(this.url, command, this.options)
      .pipe(map(decodeCreatedGameMode), mapHttpFailure());
  }

  save({ id, expectedRevision, settings }: SaveGameModeCommand): Observable<GameMode> {
    return this.http
      .put<unknown>(
        this.url + '/' + encodeURIComponent(id),
        { expectedRevision, ...settings },
        this.options,
      )
      .pipe(
        map((response) => decodeSavedGameMode(response, id, expectedRevision)),
        mapHttpFailure(),
      );
  }
}
