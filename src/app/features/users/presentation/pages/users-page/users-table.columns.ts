import { type ColumnDef, createColumnHelper, flexRenderComponent } from '@tanstack/angular-table';
import type { DataTableFeatures } from '@shared/ui/data-table/data-table-features';
import type { PlayerAccount } from '../../../domain/models/player-account.model';
import { UserOpenCell } from '../../components/user-open-cell/user-open-cell';
import type { UsersTableLabels } from './users-table-labels';

const helper = createColumnHelper<DataTableFeatures, PlayerAccount>();

export function usersTableColumns(
  labels: UsersTableLabels,
  locale: string,
): Array<ColumnDef<DataTableFeatures, PlayerAccount>> {
  const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium' });
  return helper.columns([
    helper.accessor('fullUsername', {
      header: labels.username,
      size: 200,
      enableHiding: false,
      cell: (c) => {
        const player = c.row.original;
        return flexRenderComponent(UserOpenCell, {
          inputs: {
            id: player.id,
            label: player.fullUsername ?? labels.noUsername,
            accessibleLabel: `${labels.open}: ${player.fullUsername ?? player.email}`,
          },
        });
      },
    }),
    helper.accessor('email', { header: labels.email, size: 260 }),
    helper.accessor('emailVerified', {
      header: labels.status,
      size: 160,
      cell: (c) => (c.getValue() ? labels.verified : labels.unverified),
    }),
    helper.accessor('createdAt', {
      header: labels.createdAt,
      size: 155,
      cell: (c) => date.format(c.getValue()),
    }),
  ]);
}
