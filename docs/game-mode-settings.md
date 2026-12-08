# Game mode settings

In the Admin sidebar, open **Game settings → Game modes**. Choose **Create mode** to
enter game rules and localized information. Choose **Italian** or **English** to edit one
language at a time. Switching languages keeps both drafts and their selected images until you
save. Each language has its own name, optional description, and optional image. Supply a
name for at least one language and for any language with a selected image or a description.
Images may be PNG, JPEG, or WebP
and must not exceed 10 MiB. The editor previews the image before saving.

To edit a mode, choose it from the picker and change its rules or localized information.
If another language has an invalid field, submitting opens that language and focuses the field.
An unchanged language and its image are retained. **Remove saved image** stages removal
for only the selected language; undo the removal before saving if needed. Uploads
finish before one versioned update applies the content and rules together. A failed
upload does not change the mode. Creating another mode does not discard an edit draft.

New sessions use the new rules; already created sessions retain their settings. The
global base-score override in **Scoring and XP**, when enabled, takes precedence over
maximum base points. Global time bonuses remain separate.

Existing numeric text-similarity overrides are retained unless you choose **Clear legacy threshold**
and save. Clearing an override restores the ordinary fallback. The editor does not accept a new
threshold value.

Every save uses the published revision. A conflict preserves the draft. Select **Reload** to
incorporate unrelated server changes and review overlaps before keeping local values or resetting.

Deploy the matching Admin API and its game mode image upload endpoint before this version.
The storage bucket must allow signed PUT requests from the Admin origin.
