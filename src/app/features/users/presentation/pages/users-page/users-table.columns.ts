import { type ColumnDef, createColumnHelper, flexRenderComponent } from '@tanstack/angular-table';
import type { DataTableFeatures } from '@shared/ui/data-table/data-table-features';
import type { PlayerAccount } from '../../../domain/models/player-account.model';
import { UserIdentityCell } from '../../components/user-identity-cell/user-identity-cell';
import { UserDataCell, UserDataIcon } from '../../components/user-data-cell/user-data-cell';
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
      size: 244,
      minSize: 222,
      enableHiding: false,
      cell: (c) => {
        const player = c.row.original;
        return flexRenderComponent(UserIdentityCell, {
          inputs: {
            id: player.id,
            avatarUrl: player.avatarUrl ?? null,
            username: player.fullUsername ?? labels.noUsername,
            actionLabel: labels.open,
            accessibleLabel: `${labels.open}: ${player.fullUsername ?? player.email}`,
          },
        });
      },
    }),
    helper.accessor('email', {
      header: labels.email,
      size: 260,
      cell: (c) =>
        flexRenderComponent(UserDataCell, {
          inputs: { label: c.getValue(), icon: UserDataIcon.Email },
        }),
    }),
    helper.accessor('emailVerified', {
      header: labels.status,
      size: 175,
      cell: (c) =>
        flexRenderComponent(UserDataCell, {
          inputs: {
            label: c.getValue() ? labels.verified : labels.unverified,
            icon: c.getValue() ? UserDataIcon.Verified : UserDataIcon.Unverified,
          },
        }),
    }),
    helper.accessor('createdAt', {
      header: labels.createdAt,
      size: 155,
      cell: (c) =>
        flexRenderComponent(UserDataCell, {
          inputs: { label: date.format(c.getValue()), icon: UserDataIcon.Joined },
        }),
    }),
  ]);
}
