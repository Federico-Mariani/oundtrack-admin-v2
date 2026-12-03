import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { catchError, defer, map, tap, throwError, type Observable } from 'rxjs';
import { environment } from '@environments/environment';
import type { ApiResponse } from '@app/core/http/api-response';
import { toRequestError } from '@app/core/http/http-error.mapper';
import { RequestErrorCode } from '@shared/state/request/request-error';
import type { UsersSupportRepositoryPort } from '../../application/ports/users-support-repository.port';
import type { GrantUsernameCommand } from '../../application/commands/grant-username.command';
import type {
  UsersDirectoryQuery,
  PlayerHistoryQuery,
  PlayerQuery,
} from '../../application/queries/users-directory.query';
import type { PlayerAccount, SupportPage } from '../../domain/models/player-account.model';
import type {
  PlayerWallet,
  PlayerInventoryItem,
  PlayerOrder,
  PlayerTransaction,
} from '../../domain/models/player-economy.model';
import type { PlayerProgression, PlayerMatch } from '../../domain/models/player-game.model';
import type { PlayerProfile } from '../../domain/models/player-profile.model';
import { UsernameGrantAttempt } from '../storage/username-grant-attempt';

@Injectable()
export class HttpUsersSupportRepository implements UsersSupportRepositoryPort {
  private readonly http = inject(HttpClient);
  private readonly attempts = inject(UsernameGrantAttempt);
  private readonly base = environment.apiUrl + '/admin';

  list(query: UsersDirectoryQuery): Observable<SupportPage<PlayerAccount>> {
    return this.http
      .post<ApiResponse<SupportPage<PlayerAccount>>>(`${this.base}/users/search`, {
        search: query.search || undefined,
        verification: query.verification || undefined,
        after: query.after,
      })
      .pipe(
        map(({ data }) => data),
        catchError((error: unknown) => this.failure(error)),
      );
  }

  profile({ id }: PlayerQuery): Observable<PlayerProfile> {
    return this.get<PlayerProfile>(`users/${encodeURIComponent(id)}`);
  }

  game({ id }: PlayerQuery): Observable<PlayerProgression> {
    return this.get<PlayerProgression>(`users/${encodeURIComponent(id)}/progression`);
  }

  recentMatches({ id }: PlayerQuery): Observable<ReadonlyArray<PlayerMatch>> {
    return this.get<ReadonlyArray<PlayerMatch>>(`users/${encodeURIComponent(id)}/matches`);
  }

  economy({ id }: PlayerQuery): Observable<PlayerWallet> {
    return this.get<PlayerWallet>(`economy/users/${encodeURIComponent(id)}/reconciliation`);
  }

  inventory({ id }: PlayerQuery): Observable<ReadonlyArray<PlayerInventoryItem>> {
    return this.get<ReadonlyArray<PlayerInventoryItem>>(
      `users/${encodeURIComponent(id)}/consumables/inventory`,
    );
  }

  transactions({ id, before }: PlayerHistoryQuery): Observable<SupportPage<PlayerTransaction>> {
    return this.get<SupportPage<PlayerTransaction>>(
      `economy/users/${encodeURIComponent(id)}/transactions`,
      this.cursor(before),
    );
  }

  orders({ id, before }: PlayerHistoryQuery): Observable<SupportPage<PlayerOrder>> {
    return this.get<SupportPage<PlayerOrder>>(
      `users/${encodeURIComponent(id)}/consumables/orders`,
      this.cursor(before),
    );
  }

  grant({ id, actorId }: GrantUsernameCommand): Observable<{ readonly remainingCredits: number }> {
    return defer(() => {
      const attempt = this.attempts.begin(actorId, id);
      if (!attempt) return throwError(() => ({ code: RequestErrorCode.Validation }));
      const path = `users/${encodeURIComponent(id)}/username-change-grants/${attempt.id}`;
      return this.http
        .put<ApiResponse<{ readonly remainingCredits: number }>>(`${this.base}/${path}`, {})
        .pipe(
          map(({ data }) => data),
          tap(() => {
            attempt.complete();
          }),
          catchError((error: unknown) => this.failure(error)),
        );
    });
  }

  private cursor(before: string | undefined) {
    return before ? new HttpParams().set('before', before) : new HttpParams();
  }

  private get<T>(path: string, params = new HttpParams()) {
    return this.http.get<ApiResponse<T>>(`${this.base}/${path}`, { params }).pipe(
      map(({ data }) => data),
      catchError((error: unknown) => this.failure(error)),
    );
  }

  private failure(error: unknown): Observable<never> {
    return throwError(() =>
      error instanceof HttpErrorResponse
        ? toRequestError(error)
        : { code: RequestErrorCode.Unknown },
    );
  }
}
