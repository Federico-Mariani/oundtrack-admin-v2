# Player support

Use **Players and profiles → Manage users** to find an account by ID, full handle, or the start of an email or
username. Filter by email verification and select **Open** in the **Actions** column.
The avatar also appears at the top of the player record; a neutral placeholder is shown if no
image is available. The detail route contains the user UUID only; it does not put emails in the URL or in Store DevTools snapshots.

- **Profile:** confirm the username, email verification, registration date, and user ID. Lives show
  the last persisted balance, the regeneration cap, and the next scheduled life separately. This is not a balance editor. If a player with a
  username has no unused change, select **Allow a username change**, then confirm. They choose the
  new username in the app. A failed request can be retried without granting twice; the event history
  shows the operation and its operator.
- **Game & activity:** compare ranked and friendly statistics, inspect XP and level, and browse
  [complete server-recorded histories](player-activity-history.md) for online matches, solo
  sessions, and username events. Copy match or player session IDs when investigating an interruption.
- **Coins and consumables:** compare the balance and ledger directly in the player's record and
  inspect inventory, coin movements, and purchases. Select **Review refund** on an eligible
  coin purchase to review the original order in place. The refund is sent only after confirmation
  and the server checks eligibility again. The dialog shows the refund receipt; the wallet,
  inventory, movements, and purchases refresh when it closes. A failed or unmatched wallet check
  blocks refund confirmation. If the network drops, retrying in the same browser session reuses
  the same request reference.

The feature does not change emails, mark them verified, adjust balances/XP/lives, impersonate users,
or delete accounts. Those are not recovery shortcuts.

## Admin access

The dashboard requires the existing `admin` role. It checks the roles returned by
`GET /auth/me` before storing a new dashboard session or opening a protected route
with a saved session. Confirm that at least one authorized operator already has the
role before publishing the dashboard. Standard game accounts can still sign in to
the game; no roles are granted by the dashboard.

Admin-only API operations independently check the current roles on each request.
Removing the role does not require waiting for a previously issued token to expire.

## Avatar troubleshooting

If a locally served Admin shows placeholders for all players, check which API its
development configuration points to. The Users search rows and detail account need
`avatarUrl` from the companion API. A missing field suggests an older API. A null value
means the player has no usable assigned avatar or the API could not sign the image.
For a non-null value, check the image request's status in the browser. Do not copy
signed URLs into tickets or logs.

## Deployment

Follow the [companion API rollout](https://github.com/Federico-Mariani/oundtrack-api-v2/pull/61):
apply `Migration1796340000000`, start and verify the new API and worker, then publish the Admin build.
