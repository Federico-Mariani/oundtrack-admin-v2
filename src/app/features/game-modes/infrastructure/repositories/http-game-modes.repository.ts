import type { CreateGameModeCommand } from '../../application/commands/create-game-mode.command';
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { concatMap, map, of, type Observable } from 'rxjs';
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

import { GameModeInfoUpload } from '../services/game-mode-info-upload.service';

@Injectable()
export class HttpGameModesRepository implements GameModesRepositoryPort {
  private readonly http = inject(HttpClient);
  private readonly upload = inject(GameModeInfoUpload);
  private readonly url = environment.apiUrl + '/admin/game-modes';
  private readonly options = { timeout: 10_000 };

  read(): Observable<ReadonlyArray<GameMode>> {
    return this.http
      .get<unknown>(this.url, this.options)
      .pipe(map(decodeGameModes), mapHttpFailure());
  }

  create({ info, ...command }: CreateGameModeCommand): Observable<GameMode> {
    return this.upload
      .prepare(info)
      .pipe(
        concatMap((entries) =>
          this.http
            .post<unknown>(this.url, { ...command, info: entries }, this.options)
            .pipe(map(decodeCreatedGameMode), mapHttpFailure()),
        ),
      );
  }

  save({ id, expectedRevision, settings, info }: SaveGameModeCommand): Observable<GameMode> {
    return of(info).pipe(
      concatMap((entries) => (entries ? this.upload.prepare(entries) : of(undefined))),
      concatMap((entries) =>
        this.http
          .put<unknown>(
            this.url + '/' + encodeURIComponent(id),
            {
              expectedRevision,
              ...settings,
              ...(entries ? { info: entries } : {}),
            },
            this.options,
          )
          .pipe(
            map((response) => decodeSavedGameMode(response, id, expectedRevision)),
            mapHttpFailure(),
          ),
      ),
    );
  }
}
