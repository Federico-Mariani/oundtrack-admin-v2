import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { concat, concatMap, defer, map, of, throwError, type Observable } from 'rxjs';
import type { ApiResponse } from '@app/core/http/api-response';
import { mapHttpFailure } from '@app/core/http/map-http-failure';
import { DirectFileUpload } from '@app/core/uploads/direct-file-upload';
import { UploadFiles } from '@app/core/uploads/upload-files';
import { RequestErrorCode } from '@shared/state/request/request-error';
import { matchesImagePolicy } from '@shared/types/uploads/image-file-policy';
import type { UploadIconCommand } from '../../application/commands/upload-icon.command';
import type { ConsumableIconsPort } from '../../application/ports/consumable-icons.port';
import {
  IconUploadPhase,
  type IconUploadProgress,
} from '../../application/workflows/icon-upload.phase';
import type { Consumable } from '../../domain/models/consumable.model';
import { CONSUMABLE_ICON_POLICY } from '../../domain/policies/consumable-icon-policy';
import type { CatalogItemDto } from '../api/catalog-item.dto';
import type { IconUploadDto } from '../api/icon-upload.dto';
import { CONSUMABLES_ENDPOINT } from '../endpoints/consumables-endpoint';
import { toConsumable } from '../mappers/catalog-item.mapper';
@Injectable()
export class HttpConsumableIconsRepository implements ConsumableIconsPort {
  private readonly http = inject(HttpClient);
  private readonly direct = inject(DirectFileUpload);
  private readonly files = inject(UploadFiles);
  upload({
    id,
    fileKey,
    confirmationId,
  }: UploadIconCommand): Observable<IconUploadProgress | Consumable> {
    const base = CONSUMABLES_ENDPOINT + '/' + encodeURIComponent(id) + '/icon/uploads';
    const confirm = (uploadId: string): Observable<IconUploadProgress | Consumable> =>
      concat(
        of({ phase: IconUploadPhase.Confirming, percent: 100, confirmationId: uploadId }),
        this.http
          .post<ApiResponse<CatalogItemDto>>(
            base + '/' + encodeURIComponent(uploadId) + '/confirm',
            {},
          )
          .pipe(
            map((r) => toConsumable(r.data)),
            mapHttpFailure(),
          ),
      );
    if (confirmationId) return confirm(confirmationId);
    return defer(() => {
      const file = this.files.get(fileKey);
      if (!file || !matchesImagePolicy(file, CONSUMABLE_ICON_POLICY))
        return throwError(() => ({ code: RequestErrorCode.Validation }));
      return this.http
        .post<ApiResponse<IconUploadDto>>(base, { contentType: file.type, size: file.size })
        .pipe(
          mapHttpFailure(),
          concatMap(({ data }) => {
            if (data.method !== 'PUT')
              return throwError(() => ({ code: RequestErrorCode.Validation }));
            return this.direct.put(data.url, data.headers, file).pipe(
              mapHttpFailure(),
              concatMap((percent) =>
                percent === 100
                  ? confirm(data.uploadId)
                  : of({ phase: IconUploadPhase.Uploading, percent, confirmationId: null }),
              ),
            );
          }),
        );
    });
  }
}
