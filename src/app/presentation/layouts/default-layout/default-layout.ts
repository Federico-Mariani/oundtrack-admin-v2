import { DashboardToolbar } from '../../ui/dashboard-toolbar/dashboard-toolbar';
import { DEFAULT_SIDEBAR_GROUPS } from './default-sidebar.config';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Sidebar } from '../../ui/sidebar/sidebar';
import { HlmSidebarInset } from '@spartan-ng/helm/sidebar';
import { provideIcons } from '@ng-icons/core';
import {
  lucidePackage,
  lucideCoins,
  lucideFilm,
  lucideHome,
  lucideTags,
  lucideTv,
  lucideUserRound,
  lucideUsers,
} from '@ng-icons/lucide';
import { AuthFacade, AuthNavigationService } from '@features/auth';
import { toSidebarUser } from './mappers/sidebar-user.mapper';

@Component({
  selector: 'app-default-layout',
  templateUrl: './default-layout.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideIcons({
      lucideUserRound,
      lucideUsers,
      lucideHome,
      lucidePackage,
      lucideCoins,
      lucideFilm,
      lucideTags,
      lucideTv,
    }),
  ],
  imports: [RouterOutlet, Sidebar, DashboardToolbar, HlmSidebarInset],
})
export class DefaultLayout {
  private readonly authFacade = inject(AuthFacade);
  private readonly authNavigation = inject(AuthNavigationService);

  protected readonly loggingOut = signal(false);

  protected readonly sidebarGroups = DEFAULT_SIDEBAR_GROUPS;

  protected readonly sidebarUser = computed(() => toSidebarUser(this.authFacade.data.user()));

  constructor() {
    effect(() => {
      if (!this.authFacade.data.isAuthenticated()) {
        untracked(() => {
          if (!this.loggingOut()) {
            void this.authNavigation.goToLogin();
          }
        });
      }
    });
  }

  protected async logout(): Promise<void> {
    if (this.loggingOut()) {
      return;
    }
    this.loggingOut.set(true);
    try {
      this.authFacade.actions.logout();
      await this.authNavigation.goToLogin();
    } finally {
      this.loggingOut.set(false);
    }
  }
}
