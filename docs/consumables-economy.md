# Consumables and coin operations

The **Economy** sidebar group exposes the administrative endpoints introduced by [Oundtrack API PR #57](https://github.com/Federico-Mariani/oundtrack-api-v2/pull/57). Deploy that API and its migrations before enabling this Admin release. The API base in the environment must include the version prefix (for example, `/api/v2`). All API calls use the existing authenticated admin session.

| Screen or action        | API contract                                                                                                                      |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Catalog and row details | `GET /admin/consumables`, `GET /admin/consumables/:id`                                                                            |
| Effect settings         | `GET /admin/consumables/effect-types`                                                                                             |
| Create or edit an offer | `POST /admin/consumables`, `PATCH /admin/consumables/:id`                                                                         |
| Archive an offer        | `DELETE /admin/consumables/:id?version=N`                                                                                         |
| Add or replace the icon | `POST /admin/consumables/:id/icon/uploads`, signed storage PUT, then `POST /admin/consumables/:id/icon/uploads/:uploadId/confirm` |
| Detach the icon         | `DELETE /admin/consumables/:id/icon?version=N`                                                                                    |
| Refund a full receipt   | `POST /admin/consumables/purchases/:orderId/refund`                                                                               |
| Reconcile a wallet      | `GET /admin/economy/users/:userId/reconciliation`                                                                                 |

Open **Consumables** to search by code, name or ID, filter by state, or create an offer. On narrow screens, open the filter button next to search; changes apply immediately. Each row’s action menu identifies its offer by name. The editor uses the registry’s defaults and duration bounds. English is required; removing both Italian fields removes that translation. Translation changes replace the full list. Code and effect type are immutable. Timestamps are edited in the operator’s local time zone and converted to ISO instants; removing a bound sends an explicit null. No-op edits are not submitted. Archiving is a separate, permanent action; previously acquired units remain usable.

Every edit, archival and icon detachment uses the version the operator actually viewed. After a conflict the draft stays visible. The operator must explicitly discard it and load the current item before another write. Creating an offer and attaching an icon are separate actions so a transfer failure does not repeat the creation.

Select **Manage icon** from the row menu. The file must be a single valid PNG or WebP of at most 2 MiB. An upload uses the exact byte size and every signed header, bypassing Admin interceptors for the storage request. The bucket must allow PUT from the Admin origin with `Content-Type` and `If-None-Match`. The catalog returns a storage key, not a public image URL. A transient failure after the PUT can retry confirmation without another file transfer. An expired or conflicting intent requires a fresh upload.

**Coin operations** accepts a user ID for a read-only reconciliation or the original order ID for a refund. There is no administrative order search or manual balance adjustment in this API. A mismatch shows the wallet balance, latest ledger balance and ledger sum; mutations are blocked by the backend. A refund requires explicit confirmation, applies to the whole receipt, and returns the original unit price, quantity, total and resulting balance. The API checks that the original units remain available. A UUIDv4 is retained per administrator and order in session storage: retry from the same tab, including after reload. If a key cannot be stored, no refund is sent.
