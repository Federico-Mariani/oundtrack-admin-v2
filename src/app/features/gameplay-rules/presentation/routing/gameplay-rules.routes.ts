import type { Routes } from '@angular/router';
import { provideTranslocoScope } from '@jsverse/transloco';
import { canLeaveGameplayRules } from './guards/can-leave-gameplay-rules.guard';
import { gameplayRulesTranslationsLoader } from '../i18n/gameplay-rules-translations.loader';

export const GAMEPLAY_RULES_ROUTES: Routes = [
  {
    path: '',
    pathMatch: 'full',
    canDeactivate: [canLeaveGameplayRules],
    providers: [
      provideTranslocoScope({
        scope: 'gameplay-rules',
        alias: 'gameplayRules',
        loader: gameplayRulesTranslationsLoader,
      }),
    ],
    loadComponent: () =>
      import('../pages/gameplay-rules-page/gameplay-rules-page').then(
        ({ GameplayRulesPage }) => GameplayRulesPage,
      ),
  },
];
