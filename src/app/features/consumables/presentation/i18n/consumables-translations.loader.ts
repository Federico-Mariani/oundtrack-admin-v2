import { createTranslationLoader } from '@app/core/i18n/transloco/translation-loader';
export const consumablesTranslationsLoader = createTranslationLoader({
  it: {
    table: () => import('./it/table.json'),
    catalog: () => import('./it/catalog.json'),
    editor: () => import('./it/editor.json'),
    timeline: () => import('./it/timeline.json'),
    icon: () => import('./it/icon.json'),
    operations: () => import('./it/operations.json'),
    errors: () => import('./it/errors.json'),
  },
  en: {
    table: () => import('./en/table.json'),
    catalog: () => import('./en/catalog.json'),
    editor: () => import('./en/editor.json'),
    timeline: () => import('./en/timeline.json'),
    icon: () => import('./en/icon.json'),
    operations: () => import('./en/operations.json'),
    errors: () => import('./en/errors.json'),
  },
});
