import type { Type } from '@angular/core';
import type { CatalogPostersModal } from './catalog-posters-modal';

export async function loadCatalogPostersModal(): Promise<Type<CatalogPostersModal>> {
  return (await import('./catalog-posters-modal')).CatalogPostersModal;
}
