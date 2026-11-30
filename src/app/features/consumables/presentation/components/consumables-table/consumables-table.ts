import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { form } from '@angular/forms/signals';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { DataTable } from '@shared/ui/data-table/data-table';
import { TextInput } from '@shared/ui/text-input/text-input';
import { Select } from '@shared/ui/select/select';
import { LanguageService } from '@app/core/i18n/language/language.service';
import type { Consumable } from '../../../domain/models/consumable.model';
import { CatalogStatus } from '../../../domain/models/catalog-status.model';
import type { CatalogDialogParams } from '../../view-models/catalog-dialog-mode.view-model';
import { catalogColumns, type CatalogTableLabels } from './consumables-table.columns';
const ALL_STATUSES = 'all';
@Component({
  selector: 'app-consumables-table',
  imports: [DataTable, Select, TextInput, TranslocoDirective],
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
  private readonly labels = toSignal(
    inject(TranslocoService).selectTranslateObject<CatalogTableLabels>('table', {}, 'consumables'),
  );
  protected readonly search = signal({ query: '' });
  protected readonly fields = form(this.search);
  protected readonly status = signal(ALL_STATUSES);
  protected readonly options = computed(() => {
    const l = this.labels();
    return l
      ? [
          { value: ALL_STATUSES, label: l.all },
          ...Object.values(CatalogStatus).map((value) => ({ value, label: l.statuses[value] })),
        ]
      : [];
  });
  protected readonly columns = computed(() => {
    const l = this.labels();
    return l
      ? catalogColumns(l, this.language.activeLocale(), (p) => {
          this.manage.emit(p);
        })
      : [];
  });
  protected readonly rows = computed(() => {
    const query = this.search().query.trim().toLowerCase();
    return this.items()
      .filter(
        (i) =>
          (this.status() === ALL_STATUSES || i.status === this.status()) &&
          [i.code, i.id, ...i.translations.map((t) => t.name)].some((v) =>
            v.toLowerCase().includes(query),
          ),
      )
      .sort((a, b) => a.displayOrder - b.displayOrder || a.code.localeCompare(b.code));
  });
  protected readonly remote = computed(() => ({
    page: 1,
    limit: Math.max(1, this.rows().length),
    total: this.rows().length,
    search: this.search().query,
    filtered: !!this.search().query.trim() || this.status() !== ALL_STATUSES,
  }));
  protected readonly rowId = (row: Consumable): string => row.id;
  protected clearFilters(): void {
    this.search.set({ query: '' });
    this.status.set(ALL_STATUSES);
  }
}
