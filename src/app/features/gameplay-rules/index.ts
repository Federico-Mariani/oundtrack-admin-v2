import type { Routes } from '@angular/router';
export { GAMEPLAY_RULES_PATHS } from './presentation/routing/gameplay-rules.paths';
export { GAMEPLAY_RULES_NAVIGATION } from './presentation/routing/gameplay-rules.navigation';

export async function loadGameplayRulesRoutes(): Promise<Routes> {
  const [{ provideGameplayRules }, { GAMEPLAY_RULES_ROUTES }] = await Promise.all([
    import('./gameplay-rules.providers'),
    import('./presentation/routing/gameplay-rules.routes'),
  ]);
  return [{ path: '', providers: [provideGameplayRules()], children: GAMEPLAY_RULES_ROUTES }];
}
