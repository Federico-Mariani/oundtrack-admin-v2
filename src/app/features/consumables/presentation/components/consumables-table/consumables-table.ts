import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  Injector,
  input,
  output,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { form } from '@angular/forms/signals';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { DataTable } from '@shared/ui/data-table/data-table';
import { ListControls } from '@shared/ui/list-controls/list-controls';
import type { ListFilterField } from '@shared/ui/list-filters/list-filter-field';
import { provideIcons } from '@ng-icons/core';
import { lucideArchive, lucideImage, lucidePencil } from '@ng-icons/lucide';
import { LanguageService } from '@app/core/i18n/language/language.service';
import type { Consumable } from '../../../domain/models/consumable.model';
import { CatalogStatus } from '../../../domain/models/catalog-status.model';
import type { CatalogDialogParams } from '../../view-models/catalog-dialog-mode.view-model';
import { catalogColumns, type CatalogTableLabels } from './consumables-table.columns';
const ALL_STATUSES = 'all';
@Component({
  selector: 'app-consumables-table',
  imports: [DataTable, ListControls, TranslocoDirective],
  providers: [provideIcons({ lucideArchive, lucideImage, lucidePencil })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './consumables-table.html',
})
export class ConsumablesTable {
  readonly items = input.required<ReadonlyArray<Consumable>>();
  readonly loading = input(false);
  readonly error = input<string | null>(null);
  readonly retry = output();
  readonly manage = output<CatalogDialogParams>();
  private readonly language = inject(LanguageService);
  private readonly injector = inject(Injector);
  private readonly labels = toSignal(
    inject(TranslocoService).selectTranslateObject<CatalogTableLabels>('table', {}, 'consumables'),
  );
  protected readonly filters = signal({ query: '', status: ALL_STATUSES });
  protected readonly fields = form(this.filters);
  protected readonly activeCount = computed(() => Number(this.filters().status !== ALL_STATUSES));
  protected readonly filterFields = computed<ReadonlyArray<ListFilterField>>(() => {
    const labels = this.labels();
    return labels
      ? [
          {
            key: 'status',
            kind: 'select',
            label: labels.state,
            field: this.fields.status,
            options: [
              { value: ALL_STATUSES, label: labels.all },
              ...Object.values(CatalogStatus).map((value) => ({
                value,
                label: labels.statuses[value],
              })),
            ],
          },
        ]
      : [];
  });
  protected readonly columns = computed(() => {
    const labels = this.labels();
    return labels
      ? catalogColumns(labels, this.language.activeLocale(), (params) => {
          afterNextRender(
            () => {
              this.manage.emit(params);
            },
            { injector: this.injector },
          );
        })
      : [];
  });
  protected readonly rows = computed(() => {
    const { query, status } = this.filters();
    const search = query.trim().toLowerCase();
    return this.items()
      .filter(
        (item) =>
          (status === ALL_STATUSES || item.status === status) &&
          [item.code, item.id, ...item.translations.map((translation) => translation.name)].some(
            (value) => value.toLowerCase().includes(search),
          ),
      )
      .sort(
        (first, second) =>
          first.displayOrder - second.displayOrder || first.code.localeCompare(second.code),
      );
  });
  protected readonly remote = computed(() => ({
    page: 1,
    limit: Math.max(1, this.rows().length),
    total: this.rows().length,
    search: this.filters().query,
    filtered: !!this.filters().query.trim() || this.activeCount() > 0,
  }));
  protected readonly rowId = (row: Consumable): string => row.id;
  protected clearFilters(): void {
    this.filters.set({ query: '', status: ALL_STATUSES });
  }
}
