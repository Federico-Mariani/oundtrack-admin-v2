import { type ColumnDef, createColumnHelper, flexRenderComponent } from '@tanstack/angular-table';
import type { DataTableFeatures } from '@shared/ui/data-table/data-table-features';
import type { PlayerAccount } from '../../../domain/models/player-account.model';
import { UserIdentityCell } from '../../components/user-identity-cell/user-identity-cell';
import { UserDataCell, UserDataIcon } from '../../components/user-data-cell/user-data-cell';
import { UserActionsCell } from '../../components/user-actions-cell/user-actions-cell';
import { EmailVerificationBadge } from '../../components/email-verification-badge/email-verification-badge';
import type { UsersTableLabels } from './users-table-labels';

const helper = createColumnHelper<DataTableFeatures, PlayerAccount>();

export const USERS_ACTIONS_COLUMN = 'actions';

export function usersTableColumns(
  labels: UsersTableLabels,
  locale: string,
): Array<ColumnDef<DataTableFeatures, PlayerAccount>> {
  const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium' });
  return helper.columns([
    helper.accessor('fullUsername', {
      header: labels.username,
      size: 220,
      minSize: 160,
      enableHiding: false,
      cell: (c) => {
        const player = c.row.original;
        return flexRenderComponent(UserIdentityCell, {
          inputs: {
            avatarUrl: player.avatarUrl ?? null,
            username: player.fullUsername ?? labels.noUsername,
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
      minSize: 154,
      cell: (c) =>
        flexRenderComponent(EmailVerificationBadge, {
          inputs: {
            label: c.getValue() ? labels.verified : labels.unverified,
            verified: c.getValue(),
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
    helper.display({
      id: USERS_ACTIONS_COLUMN,
      header: labels.actions,
      size: 112,
      minSize: 112,
      maxSize: 112,
      enableHiding: false,
      enableResizing: false,
      cell: ({ row }) =>
        flexRenderComponent(UserActionsCell, {
          inputs: {
            id: row.original.id,
            label: labels.openShort,
            accessibleLabel: `${labels.open}: ${row.original.fullUsername ?? row.original.email}`,
          },
        }),
    }),
  ]);
}
