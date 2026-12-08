import type { CatalogPosterOptionModel } from '../../domain/models/catalog-poster-option.model';
import type { CatalogPosterOptionsModel } from '../../domain/models/catalog-poster-options.model';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isDimension(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
}

function toOption(value: unknown): CatalogPosterOptionModel {
  if (!isRecord(value)) throw new Error('Invalid catalog poster option');
  const { path, previewUrl, width, height } = value;
  if (!isText(path) || !isText(previewUrl) || !isDimension(width) || !isDimension(height)) {
    throw new Error('Invalid catalog poster option');
  }
  return { path, previewUrl, width, height };
}

export function toCatalogPosterOptions(response: unknown): CatalogPosterOptionsModel {
  const data = isRecord(response) ? response['data'] : null;
  if (!isRecord(data)) throw new Error('Invalid catalog poster envelope');
  const { currentUrl, currentSourcePath, currentStored, revision, options } = data;
  if (
    !(currentUrl === null || isText(currentUrl)) ||
    !(currentSourcePath === null || isText(currentSourcePath)) ||
    typeof currentStored !== 'boolean' ||
    !isText(revision) ||
    !Array.isArray(options)
  ) {
    throw new Error('Invalid catalog poster options');
  }
  const parsed = options.map(toOption);
  if (new Set(parsed.map(({ path }) => path)).size !== parsed.length) {
    throw new Error('Duplicate catalog poster option');
  }
  return { currentUrl, currentSourcePath, currentStored, revision, options: parsed };
}
