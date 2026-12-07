import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { HlmSidebarImports, HlmSidebarService } from '@spartan-ng/helm/sidebar';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronsUpDown, lucideLogOut } from '@ng-icons/lucide';
import {
  HlmDropdownMenu,
  HlmDropdownMenuGroup,
  HlmDropdownMenuItem,
  HlmDropdownMenuSeparator,
  HlmDropdownMenuTrigger,
} from '@spartan-ng/helm/dropdown-menu';
import { HlmSpinner } from '@spartan-ng/helm/spinner';
import { Reveal } from '@shared/ui/motion/reveal';
import { Avatar } from '@shared/ui/avatar/avatar';
import type { SidebarUser } from '@shared/interfaces/sidebar-user';
import type { SidebarGroup } from './sidebar-group';
import { SidebarNavigation } from './navigation/sidebar-navigation';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { sidebarTranslationsLoader } from '../../i18n/sidebar-translations.loader';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  viewProviders: [provideTranslocoScope({ scope: 'sidebar', loader: sidebarTranslationsLoader })],
  providers: [
    provideIcons({
      lucideChevronsUpDown,
      lucideLogOut,
    }),
  ],
  imports: [
    HlmSidebarImports,
    Reveal,
    NgIcon,
    HlmDropdownMenuTrigger,
    HlmDropdownMenuItem,
    HlmDropdownMenuGroup,
    HlmDropdownMenuSeparator,
    HlmDropdownMenu,
    Avatar,
    HlmSpinner,
    SidebarNavigation,
    TranslocoDirective,
  ],
})
export class Sidebar {
  protected readonly isMobile = inject(HlmSidebarService).isMobile;

  readonly groups = input.required<ReadonlyArray<SidebarGroup>>();
  readonly user = input<SidebarUser | null>(null);
  readonly loggingOut = input(false);

  readonly logout = output();
}
