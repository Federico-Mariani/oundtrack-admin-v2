import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  catchError,
  concatMap,
  defer,
  filter,
  forkJoin,
  map,
  of,
  take,
  throwError,
  timeout,
  type Observable,
} from 'rxjs';
import { DirectFileUpload } from '@app/core/uploads/direct-file-upload';
import { UploadFiles } from '@app/core/uploads/upload-files';
import { environment } from '@environments/environment';
import { RequestErrorCode } from '@shared/state/request/request-error';
import { matchesImagePolicy } from '@shared/types/uploads/image-file-policy';
import type { GameModeInfoCommand } from '../../application/commands/game-mode-info.command';
import { GAME_MODE_IMAGE_POLICY } from '../../domain/policies/game-mode-image.policy';
import { decodeGameModeImageUpload } from '../mappers/game-mode-image-upload.mapper';

type GameModeInfoWire = Omit<GameModeInfoCommand, 'imageFileKey' | 'clearImage'> & {
  readonly image?: string | null;
};

@Injectable()
export class GameModeInfoUpload {
  private readonly http = inject(HttpClient);
  private readonly direct = inject(DirectFileUpload);
  private readonly files = inject(UploadFiles);

  prepare(
    entries: ReadonlyArray<GameModeInfoCommand>,
  ): Observable<ReadonlyArray<GameModeInfoWire>> {
    return entries.length ? forkJoin(entries.map((entry) => this.prepareEntry(entry))) : of([]);
  }

  private prepareEntry({
    imageFileKey,
    clearImage,
    ...entry
  }: GameModeInfoCommand): Observable<GameModeInfoWire> {
    if (!imageFileKey) return of(clearImage ? { ...entry, image: null } : entry);
    return defer(() => {
      const file = this.files.get(imageFileKey);
      if (!file || !matchesImagePolicy(file, GAME_MODE_IMAGE_POLICY))
        throw new Error('Invalid image');
      return this.http
        .post<unknown>(
          environment.apiUrl + '/admin/game-modes/image-upload-url',
          { contentType: file.type },
          { timeout: 10_000 },
        )
        .pipe(
          map(decodeGameModeImageUpload),
          concatMap(({ url, headers, key }) =>
            this.direct.put(url, headers, file).pipe(
              filter((progress) => progress === 100),
              take(1),
              timeout(60_000),
              map(() => ({ ...entry, image: key })),
            ),
          ),
        );
    }).pipe(catchError(() => throwError(() => ({ code: RequestErrorCode.Validation }))));
  }
}
