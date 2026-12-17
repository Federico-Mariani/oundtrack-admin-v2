# Dashboard UI and UX

These rules apply to **every visible change** in Oundtrack Admin, including small fixes, refactors,
shared primitives, translated copy and asynchronous states. A change is ready only after checking
the rendered result. Apply the same standard without waiting for a separate design request.

Before editing, open the closest existing screen and inspect its shared components. Use the
[overview](../../src/app/features/home/presentation/pages/home-page.html),
[Movies catalog](../../src/app/features/movies/presentation/pages/movies-page/movies-page.html),
[media detail](../../src/app/core/catalog/presentation/catalog-detail.html) and
[offer editor](../../src/app/features/consumables/presentation/components/offer-editor/offer-editor.html)
as references. Follow an explicit design supplied for the task. Preserve product content, behavior
and branding unless the task changes them.

## Shared components and themes

- Start with the [app UI components](../../src/app/shared/ui). Expose new Spartan primitives through
  reusable app components. When a pattern recurs, fix the shared implementation and check its other
  callers. Do not copy markup or build a parallel visual variant per feature.
- Use Tailwind utilities and the [shared tokens](../../src/styles.css). Do not add CSS or SCSS files,
  inline style blocks or hardcoded values for ordinary styling. If utilities cannot express a required
  behavior, isolate the smallest necessary rule in the shared styling layer and explain why in the PR.
- Use the Outfit scale, light display headings, readable secondary text and Lucide icons. Preserve the
  visual hierarchy, shadows and restrained warm accents. Use semantic tokens such as `bg-glass`,
  `bg-tile` and `bg-control`. Keep popovers, scrolled dialog headers and pinned cells legible over content.
- Support light and dark themes equally, including focus, selection, disabled states, charts and overlays.
  Honor the saved preference. Pair status colors with text or an accessible indicator.
- Lead record summaries with the name and a readable secondary identifier. Group statuses, versions
  and classifications in [MetadataTag](../../src/app/shared/ui/metadata-tag/metadata-tag.ts) when
  they help scanning. Pair a short translated label with an icon and a restrained semantic tone.
  Define each value's appearance once and reuse it across tables and dialogs. Keep technical values
  neutral and let long names, codes and tag groups wrap without clipping.
- Use existing branding and record media. Do not add decorative imagery or borrow assets from other
  Oundtrack projects without explicit approval. Provide a stable fallback for missing or failed media.

## Spacing and alignment

Use these responsive tokens directly. Pixel values describe the current result at the default font
size; do not duplicate them in feature templates.

| Token             | Below `sm` | From `sm` | Purpose                                             |
| ----------------- | ---------: | --------: | --------------------------------------------------- |
| `--layout-gutter` |      16 px |     20 px | Outer canvas, toolbar and desktop rail clearance    |
| `--layout-panel`  |      16 px |     20 px | Card padding and space between independent sections |
| `--layout-detail` |      12 px |     16 px | Related rows, nested content and compact toolbars   |
| `--layout-gap`    |      12 px |     12 px | Closely related controls                            |
| `--layout-dialog` |      20 px |     28 px | Dialog content and header inset                     |
| `--brand-size`    |      40 px |     40 px | Square sidebar logo                                 |
| `--layout-bar`    |      72 px |     80 px | Logo plus two panel insets; also the toolbar height |

- Give each gap one owner. For example, use `p-(--layout-panel)` inside a card and
  `gap-(--layout-panel)` between cards. Never add a second inset to already padded content.
- Align titles, descriptions, filters, actions and content to common edges. Match the heights of adjacent
  fields and buttons. Center icons inside their targets. Measure all relevant sides from the inside of
  the border, including the space before the next item. Recheck the bottom inset after expansion.
- Give peer cards equal column widths and the same top and bottom edges in every grid row.
  Align headings, corresponding inputs and actions inside them too. Use shared grid tracks for
  corresponding rows (for example, paired `FormSection` groups in the offer editor), so wrapping
  copy or a validation error moves the next row in both panels. Do not hardcode text heights, clip
  descriptions or pad the shorter panel with empty placeholders. Stack before columns get crowded.
- Separate sections with headings and whitespace. Prefer direct lists to cards inside cards or repeated
  dividers. Use `PanelHeading` for peer headings. Keep text start-aligned for scanning.
- Use a responsive bento grid for overviews and record summaries. Give peer cards equal weight, reserve
  larger spans for primary information and show recorded values or an explicit empty state in charts.

## One corner profile

Use `rounded-md` for cards, tags, buttons, inputs, dialogs, menus, thumbnails and avatars. Use its
directional variants for joined edges and inherit the radius on flush layers. Reserve `rounded-xs` for
tiny marks and thin rails. Do not use `rounded-full`, pills, per-feature radii or a different curve
for each component type.

The visible curve is the acceptance criterion. The shared `--corner-span` is 0.875rem. Keep the
short side of regular tags and controls at least twice that span (28 px by default), otherwise the
browser can shrink the curve. Native squircle corners use the full span. The circular fallback matches
the diagonal inset with `span × (1 − 2^(-1/4)) / (1 − 2^(-1/2))`. Keep that calculation centralized.
Compare a rendered card, tag and button at the same zoom, including borders, focus rings and clipping.

## Navigation, records and dialogs

- [DefaultLayout](../../src/app/presentation/layouts/default-layout/default-layout.html) fills the viewport.
  Keep one continuous backdrop behind the rail, toolbar and scrolling canvas. Only the main content
  scrolls during page navigation. Align the top edges and vertical centers of the brand row and toolbar.
- Keep the [sidebar](../../src/app/presentation/ui/sidebar/sidebar.html) spacious, with 44 px navigation
  rows and distinct groups. Match the logo's top, leading and bottom insets to `--layout-panel`.
  Center it in the collapsed rail. Prefer direct icon links. A parent only expands its group; only the
  current destination is active.
- The account trigger has no extra chevron or hover highlight. Keep visible keyboard focus. Open its menu
  beside the rail, aligned with the lower edge in both desktop states. Keep it inside the mobile drawer.
- Use `CatalogWorkspace`, `ListControls` and [DataTable](../../src/app/shared/ui/data-table/data-table.html).
  Keep filters and row actions reachable on narrow screens. Center the trigger under `ACTION_COLUMN`.
  Reuse language tags. Open creation dialogs from the catalog header. Preserve filters and detail links.
- Match the [player avatar](../../src/app/features/users/presentation/components/player-record-header/player-record-header.html)
  to the height of the adjacent label, name and email as a group. Keep it square and allow long names
  and actions to wrap without overlap.
- Use [ModalFrame](../../src/app/shared/ui/modal/modal-frame.ts) and a shared `ModalSize`. Keep width
  stable across language, tab and loading changes. Constrain height to the viewport. Align leading
  controls, refresh, close and body to one inset. Preserve space below the header while scrolling.
- In media details, extend the soft 16:9 backdrop behind the controls. Fade the lower edge gradually;
  avoid a hard band across the image. Apply the body inset once inside the full-width artwork.
  Use full-width tabs above their content, labeled tag groups and readable metadata.
- Group related fields with `FormSection`. Keep persistent labels, hints and field errors together.
  Use one prominent primary action. Give editor actions generous width and equal heights
  (`h-11 w-full`, `gap-3`). Stack on narrow layouts; keep paired actions balanced in wide editors.
- Use [ImageUploadField](../../src/app/shared/ui/image-upload-field/image-upload-field.html) for artwork.
  Integrate the current preview into the dashed drop target. For a single file, replace the target with
  a Spartan Attachment on selection. Align preview and details side by side or stack them symmetrically
  when narrow. Support keyboard selection, drag and drop, validation, removal, progress and retry.
- Use [AudioCardLayout](../../src/app/shared/ui/audio-card/audio-card-layout.ts) for both the player and
  its skeleton. The square play target spans the title and timeline. Match **all four gaps** to
  `--layout-detail`: top, leading edge, bottom and distance to the title. Keep the full seek rail,
  elapsed portion, thumb and duration distinct in both themes. Collapse secondary actions on narrow cards.

## Motion applies to individual content

Every visible component and its meaningful contents must participate. Animating only the page,
dialog, table or card is insufficient. Check titles, descriptions, labels, values, cells, tags, icons,
artwork, fields, actions, feedback and content inserted after a request or translation resolves.

- Use semantic markup and the [shared motion layer](../../src/app/shared/ui/motion). It covers the app
  and overlays. If a reusable element is missed, extend shared coverage. Avoid duplicate animations,
  per-feature observers, per-item timers and new animation libraries for existing effects.
- Reveal related content in reading order when it becomes visible. Keep motion subtle: a short fade,
  slight lift, gentle heading focus or icon scale. The shared defaults are 300 ms for entry, 160 ms
  for updates and a bounded stagger. Long lists must not make the last row wait for every earlier row.
- Use `appReveal` and `data-reveal-item` for coordinated GSAP entrances, charts and totals. Keep local
  interaction transitions in Tailwind or Spartan. Animate only the properties that change. Opening,
  closing, expanding, switching tabs and changing theme must feel continuous.
- Bind `data-motion-open` on retained panels to reveal their contents on activation. Use
  `data-live-value` for timers, playback, uploads and timeline readouts: animate entry once, then
  update directly. Preserve mounted content during ordinary refreshes. Never restart an entire view
  because a value changed. Do not disable motion across a feature to work around a local issue.
- Keep typing, dragging, seeking, scrolling and focus immediate. Never wait for animation completion
  before making a request or enabling interaction. Respect `prefers-reduced-motion`, including changes
  mid-animation. Reveal focused controls immediately and leave content readable if motion is unavailable.

## Loading, interaction and feedback

- Reserve the final geometry immediately. Use the shared shimmer for initial loads only, matching the
  actual controls, rows and insets. Its 200 ms delay avoids flashes on fast responses. Do not add a
  second timer, overlay another entrance or force a minimum wait. Avoid layout jumps when data arrives.
- Keep existing content visible during refresh. Use a discreet progress indicator, make stale table
  actions inert and reconcile rows when the request settles. Refresh after a mutation or explicit reload;
  closing an unchanged child dialog must not reload its parent or reset scroll, selection or playback.
- Cover empty, partial, failed and successful states. Preserve entered values on failure, associate
  errors with fields and focus the first invalid editable control. Show translated success and error
  notifications above overlays. Prevent duplicate submissions and keep pending feedback through the
  entire operation, including confirmation or navigation. Confirm destructive actions.
- Use semantic controls, translated accessible names and visible focus. Check the pointer over labels
  and icons as well as buttons. Preserve text, resize, context, grab and disabled cursors where appropriate.
  Keep disabled controls inactive. Restore focus after dismissal. Escape must affect only the topmost
  dismissible overlay.

## Before submitting a UI change

Perform the applicable checks in the running app. Repeat them for representative callers of any
changed shared component. A class name, static screenshot or passing build alone cannot verify motion.

1. Compare with the reference at narrow mobile (include 320 px), intermediate and desktop widths.
   Check short viewports, long Italian and English text, both themes, the collapsed rail and mobile drawer
   where applicable. Keep scrolling local to the intended surface.
2. Measure gaps and alignment, including peer card bounds and control baselines before and after
   a validation error. Compare actual corners and focus outlines. For shared geometry changes,
   check Chromium and Firefox, including the native curve and fallback where available.
3. Watch first entry, scrolling into view, delayed content, tab changes and reopening. Verify individual
   elements, smooth expansion, keyboard focus and reduced motion. Try fast and slow responses, refresh,
   cancellation, errors and retry. Check for clipping, flashes, repeated entrances and stale actions.
4. Complete the affected flow with keyboard and pointer. Check feedback, disabled states, focus return
   and nested overlays. Test touch-sized layouts for drag, file selection or playback when affected.
5. In the English PR, identify the reference, reused components, tested scenarios and observed results.
   Include measurements for spacing changes and describe the motion sequence or provide a sanitized
   recording. Explain any necessary exception and list unverified checks. Do not mark a failed or
   unverified visual requirement as passed. Update this guide when a shared convention changes.
