import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, type Observable } from 'rxjs';
import type { ApiResponse } from '@app/core/http/api-response';
import { mapHttpFailure } from '@app/core/http/map-http-failure';
import {
  CatalogChange,
  type CatalogChangeCommand,
} from '../../application/commands/catalog-change.command';
import type { ConsumablesRepositoryPort } from '../../application/ports/consumables-repository.port';
import type { Consumable } from '../../domain/models/consumable.model';
import type { EffectDefinition } from '../../domain/models/effect-definition.model';
import type { CatalogItemDto } from '../api/catalog-item.dto';
import { CONSUMABLES_ENDPOINT } from '../endpoints/consumables-endpoint';
import { catalogPayload, toConsumable } from '../mappers/catalog-item.mapper';
@Injectable()
export class HttpConsumablesRepository implements ConsumablesRepositoryPort {
  private readonly http = inject(HttpClient);
  private readonly base = CONSUMABLES_ENDPOINT;
  list(): Observable<ReadonlyArray<Consumable>> {
    return this.http.get<ApiResponse<ReadonlyArray<CatalogItemDto>>>(this.base).pipe(
      map((r) => r.data.map(toConsumable)),
      mapHttpFailure(),
    );
  }
  definitions(): Observable<ReadonlyArray<EffectDefinition>> {
    return this.http
      .get<ApiResponse<ReadonlyArray<EffectDefinition>>>(this.base + '/effect-types')
      .pipe(
        map((r) => r.data),
        mapHttpFailure(),
      );
  }
  detail(id: string): Observable<Consumable> {
    return this.read(
      this.http.get<ApiResponse<CatalogItemDto>>(this.base + '/' + encodeURIComponent(id)),
    );
  }
  change(command: CatalogChangeCommand): Observable<Consumable | null> {
    switch (command.kind) {
      case CatalogChange.Create:
        return this.read(
          this.http.post<ApiResponse<CatalogItemDto>>(this.base, catalogPayload(command.offer)),
        );
      case CatalogChange.Edit:
        return this.read(
          this.http.patch<ApiResponse<CatalogItemDto>>(
            this.base + '/' + encodeURIComponent(command.id),
            catalogPayload(command.revision),
          ),
        );
      case CatalogChange.Archive:
      case CatalogChange.Detach:
        return this.http
          .delete<unknown>(
            this.base +
              '/' +
              encodeURIComponent(command.id) +
              (command.kind === CatalogChange.Detach ? '/icon' : ''),
            { params: { version: command.version } },
          )
          .pipe(
            map((): null => null),
            mapHttpFailure(),
          );
    }
  }
  private read(request: Observable<ApiResponse<CatalogItemDto>>): Observable<Consumable> {
    return request.pipe(
      map((r) => toConsumable(r.data)),
      mapHttpFailure(),
    );
  }
}
