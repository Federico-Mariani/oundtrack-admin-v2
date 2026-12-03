import type { RequestError } from '@shared/state/request/request-error';
export function operationErrorKey(error: RequestError): string {
  return 'consumables.errors.' + (error.status === 410 ? 'expired' : error.code);
}
