import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, type Observable } from 'rxjs';
import { environment } from '@environments/environment';
import { mapHttpFailure } from '@app/core/http/map-http-failure';
import type { PublishGameplayRulesCommand } from '../../application/commands/publish-gameplay-rules.command';
import type { GameplayRulesRepositoryPort } from '../../application/ports/gameplay-rules-repository.port';
import type { PublishedGameplayRules } from '../../domain/models/gameplay-rules.model';
import { unwrapGameplayRules } from '../mappers/gameplay-rules-response.mapper';

@Injectable()
export class HttpGameplayRulesRepository implements GameplayRulesRepositoryPort {
  private readonly http = inject(HttpClient);
  private readonly url = environment.apiUrl + '/admin/gameplay-rules';
  private readonly options = { timeout: 10_000 };

  read(): Observable<PublishedGameplayRules> {
    return this.http
      .get<unknown>(this.url, this.options)
      .pipe(map(unwrapGameplayRules), mapHttpFailure());
  }

  publish(command: PublishGameplayRulesCommand): Observable<PublishedGameplayRules> {
    return this.http
      .put<unknown>(this.url, command, this.options)
      .pipe(map(unwrapGameplayRules), mapHttpFailure());
  }
}
