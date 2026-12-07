import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { form } from '@angular/forms/signals';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { provideIcons } from '@ng-icons/core';
import { lucideUsers } from '@ng-icons/lucide';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { CatalogWorkspace } from '@shared/ui/catalog-workspace/catalog-workspace';
import { DataTable } from '@shared/ui/data-table/data-table';
import { ListControls } from '@shared/ui/list-controls/list-controls';
import type { ListFilterField } from '@shared/ui/list-filters/list-filter-field';
import type { DataTableRemoteState } from '@shared/ui/data-table/data-table-remote-state';
import { Button } from '@shared/ui/button/button';
import { LanguageService } from '@app/core/i18n/language/language.service';
import type { PlayerAccount } from '../../../domain/models/player-account.model';
import {
  VerificationFilter,
  type UsersDirectoryQuery,
} from '../../../application/queries/users-directory.query';
import { UsersFacade } from '../../../application/state/facades/users.facade';
import { USERS_TRANSLATION_SCOPE } from '../../i18n/users-translations.loader';
import { ACTION_COLUMN } from '@shared/ui/data-table/action-column';
import { usersTableColumns } from './users-table.columns';
import type { UsersTableLabels } from './users-table-labels';

@Component({
  selector: 'app-users-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CatalogWorkspace, DataTable, ListControls, Button, TranslocoDirective],
  providers: [provideIcons({ lucideUsers })],
  templateUrl: './users-page.html',
})
export class UsersPage {
  private readonly facade = inject(UsersFacade);
  private readonly locale = inject(LanguageService).activeLocale;
  private readonly i18n = inject(TranslocoService);
  protected readonly draft = signal({ search: '', verification: '' });
  protected readonly form = form(this.draft);
  protected readonly cursors = signal<ReadonlyArray<string | undefined>>([undefined]);
  private readonly result = this.facade.data.list;
  protected readonly request = this.facade.requests.list;
  protected readonly actionsColumn = ACTION_COLUMN.id;
  protected readonly rowId = (row: PlayerAccount): string => row.id;
  private readonly filters = computed<UsersDirectoryQuery>(() => {
    const { search, verification } = this.draft();
    return {
      search: search.trim().slice(0, 254),
      verification:
        verification === VerificationFilter.Verified ||
        verification === VerificationFilter.Unverified
          ? verification
          : VerificationFilter.All,
    };
  });
  private readonly applied = signal<UsersDirectoryQuery | null>(null);
  protected readonly changesPending = computed(() => {
    const current = this.filters();
    const applied = this.applied();
    return applied?.search !== current.search || applied.verification !== current.verification;
  });
  protected readonly visiblePage = computed(() => (this.changesPending() ? null : this.result()));
  protected readonly loading = computed(() => this.changesPending() || this.request.isLoading());
  private readonly labels = toSignal(
    this.i18n.selectTranslate<UsersTableLabels>('support.table', {}, USERS_TRANSLATION_SCOPE, true),
  );
  protected readonly columns = computed(() => {
    const labels = this.labels();
    return labels ? usersTableColumns(labels, this.locale()) : [];
  });
  private readonly filtersLabels = toSignal(
    this.i18n.selectTranslate<{
      readonly verification: string;
      readonly verified: string;
      readonly unverified: string;
      readonly all: string;
    }>('support.filters', {}, USERS_TRANSLATION_SCOPE, true),
  );
  protected readonly fields = computed<ReadonlyArray<ListFilterField>>(() => {
    const labels = this.filtersLabels();
    return labels
      ? [
          {
            key: 'verification',
            label: labels.verification,
            kind: 'select',
            field: this.form.verification,
            options: [
              { label: labels.all, value: VerificationFilter.All },
              { label: labels.verified, value: VerificationFilter.Verified },
              { label: labels.unverified, value: VerificationFilter.Unverified },
            ],
          },
        ]
      : [];
  });
  protected readonly activeCount = computed(() => (this.filters().verification ? 1 : 0));
  protected readonly remote = computed<DataTableRemoteState>(() => ({
    page: this.changesPending() ? 1 : this.cursors().length,
    limit: 25,
    total: (this.cursors().length - 1) * 25 + (this.visiblePage()?.items.length ?? 0),
    search: this.filters().search,
    filtered: !!this.filters().verification || !!this.filters().search,
  }));
  constructor() {
    this.reload();
    toObservable(this.filters)
      .pipe(
        distinctUntilChanged((a, b) => a.search === b.search && a.verification === b.verification),
        debounceTime(250),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        if (this.changesPending()) this.reload();
      });
    inject(DestroyRef).onDestroy(() => {
      this.facade.actions.resetList();
    });
  }
  protected reset(): void {
    this.draft.set({ search: '', verification: '' });
    if (this.changesPending() || this.cursors().length > 1) {
      this.cursors.set([undefined]);
      this.reload();
    }
  }
  protected reload(): void {
    const filters = this.filters();
    if (this.changesPending()) {
      this.cursors.set([undefined]);
      this.applied.set(filters);
      this.facade.actions.resetList();
    }
    this.facade.actions.list({ ...filters, after: this.cursors().at(-1) });
  }
  protected move(direction: 1 | -1): void {
    if (this.loading()) return;
    if (direction === -1 && this.cursors().length > 1)
      this.cursors.update((value) => value.slice(0, -1));
    else {
      const cursor = this.result()?.nextCursor;
      if (direction !== 1 || this.request.isError() || !cursor) return;
      this.cursors.update((value) => [...value, cursor]);
    }
    this.facade.actions.resetList();
    this.reload();
  }
}
