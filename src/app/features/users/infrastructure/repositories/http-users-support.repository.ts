import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { catchError, defer, map, tap, throwError, type Observable } from 'rxjs';
import { environment } from '@environments/environment';
import type { ApiResponse } from '@app/core/http/api-response';
import { toRequestError } from '@app/core/http/http-error.mapper';
import { RequestErrorCode } from '@shared/state/request/request-error';
import type { UsersSupportRepositoryPort } from '../../application/ports/users-support-repository.port';
import type { SetPlayerModerationCommand } from '../../application/commands/set-player-moderation.command';
import type { PlayerModeration } from '../../domain/models/player-moderation.model';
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
import type { PlayerUsernameEvent } from '../../domain/models/player-username-event.model';
import type { PlayerSoloGame } from '../../domain/models/player-solo-game.model';
import { mapHttpFailure } from '@app/core/http/map-http-failure';
import type { RefundPurchaseCommand } from '../../application/commands/refund-purchase.command';
import type { RefundReceipt } from '../../domain/models/refund-receipt.model';
import { RefundAttemptKeys } from '../storage/refund-attempt-keys';
import { UsernameGrantAttempt } from '../storage/username-grant-attempt';

@Injectable()
export class HttpUsersSupportRepository implements UsersSupportRepositoryPort {
  private readonly http = inject(HttpClient);
  private readonly attempts = inject(UsernameGrantAttempt);
  private readonly refundKeys = inject(RefundAttemptKeys);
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

  recentMatches({ id, before }: PlayerHistoryQuery): Observable<SupportPage<PlayerMatch>> {
    return this.get<SupportPage<PlayerMatch>>(
      `users/${encodeURIComponent(id)}/matches`,
      this.cursor(before),
    );
  }

  usernameHistory({
    id,
    before,
  }: PlayerHistoryQuery): Observable<SupportPage<PlayerUsernameEvent>> {
    return this.get<SupportPage<PlayerUsernameEvent>>(
      `users/${encodeURIComponent(id)}/username-history`,
      this.cursor(before),
    );
  }

  soloGames({ id, before }: PlayerHistoryQuery): Observable<SupportPage<PlayerSoloGame>> {
    return this.get<SupportPage<PlayerSoloGame>>(
      `users/${encodeURIComponent(id)}/solo-games`,
      this.cursor(before),
    );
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

  moderation({ id, before }: PlayerHistoryQuery): Observable<PlayerModeration> {
    return this.get<PlayerModeration>(
      `users/${encodeURIComponent(id)}/moderation`,
      this.cursor(before),
    );
  }
  setModeration({
    id,
    operationId,
    blocked,
    reason,
    expectedRevision,
  }: SetPlayerModerationCommand): Observable<null> {
    const path = `users/${encodeURIComponent(id)}/moderation/${encodeURIComponent(operationId)}`;
    return this.http
      .put<null>(`${this.base}/${path}`, { blocked, reason, expectedRevision })
      .pipe(catchError((error: unknown) => this.failure(error)));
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

  refund({ actorId, orderId }: RefundPurchaseCommand): Observable<RefundReceipt> {
    return defer(() => {
      const idempotencyKey = this.refundKeys.forOrder(actorId, orderId);
      if (!idempotencyKey)
        return throwError(() => ({
          code: RequestErrorCode.Unknown,
          fieldErrors: { idempotencyKey: [] },
        }));
      return this.http
        .post<ApiResponse<RefundReceipt>>(
          this.base + '/consumables/purchases/' + encodeURIComponent(orderId) + '/refund',
          { idempotencyKey },
        )
        .pipe(
          map(({ data }) => ({
            orderId: data.orderId,
            originalOrderId: data.originalOrderId,
            quantity: data.quantity,
            unitPrice: data.unitPrice,
            total: data.total,
            balanceAfter: data.balanceAfter,
            createdAt: data.createdAt,
            item: { code: data.item.code, version: data.item.version },
          })),
          mapHttpFailure(),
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
