import { createTranslationLoader } from '@app/core/i18n/transloco/translation-loader';

export const homeTranslationsLoader = createTranslationLoader({
  en: { overview: () => import('./en/overview.json') },
  it: { overview: () => import('./it/overview.json') },
});
