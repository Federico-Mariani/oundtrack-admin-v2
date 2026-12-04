import { HttpClient, type HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, map, mergeMap, type Observable, of, throwError } from 'rxjs';
import { environment } from '@environments/environment';
import type { ApiResponse } from '@app/core/http/api-response';
import type { RequestError } from '@shared/state/request/request-error';
import type { AuthSessionModel } from '../../domain/models/auth-session.model';
import type { LoginCredentialsModel } from '../../domain/models/login-credentials.model';
import type { UserModel } from '../../domain/models/user.model';
import type { AuthRepositoryPort } from '../../application/ports/auth.repository.port';
import type { TokensResponseDto } from '../api/dto/tokens-response.dto';
import type { UserResponseDto } from '../api/dto/user-response.dto';
import { toAuthSession } from '../mappers/auth-session.mapper';
import { toLoginRequestDto } from '../mappers/login-request.mapper';
import { toUser } from '../mappers/user.mapper';
import { toRequestError } from '../../../../core/http/http-error.mapper';

@Injectable()
export class HttpAuthRepository implements AuthRepositoryPort {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl + '/auth';

  login(credentials: LoginCredentialsModel): Observable<AuthSessionModel> {
    return this.http
      .post<ApiResponse<TokensResponseDto>>(
        `${this.baseUrl}/sign-in`,
        toLoginRequestDto(credentials),
      )
      .pipe(
        map(({ data }) => toAuthSession(data)),
        catchError((response: HttpErrorResponse) => throwError(() => toRequestError(response))),
      );
  }

  refreshSession(refreshToken: string): Observable<AuthSessionModel> {
    return this.http
      .post<ApiResponse<TokensResponseDto>>(`${this.baseUrl}/refresh`, { refreshToken })
      .pipe(
        map(({ data }) => toAuthSession(data)),
        catchError((error: HttpErrorResponse) => throwError(() => toRequestError(error))),
      );
  }

  getCurrentUser(accessToken?: string): Observable<UserModel> {
    const headers = accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined;
    return this.http
      .get<ApiResponse<UserResponseDto | null>>(`${this.baseUrl}/me`, { headers })
      .pipe(
        catchError((error: HttpErrorResponse) => throwError(() => toRequestError(error))),
        mergeMap(({ data }) => {
          if (!data || !Array.isArray(data.roles) || !data.roles.includes('admin')) {
            return throwError(() => ({ code: 'forbidden' }) satisfies RequestError);
          }
          return of(toUser(data));
        }),
      );
  }
}
