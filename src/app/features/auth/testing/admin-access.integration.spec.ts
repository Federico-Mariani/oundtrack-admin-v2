import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  provideRouter,
  type ActivatedRouteSnapshot,
  type RouterStateSnapshot,
} from '@angular/router';
import type { Observable, Subscription } from 'rxjs';
import { environment } from '@environments/environment';
import { provideStore } from '@ngrx/store';
import { provideAuth } from '../auth.providers';
import { AuthFacade } from '../application/state/facades/auth.facade';
import { AUTH_FEEDBACK_PORT } from '../application/tokens/auth-feedback.token';
import { AUTH_SESSION_STORAGE } from '../application/tokens/auth-session-storage.token';
import type { AuthSessionModel } from '../domain/models/auth-session.model';
import { authTokenInterceptor } from '../infrastructure/http/auth-token.interceptor';
import { authGuard } from '../presentation/routing/guards/auth.guard';

const profile = {
  id: 'operator',
  email: 'operator@example.test',
  firstName: 'Demo',
  lastName: 'Operator',
  profile: { id: 'profile', isOnline: true, blocked: false, coins: 0, lives: 0 },
};

function tokens() {
  const expiry = Math.floor(Date.now() / 1000) + 3600;
  return {
    accessToken: `header.${btoa(JSON.stringify({ exp: expiry }))}.access`,
    refreshToken: `header.${btoa(JSON.stringify({ exp: expiry }))}.refresh`,
  };
}

describe('Admin access', () => {
  const meUrl = `${environment.apiUrl}/auth/me`;
  const loginUrl = `${environment.apiUrl}/auth/sign-in`;
  let requests: HttpTestingController;
  let auth: AuthFacade;
  let saved: AuthSessionModel | null;

  beforeEach(() => {
    saved = null;
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideStore(),
        provideAuth(),
        provideHttpClient(withInterceptors([authTokenInterceptor])),
        provideHttpClientTesting(),
        { provide: AUTH_FEEDBACK_PORT, useValue: { loginFailed: vi.fn() } },
        {
          provide: AUTH_SESSION_STORAGE,
          useValue: {
            load: () => saved,
            save: (session: AuthSessionModel) => {
              saved = session;
            },
            clear: () => {
              saved = null;
            },
          },
        },
      ],
    });
    auth = TestBed.inject(AuthFacade);
    requests = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    requests.verify();
  });

  function login() {
    auth.actions.login({ email: profile.email, password: 'sample-password' });
    const signIn = requests.expectOne(loginUrl);
    const issued = tokens();
    signIn.flush({ data: issued });
    const currentUser = requests.expectOne(meUrl);
    expect(currentUser.request.headers.get('Authorization')).toBe(`Bearer ${issued.accessToken}`);
    expect(auth.data.isAuthenticated()).toBe(false);
    expect(saved).toBeNull();
    return currentUser;
  }

  function storeSession() {
    saved = {
      ...tokens(),
      accessTokenExpiresAt: Date.now() + 30000,
      refreshTokenExpiresAt: Date.now() + 60000,
    };
    auth.actions.restoreSession();
    return requests.expectOne(meUrl);
  }

  function watchProtectedRoute(): { decisions: Array<string>; subscription: Subscription } {
    const decisions: Array<string> = [];
    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, { url: '/users' } as RouterStateSnapshot),
    ) as Observable<true | { toString(): string }>;
    const subscription = result.subscribe((value) => decisions.push(String(value)));
    return { decisions, subscription };
  }

  it.each([{ roles: ['user'] }, { roles: [] }, { roles: undefined }, { roles: 'admin' }])(
    'denies and does not persist login without an explicit Admin role (%j)',
    ({ roles }) => {
      login().flush({ data: { ...profile, roles } });
      expect(auth.data.session()).toBeNull();
      expect(auth.data.user()).toBeNull();
      expect(auth.requests.login.error()?.code).toBe('forbidden');
      expect(saved).toBeNull();
    },
  );

  it('stores the newly verified Admin session and allows navigation', () => {
    login().flush({ data: { ...profile, roles: ['user', 'admin'] } });
    expect(auth.data.user()?.id).toBe('operator');
    expect(auth.data.isAuthenticated()).toBe(true);
    expect(saved).toEqual(auth.data.session());
    expect(watchProtectedRoute().decisions).toEqual(['true']);
    requests.expectNone(meUrl);
  });

  it('waits for the server before allowing a restored Admin to open a deep link', () => {
    const currentUser = storeSession();
    const guard = watchProtectedRoute();
    expect(guard.decisions).toEqual([]);
    currentUser.flush({ data: { ...profile, roles: ['admin'] } });
    expect(guard.decisions).toEqual(['true']);
    guard.subscription.unsubscribe();
  });

  it('redirects and purges a previously stored non-Admin session', () => {
    const currentUser = storeSession();
    const guard = watchProtectedRoute();
    expect(guard.decisions).toEqual([]);
    currentUser.flush({ data: { ...profile, roles: ['user'] } });
    expect(guard.decisions).toEqual(['/auth/login?returnUrl=%2Fusers']);
    expect(auth.requests.currentUser.error()?.code).toBe('forbidden');
    expect(saved).toBeNull();
    guard.subscription.unsubscribe();
  });

  it('fails closed if the profile service is temporarily unavailable on startup', () => {
    const currentUser = storeSession();
    const guard = watchProtectedRoute();
    currentUser.flush({}, { status: 503, statusText: 'Unavailable' });
    expect(guard.decisions).toEqual(['/auth/login?returnUrl=%2Fusers']);
    expect(saved).toBeNull();
    expect(auth.requests.currentUser.isLoading()).toBe(false);
    guard.subscription.unsubscribe();
  });

  it('rechecks authorization after refresh and signs out a demoted operator', () => {
    login().flush({ data: { ...profile, roles: ['admin'] } });
    expect(auth.data.isAuthenticated()).toBe(true);
    auth.actions.refreshSession(auth.data.refreshSnapshot().generation);
    requests.expectOne(`${environment.apiUrl}/auth/refresh`).flush({ data: tokens() });
    requests.expectOne(meUrl).flush({ data: { ...profile, roles: ['user'] } });
    expect(auth.data.isAuthenticated()).toBe(false);
    expect(auth.requests.currentUser.error()?.code).toBe('forbidden');
    expect(saved).toBeNull();
  });

  it('clears loading when expiration interrupts a stored-session check', () => {
    const currentUser = storeSession();
    currentUser.flush({}, { status: 401, statusText: 'Unauthorized' });
    requests
      .expectOne(`${environment.apiUrl}/auth/refresh`)
      .flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(auth.requests.currentUser.isLoading()).toBe(false);
    expect(saved).toBeNull();
  });
});
