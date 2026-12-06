import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { RETURN_URL_QUERY_PARAM } from '../../routing/auth.paths';
import { TranslocoDirective } from '@jsverse/transloco';
import { AuthFacade } from '../../../application/state/facades/auth.facade';
import { AuthNavigationService } from '../../routing/auth-navigation.service';
import { Reveal } from '@shared/ui/motion/reveal';
import { LoginForm } from '../../components/login-form/login-form';

@Component({
  selector: 'app-login-page',
  imports: [LoginForm, Reveal, TranslocoDirective],
  templateUrl: './login-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPage {
  private readonly route = inject(ActivatedRoute);
  private readonly authFacade = inject(AuthFacade);
  private readonly authNavigation = inject(AuthNavigationService);

  protected readonly navigating = signal(false);

  constructor() {
    effect(() => {
      if (this.authFacade.data.isAuthenticated()) {
        untracked(() => {
          void this.navigateAfterLogin(
            this.route.snapshot.queryParamMap.get(RETURN_URL_QUERY_PARAM),
          );
        });
      }
    });
  }

  private async navigateAfterLogin(returnUrl: string | null): Promise<void> {
    if (this.navigating()) {
      return;
    }
    this.navigating.set(true);
    try {
      await this.authNavigation.navigateAfterLogin(returnUrl);
    } finally {
      this.navigating.set(false);
    }
  }
}
