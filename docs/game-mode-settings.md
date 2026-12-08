# Game mode settings

In the Admin sidebar, open **Game settings → Game modes**. Choose a mode and edit its number
of rounds, hints per round, response time, base points and text-similarity threshold.
Save the draft and confirm the change. The new rules apply only to sessions created after
the save; sessions already created retain their existing settings.

Maximum points is the mode's default base score. The global base-score override in
**Scoring and XP**, when enabled, takes precedence. Global time bonuses remain separate.

Every save uses the published revision for the selected mode. A conflicting save preserves the
draft. Select **Reload** to keep local edits and incorporate unrelated server changes.
If the same fields changed locally and on the server, review the affected fields before
explicitly keeping the local values or resetting the draft.

This page requires a compatible API build providing authenticated
`GET /api/v2/admin/game-modes` and `PUT /api/v2/admin/game-modes/:id` routes.
