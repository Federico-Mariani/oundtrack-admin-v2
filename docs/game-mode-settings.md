# Game mode settings

In the Admin sidebar, open **Game settings → Game modes**. Choose **Create mode** to
enter a name, language, optional description, number of rounds, hints per round, response
time and maximum base points. A new mode has no text-similarity override. After creation,
the new mode is available in the picker. If you already have an unsaved edit, it stays active.

Choose an existing mode to update its rule settings. New sessions use the new values; already
created sessions retain their settings. The global base-score override in **Scoring and XP**,
when enabled, takes precedence over maximum base points. Global time bonuses remain separate.

Existing numeric text-similarity overrides are retained unless you choose **Clear legacy threshold**
and save. Clearing an override restores the ordinary fallback. The editor does not accept a new
threshold value.

Every save uses the published revision. A conflict preserves the draft. Select **Reload** to
keep local edits and incorporate unrelated server changes. If the same fields changed locally
and on the server, review them before explicitly keeping local values or resetting the draft.

This page requires a compatible API build providing authenticated
`GET /api/v2/admin/game-modes`, `POST /api/v2/admin/game-modes`, and
`PUT /api/v2/admin/game-modes/:id` routes.
