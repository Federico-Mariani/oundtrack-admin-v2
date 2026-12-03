import { HttpErrorResponse } from '@angular/common/http';
import { catchError, throwError, type MonoTypeOperatorFunction } from 'rxjs';
import { RequestErrorCode } from '@shared/state/request/request-error';
import { toRequestError } from './http-error.mapper';
export function mapHttpFailure<T>(): MonoTypeOperatorFunction<T> {
  return catchError((e: unknown) =>
    throwError(() =>
      e instanceof HttpErrorResponse ? toRequestError(e) : { code: RequestErrorCode.Unknown },
    ),
  );
}
