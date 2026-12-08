import type { Id } from '@shared/types/id';

export interface TvSeriesDetailModalParams {
  readonly id: Id;
  readonly onPosterChanged?: () => void;
}
