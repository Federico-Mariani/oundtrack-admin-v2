import { createFeature, createSelector } from '@ngrx/store';
import { authReducer } from './auth.reducer';

export const AUTH_FEATURE_KEY = 'auth';

export const authFeature = createFeature({
  name: AUTH_FEATURE_KEY,
  reducer: authReducer,
  extraSelectors: ({ selectSession, selectGeneration, selectRefreshRequest, selectUser }) => ({
    selectRefreshSnapshot: createSelector(
      selectSession,
      selectGeneration,
      selectRefreshRequest,
      (session, generation, request) => ({
        session,
        generation,
        request,
      }),
    ),
    selectAdminAccess: createSelector(selectSession, selectUser, (session, user) =>
      session === null ? false : user === null ? null : true,
    ),
    selectIsAuthenticated: createSelector(
      selectSession,
      selectUser,
      (session, user) => !!session && !!user,
    ),
    selectAccessToken: createSelector(selectSession, (session) => session?.accessToken ?? null),
  }),
});
