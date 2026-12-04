import { createTranslationLoader } from '@app/core/i18n/transloco/translation-loader';

export const usersTranslationsLoader = createTranslationLoader({
  it: { support: () => import('./it/support.json') },
  en: { support: () => import('./en/support.json') },
});

export const USERS_TRANSLATION_SCOPE = {
  scope: 'users-support',
  alias: 'usersSupport',
  loader: usersTranslationsLoader,
} as const;
