import type { Id } from '@shared/types/id';
export interface MovieDetailModalParams {
  readonly id: Id;
  readonly onPosterChanged?: () => void;
}
