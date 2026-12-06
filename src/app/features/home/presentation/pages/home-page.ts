import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoService, provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideArrowUpRight,
  lucideFilm,
  lucideGamepad2,
  lucideLayoutGrid,
  lucidePackage,
  lucideRefreshCw,
  lucideServer,
  lucideSwords,
  lucideTags,
  lucideTv,
  lucideUserRound,
  lucideUsers,
} from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { USERS_NAVIGATION } from '@features/users';
import { CONSUMABLES_NAVIGATION } from '@features/consumables';
import { AVATARS_NAVIGATION } from '@features/avatars';
import { GAME_CATEGORIES_NAVIGATION } from '@features/game-categories';
import { MOVIES_NAVIGATION } from '@features/movies';
import { TV_SERIES_NAVIGATION } from '@features/tv-series';
import { PageHeader } from '@shared/ui/page-header/page-header';
import { PanelHeading } from '@shared/ui/panel-heading/panel-heading';
import { OverviewFacade } from '../../application/state/facades/overview.facade';
import { ActivityPeriod } from '../../domain/models/activity-period.model';
import { summarizeActivity } from '../../domain/models/activity-totals.model';
import { ActivityChartMetric } from '../components/activity-chart/activity-chart-metric';
import { ActivityChart } from '../components/activity-chart/activity-chart';
import { InfrastructurePanel } from '../components/infrastructure-panel/infrastructure-panel';
import { HealthPanel } from '../components/health-panel/health-panel';
import { HomeWorkspaceLink } from '../components/home-workspace-link/home-workspace-link';
import { homeTranslationsLoader } from '../i18n/home-translations.loader';

@Component({
  selector: 'app-home-page',
  templateUrl: './home-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ActivityChart,
    DatePipe,
    DecimalPipe,
    HealthPanel,
    InfrastructurePanel,
    HlmButton,
    HomeWorkspaceLink,
    NgIcon,
    PageHeader,
    PanelHeading,
    TranslocoDirective,
  ],
  providers: [
    provideIcons({
      lucideArrowUpRight,
      lucideFilm,
      lucideGamepad2,
      lucideLayoutGrid,
      lucidePackage,
      lucideRefreshCw,
      lucideServer,
      lucideSwords,
      lucideTags,
      lucideTv,
      lucideUserRound,
      lucideUsers,
    }),
  ],
  viewProviders: [provideTranslocoScope({ scope: 'home', loader: homeTranslationsLoader })],
})
export class HomePage {
  private readonly transloco = inject(TranslocoService);
  protected readonly overview = inject(OverviewFacade);
  protected readonly locale = toSignal(this.transloco.langChanges$, {
    initialValue: this.transloco.getActiveLang(),
  });
  protected readonly periods = [ActivityPeriod.Week, ActivityPeriod.Month, ActivityPeriod.Quarter];
  protected readonly chartMetric = ActivityChartMetric;
  protected readonly totals = computed(() =>
    summarizeActivity(this.overview.data.analytics()?.buckets ?? []),
  );
  protected readonly indicators = [
    { key: ActivityChartMetric.Registrations, icon: 'lucideUsers', accent: 'bg-info/10 text-info' },
    {
      key: ActivityChartMetric.Matches,
      icon: 'lucideGamepad2',
      accent: 'bg-success/10 text-success',
    },
    { key: 'ranked', icon: 'lucideSwords', accent: 'bg-warning/10 text-warning' },
  ] as const;
  protected readonly catalog = [
    { key: 'support', icon: 'lucideUsers', commands: USERS_NAVIGATION.root() },
    { key: 'consumables', icon: 'lucidePackage', commands: CONSUMABLES_NAVIGATION.root() },
    { key: 'movies', icon: 'lucideFilm', commands: MOVIES_NAVIGATION.root() },
    { key: 'series', icon: 'lucideTv', commands: TV_SERIES_NAVIGATION.root() },
    { key: 'avatars', icon: 'lucideUserRound', commands: AVATARS_NAVIGATION.root() },
    { key: 'categories', icon: 'lucideTags', commands: GAME_CATEGORIES_NAVIGATION.root() },
  ] as const;

  protected selectPeriod(period: ActivityPeriod): void {
    if (period !== this.overview.data.days()) {
      this.overview.actions.analytics(period);
    }
  }

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.overview.actions.reset();
    });
    this.overview.actions.analytics(ActivityPeriod.Month);
    this.overview.actions.health();
    this.overview.actions.infrastructure();
  }
}
