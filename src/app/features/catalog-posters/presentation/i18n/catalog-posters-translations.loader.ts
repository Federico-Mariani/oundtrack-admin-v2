import { createTranslationLoader } from '@app/core/i18n/transloco/translation-loader';

export const CATALOG_POSTERS_I18N_SCOPE = 'catalogPosters';
export const catalogPostersTranslationsLoader = createTranslationLoader({
  en: { editor: () => import('./en/editor.json') },
  it: { editor: () => import('./it/editor.json') },
});
