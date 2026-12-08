import { GAME_MODES_NAVIGATION } from '@features/game-modes';
import { MAINTENANCE_NAVIGATION } from '@features/maintenance';
import { GAMEPLAY_RULES_NAVIGATION } from '@features/gameplay-rules';
import { CONSUMABLES_NAVIGATION } from '@features/consumables';
import { USERS_NAVIGATION } from '@features/users';
import { AVATARS_NAVIGATION } from '@features/avatars';
import { MOVIES_NAVIGATION } from '@features/movies';
import { GAME_CATEGORIES_NAVIGATION } from '@features/game-categories';
import { TV_SERIES_NAVIGATION } from '@features/tv-series';
import type { SidebarGroup } from '../../ui/sidebar/sidebar-group';

/** Shell menu composition only. Feature paths remain owned by their routing APIs. */
export const DEFAULT_SIDEBAR_GROUPS: ReadonlyArray<SidebarGroup> = [
  {
    id: 'overview',
    items: [
      {
        id: 'home',
        labelKey: 'sidebar.menu.overview',
        icon: 'lucideLayoutGrid',
        commands: ['/'],
      },
    ],
  },
  {
    id: 'game-catalog',
    labelKey: 'sidebar.menu.gameCatalog',
    items: [
      {
        id: 'movies',
        labelKey: 'sidebar.menu.movies.label',
        icon: 'lucideFilm',
        commands: MOVIES_NAVIGATION.root(),
        exact: false,
      },
      {
        id: 'tv-series',
        labelKey: 'sidebar.menu.tvSeries.label',
        icon: 'lucideTv',
        commands: TV_SERIES_NAVIGATION.root(),
        exact: false,
      },
      {
        id: 'gameCategories',
        labelKey: 'sidebar.menu.gameCategories.label',
        icon: 'lucideTags',
        commands: GAME_CATEGORIES_NAVIGATION.root(),
        exact: false,
      },
      {
        id: 'consumables',
        labelKey: 'sidebar.menu.consumables',
        icon: 'lucidePackage',
        commands: CONSUMABLES_NAVIGATION.root(),
        exact: false,
      },
    ],
  },
  {
    id: 'game-settings',
    labelKey: 'sidebar.menu.gameSettings',
    items: [
      {
        id: 'game-modes',
        labelKey: 'sidebar.menu.gameModes',
        icon: 'lucideGamepad2',
        commands: GAME_MODES_NAVIGATION.root(),
      },
      {
        id: 'gameplay-rules',
        labelKey: 'sidebar.menu.gameplayRules',
        icon: 'lucideSlidersHorizontal',
        commands: GAMEPLAY_RULES_NAVIGATION.root(),
      },
      {
        id: 'maintenance',
        labelKey: 'sidebar.menu.maintenance',
        icon: 'lucideWrench',
        commands: MAINTENANCE_NAVIGATION.root(),
      },
    ],
  },
  {
    id: 'players-and-profiles',
    labelKey: 'sidebar.menu.playersAndProfiles',
    items: [
      {
        id: 'users',
        labelKey: 'sidebar.menu.users',
        icon: 'lucideUsers',
        commands: USERS_NAVIGATION.root(),
        exact: false,
      },
      {
        id: 'avatars',
        labelKey: 'sidebar.menu.avatars',
        icon: 'lucideUserRound',
        commands: AVATARS_NAVIGATION.root(),
        exact: false,
      },
    ],
  },
];
