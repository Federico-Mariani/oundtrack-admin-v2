import { ChangeDetectionStrategy, Component } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { provideIcons } from '@ng-icons/core';
import {
  lucideArrowUpRight,
  lucideFilm,
  lucideLayoutGrid,
  lucidePackage,
  lucideTags,
  lucideTv,
  lucideUserRound,
  lucideUsers,
} from '@ng-icons/lucide';
import { USERS_NAVIGATION } from '@features/users';
import { CONSUMABLES_NAVIGATION } from '@features/consumables';
import { AVATARS_NAVIGATION } from '@features/avatars';
import { GAME_CATEGORIES_NAVIGATION } from '@features/game-categories';
import { MOVIES_NAVIGATION } from '@features/movies';
import { TV_SERIES_NAVIGATION } from '@features/tv-series';
import { PageHeader } from '@shared/ui/page-header/page-header';
import { HomeWorkspaceLink } from '../components/home-workspace-link/home-workspace-link';
import { homeTranslationsLoader } from '../i18n/home-translations.loader';

@Component({
  selector: 'app-home-page',
  templateUrl: './home-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HomeWorkspaceLink, PageHeader, TranslocoDirective],
  providers: [
    provideIcons({
      lucideArrowUpRight,
      lucideFilm,
      lucideLayoutGrid,
      lucidePackage,
      lucideTags,
      lucideTv,
      lucideUserRound,
      lucideUsers,
    }),
  ],
  viewProviders: [provideTranslocoScope({ scope: 'home', loader: homeTranslationsLoader })],
})
export class HomePage {
  protected readonly support = USERS_NAVIGATION.root();
  protected readonly consumables = CONSUMABLES_NAVIGATION.root();
  protected readonly catalog = [
    { key: 'movies', icon: 'lucideFilm', commands: MOVIES_NAVIGATION.root() },
    { key: 'series', icon: 'lucideTv', commands: TV_SERIES_NAVIGATION.root() },
    { key: 'avatars', icon: 'lucideUserRound', commands: AVATARS_NAVIGATION.root() },
    { key: 'categories', icon: 'lucideTags', commands: GAME_CATEGORIES_NAVIGATION.root() },
  ] as const;
}
