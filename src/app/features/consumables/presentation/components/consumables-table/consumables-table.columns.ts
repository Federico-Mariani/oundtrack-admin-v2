import { createColumnHelper, flexRenderComponent, type ColumnDef } from '@tanstack/angular-table';
import { SupportedLocale } from '@shared/localization/supported-locale';
import { RowActions, type RowAction } from '@shared/ui/row-actions/row-actions';
import { LanguageTags } from '@shared/ui/language-tags/language-tags';
import type { DataTableFeatures } from '@shared/ui/data-table/data-table-features';
import type { Consumable } from '../../../domain/models/consumable.model';
import { CatalogStatus } from '../../../domain/models/catalog-status.model';
import {
  CatalogDialogMode,
  type CatalogDialogParams,
} from '../../view-models/catalog-dialog-mode.view-model';
export interface CatalogTableLabels {
  readonly name: string;
  readonly code: string;
  readonly price: string;
  readonly state: string;
  readonly rarity: string;
  readonly languages: string;
  readonly actions: string;
  readonly edit: string;
  readonly icon: string;
  readonly archive: string;
  readonly all: string;
  readonly statuses: Record<CatalogStatus, string>;
  readonly rarities: Record<Consumable['rarity'], string>;
}
const column = createColumnHelper<DataTableFeatures, Consumable>();
export function catalogColumns(
  labels: CatalogTableLabels,
  locale: SupportedLocale,
  open: (params: CatalogDialogParams) => void,
): Array<ColumnDef<DataTableFeatures, Consumable>> {
  const number = new Intl.NumberFormat(locale);
  return column.columns([
    column.display({
      id: 'name',
      header: labels.name,
      minSize: 165,
      enableHiding: false,
      cell: ({ row: { original } }) =>
        original.translations.find((t) => t.locale === locale)?.name ??
        original.translations.find((t) => t.locale === SupportedLocale.English)?.name ??
        original.code,
    }),
    column.accessor('code', { header: labels.code, minSize: 140 }),
    column.accessor('coinPrice', {
      header: labels.price,
      minSize: 90,
      cell: (c) => number.format(c.getValue()),
    }),
    column.accessor('status', {
      header: labels.state,
      minSize: 95,
      cell: (c) => labels.statuses[c.getValue()],
    }),
    column.accessor('rarity', {
      header: labels.rarity,
      minSize: 90,
      cell: (c) => labels.rarities[c.getValue()],
    }),
    column.display({
      id: 'languages',
      header: labels.languages,
      minSize: 95,
      cell: (c) =>
        flexRenderComponent(LanguageTags, {
          inputs: { languages: c.row.original.translations.map((t) => t.locale) },
        }),
    }),
    column.display({
      id: 'actions',
      header: labels.actions,
      size: 85,
      minSize: 75,
      maxSize: 100,
      enableResizing: false,
      enableHiding: false,
      cell: ({ row: { original } }) => {
        const id = original.id;
        const actions: Array<RowAction> = [
          {
            label: labels.edit,
            run: () => {
              open({ mode: CatalogDialogMode.Edit, id });
            },
          },
          {
            label: labels.icon,
            run: () => {
              open({ mode: CatalogDialogMode.Icon, id });
            },
          },
        ];
        if (original.status !== CatalogStatus.Archived)
          actions.push({
            label: labels.archive,
            run: () => {
              open({ mode: CatalogDialogMode.Archive, id });
            },
          });
        return flexRenderComponent(RowActions, {
          inputs: { label: labels.actions + ' · ' + original.code, actions },
        });
      },
    }),
  ]);
}
