import { MetadataTag } from '@shared/ui/metadata-tag/metadata-tag';
import { catalogRarityTags, catalogStatusTags } from '../../view-models/catalog-tags.view-model';
import { ACTION_COLUMN } from '@shared/ui/data-table/action-column';
import { createColumnHelper, flexRenderComponent, type ColumnDef } from '@tanstack/angular-table';
import type { SupportedLocale } from '@shared/localization/supported-locale';
import { ActionMenuButton } from '@shared/ui/action-menu/action-menu-button';
import type { ActionMenuItem } from '@shared/ui/action-menu/action-menu-item';
import { ConsumableNameCell } from '../consumable-name-cell/consumable-name-cell';
import { consumableName } from '../../view-models/consumable-name.view-model';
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
type RowActionMode = Exclude<CatalogDialogMode, typeof CatalogDialogMode.Create>;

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
      size: 240,
      minSize: 180,
      enableHiding: false,
      cell: ({ row: { original } }) =>
        flexRenderComponent(ConsumableNameCell, {
          inputs: { name: consumableName(original, locale), iconUrl: original.iconUrl },
        }),
    }),
    column.accessor('code', { header: labels.code, minSize: 140 }),
    column.accessor('coinPrice', {
      header: labels.price,
      minSize: 90,
      cell: (c) => number.format(c.getValue()),
    }),
    column.accessor('status', {
      header: labels.state,
      minSize: 132,
      cell: (cell) =>
        flexRenderComponent(MetadataTag, {
          inputs: {
            label: labels.statuses[cell.getValue()],
            appearance: catalogStatusTags[cell.getValue()],
          },
        }),
    }),
    column.accessor('rarity', {
      header: labels.rarity,
      minSize: 122,
      cell: (cell) =>
        flexRenderComponent(MetadataTag, {
          inputs: {
            label: labels.rarities[cell.getValue()],
            appearance: catalogRarityTags[cell.getValue()],
          },
        }),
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
      ...ACTION_COLUMN,
      header: labels.actions,
      cell: ({ row: { original } }) => {
        const items: Array<ActionMenuItem<RowActionMode>> = [
          { value: CatalogDialogMode.Edit, label: labels.edit, icon: 'lucidePencil' },
          { value: CatalogDialogMode.Icon, label: labels.icon, icon: 'lucideImage' },
        ];
        if (original.status !== CatalogStatus.Archived) {
          items.push({
            value: CatalogDialogMode.Archive,
            label: labels.archive,
            icon: 'lucideArchive',
            destructive: true,
          });
        }
        return flexRenderComponent(ActionMenuButton<RowActionMode>, {
          inputs: { label: labels.actions + ': ' + consumableName(original, locale), items },
          outputs: {
            selected: (mode) => {
              open({ mode, id: original.id });
            },
          },
        });
      },
    }),
  ]);
}
