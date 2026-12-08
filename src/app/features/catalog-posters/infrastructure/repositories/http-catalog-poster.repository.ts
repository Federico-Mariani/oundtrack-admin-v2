import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, map, throwError, type Observable } from 'rxjs';
import { environment } from '@environments/environment';
import { toApiLocale } from '@app/core/http/api-locale.mapper';
import { toRequestError } from '@app/core/http/http-error.mapper';
import { RequestErrorCode } from '@shared/state/request/request-error';
import type { SelectCatalogPosterCommand } from '../../application/commands/select-catalog-poster.command';
import type { CatalogPosterTargetQuery } from '../../application/queries/catalog-poster-target.query';
import type { CatalogPosterRepositoryPort } from '../../application/ports/catalog-poster-repository.port';
import type { CatalogPosterOptionsModel } from '../../domain/models/catalog-poster-options.model';
import { CatalogPosterOwnerType } from '../../domain/values/catalog-poster-owner-type';
import { toCatalogPosterOptions } from '../mappers/catalog-poster-options.mapper';

const ENDPOINT_SEGMENT = {
  [CatalogPosterOwnerType.Movie]: 'movies',
  [CatalogPosterOwnerType.TvSeries]: 'tv-series',
} satisfies Record<CatalogPosterOwnerType, string>;

@Injectable()
export class HttpCatalogPosterRepository implements CatalogPosterRepositoryPort {
  private readonly http = inject(HttpClient);
  private readonly options = { timeout: 15_000 };

  getOptions(target: CatalogPosterTargetQuery): Observable<CatalogPosterOptionsModel> {
    return this.http
      .get<unknown>(this.endpoint(target), this.options)
      .pipe(
        map(toCatalogPosterOptions),
        catchError((error: unknown) => this.failure(error)),
      );
  }

  selectPoster(command: SelectCatalogPosterCommand): Observable<void> {
    return this.http
      .put<null>(
        this.endpoint(command.target),
        { path: command.path, expectedRevision: command.expectedRevision },
        this.options,
      )
      .pipe(
        map(() => undefined),
        catchError((error: unknown) => this.failure(error)),
      );
  }

  private endpoint(target: CatalogPosterTargetQuery): string {
    return `${environment.apiUrl}/${ENDPOINT_SEGMENT[target.type]}/${encodeURIComponent(target.id)}/posters/${toApiLocale(target.locale)}`;
  }

  private failure(error: unknown): Observable<never> {
    return throwError(() =>
      error instanceof HttpErrorResponse
        ? toRequestError(error)
        : { code: RequestErrorCode.Unknown },
    );
  }
}
