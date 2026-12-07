# Dashboard UI and UX

Every new or changed Admin page, dialog and control must look and behave like the rest of the dashboard. Before editing, open the closest existing screen and inspect its shared components. Use the [Movies catalog](../../src/app/features/movies/presentation/pages/movies-page/movies-page.html) for list pages, the [media detail dialog](../../src/app/core/catalog/presentation/catalog-detail.html) for detail views and the [offer editor](../../src/app/features/consumables/presentation/components/offer-editor/offer-editor.html) for multi-section forms.

## Layout and spacing

| Surface | Convention                                                                                                                                                                                                                                                                              |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Page    | Let `DefaultLayout` supply the page gutter and scrolling area. Align the header, filters and content to the same edge. Catalogs use `CatalogWorkspace` and the shared panel gap between the header, filters and table.                                                                  |
| Form    | Use `FormSection` for related fields. Follow the editor’s `space-y-8` between sections and `gap-4` within field grids. Keep labels and errors close to their field. Inputs, selects and buttons in the same row use matching heights.                                                   |
| Dialog  | Use `ModalFrame` for the header, scroll region and inset. Pick a shared `ModalSize` when opening the dialog. Align title, content and actions to the same inset. Keep width stable when the language or loading state changes; limit it to the viewport and scroll long content inside. |
| Actions | Keep one primary action per task. In editor dialogs, stack primary and secondary actions at full width (`h-11 w-full`, `gap-3`). Use the compact variants for table and toolbar actions.                                                                                                |

Use the responsive spacing tokens defined in `src/styles.css`. Do not re-create these
rules with local `p-*` / `sm:p-*` combinations.

| Token             | Below `sm` | `sm` and wider | Use                                                              |
| ----------------- | ---------- | -------------- | ---------------------------------------------------------------- |
| `--layout-bar`    | 72 px      | 80 px          | Shared height for the toolbar and sidebar brand row              |
| `--layout-gutter` | 16 px      | 20 px          | Outer canvas, toolbar alignment and desktop sidebar clearance    |
| `--layout-panel`  | 16 px      | 20 px          | Top-level card inset and separation between independent surfaces |
| `--layout-gap`    | 12 px      | 12 px          | Closely related controls and compact cards                       |
| `--layout-detail` | 12 px      | 16 px          | Nested rows, compact boxes and toolbars                          |
| `--layout-dialog` | 20 px      | 28 px          | Standard modal shell inset; editors do not repeat it             |

For example, use `p-(--layout-panel)` on a standalone card and `gap-(--layout-panel)`
between independent sections. Use `gap-(--layout-gap)` for peer cards. Card headers and bodies separated by a divider share the same inset.
Loading and empty states should align with populated content. Keep controls, table cells and
full-bleed media on their appropriate density: standard dialogs receive one outer inset,
while full-bleed dialogs put it on their inner content only. Give each gutter one owner: when a container supplies padding, its children should not add a second inset. Preserve equal side padding and a visible bottom inset when a card expands. Prefer a heading and a list to nested cards or extra dividers. If a different layout solves a specific usability problem, explain the reason in the PR and extend the shared component when the pattern recurs.

## Visual reference and motion

Use the [overview](../../src/app/features/home/presentation/pages/home-page.html) and the Movies catalog as the visual references. Keep one continuous backdrop, the inset navigation rail, a matching fixed toolbar and a clear page title. Use the wider desktop sidebar with 44 px navigation rows and space between groups. Keep the collapsed rail and mobile drawer usable at short viewport heights.

- Use the shared Outfit type scale, light display headings, compact secondary text and Lucide icons. Keep the existing brand and API-provided media. Do not add decorative images or import assets from another Oundtrack project without explicit approval. Use theme gradients for the backdrop.
- Use `bg-glass` for panels over the canvas, `bg-tile` for small related surfaces and `bg-control` for inputs. Keep popovers, dialogs and pinned table cells opaque. Use `ember` and `glow` sparingly for emphasis. Preserve semantic status colors and readable focus rings. Dark is the initial theme; honor a saved light preference.
- Use `appReveal` for one-time entrances. Mark direct children with `data-reveal-item` for a short stagger. Reuse the shared GSAP lifecycle so offscreen sections wait for visibility, keyboard focus reveals controls immediately and reduced motion shows the final state. Keep local hover and overlay transitions in Tailwind and Spartan. Never tie data requests or interaction availability to animation completion.
- The shared content motion layer animates each visible label, value, control, image and icon, including late translations, table cells and overlays. Use semantic HTML. It sequences nearby items briefly on first visibility and keeps focused controls immediately readable. Do not stack another entrance on the same content. Keep GSAP for larger coordinated entrances, totals and charts.
- Bind `data-motion-open` to the active state of reusable hidden panels so their contents enter when opened. Mark rapidly changing text (playback, progress, timers) with `data-live-value` to animate its arrival only. Leave dragging, typing and seeking under direct user control. Verify reduced motion, including a preference change during an entrance.
- Check the dashboard at the reference size and at mobile widths, including a saved light theme, reduced motion, collapsed navigation, long translations, active overlays and an in-place refresh.

## Bento dashboards

Use a bento layout for new or substantially revised dashboard overviews and record summaries.
The dashboard shell provides an unframed scrolling canvas and page gutters, not a bordered
container around the whole page. The shell shares one responsive outer gutter between the
desktop sidebar, floating toolbar and page, while the mobile sidebar keeps the Spartan drawer.
Align the top edges of the rail and toolbar and center their controls on the same line. Keep both outside the scrolling canvas. The backdrop spans the entire viewport, including the area behind the rail and toolbar, in both themes. Anchor the account menu beside the outer rail, flush with its lower edge in both desktop states. On mobile keep the menu inside the drawer width. Use independent cards with responsive column spans and clear
separation between topics. Put the key value or next action first; group related secondary
information with typography and spacing before adding a divider or another surface.

Use the existing cards, buttons, tabs, badges and semantic color tokens. Color should mark a
meaningful difference (status, series or action) and never be the only way to distinguish it.
Keep tables for scan-heavy datasets and existing form components for editing. A chart should
describe recorded data and have readable labels; do not invent trends or show a chart for
missing data. Check narrow, medium and wide widths before shipping a bento layout.

## Alignment and visual rhythm

Use the same leading and trailing edges for page headers, controls and content. Align
titles and descriptions to one text column. Center icons and actions inside their controls
and use the same height for a filter input and its companion buttons. Use `PanelHeading`
for peer support-card headings. Give peer cards equal columns when they have the same
importance; reserve asymmetry for a genuinely featured panel. Keep text start-aligned
where users read and compare it.

## Components and visual language

- Reuse the [app UI components](../../src/app/shared/ui). Use `DataTable` and, where filters exist, `ListControls`; keep the same filters available on narrow screens. Reuse the row action menu, language tags and button variants. Wrap new Spartan primitives under `shared/ui` before using them in feature templates.
- Use **one visible corner** for panels, dialogs, tags, buttons, fields, menus, artwork and avatars: `rounded-md`. Use the matching directional utility only for joined edges. Inherit the radius on flush overlays. Never assign a separate radius by component type, introduce local radii or use pill shapes. Reserve `rounded-xs` for tiny marks and thin rails.
- The shared corner spans 0.875rem. Keep the short side of regular controls and tags at least twice that span (28 px at the default font size), otherwise the browser shrinks the curve. Browsers with native squircles draw the fourth-power curve. The fallback computes the circular radius that removes the same amount on the diagonal. Compare rendered corners together at the same zoom, including borders, focus rings and light mode.
- Derive the brand row and collapsed rail width from the logo plus two panel insets. Match the logo's top and left gaps. In audio cards use `AudioCardLayout` for both the player and its skeleton. Check the square play target against **all four** gaps: card top, leading edge, bottom and the start of the title. Centering it in a taller row is insufficient.
- Keep interactive elements semantic so they inherit the shared pointer cursor. Preserve text selection, context menus, resizing and dragging cursors. Disabled controls must stay inactive and show the disabled cursor when reachable. Check the cursor over icons and labels as well as the control itself.
- Use `ACTION_COLUMN` for a table's actions and center its trigger under the column heading. Keep focus visible and let Escape dismiss only the topmost menu or dialog.
- Use Tailwind utilities and semantic theme tokens for surfaces, text, borders, focus and destructive actions. Preserve the dashboard’s heading hierarchy, icon family, corner radii and shadows in both themes. Do not introduce feature-specific colors, arbitrary padding or a second style for an existing control.
- Do not add CSS/SCSS files or inline style blocks for ordinary styling. Dedicated CSS is reserved for behavior utilities cannot express, such as browser-specific audio slider pseudo-elements.

## Interaction and feedback

- Keep labels visible on forms, give icon buttons translated accessible names, and preserve keyboard focus when opening and closing dialogs. Link validation errors to their fields and focus the first invalid editable field on submit.
- Design loading, empty, error and success states alongside populated content. Use a shimmer shaped like the content for an initial load; keep existing data visible during refresh. Preserve input after a failed save, show a clear recovery action, and keep notifications above overlays.
- Use the shared shimmer for initial loads. It reserves space immediately, fades in only after 200 ms and honors reduced motion. Avoid stacking extra loading timers. Keep previous rows visible but inert while replacement data is pending; discard stale results when a request settles.
- Use `ImageUploadField` for artwork. The preview belongs inside the drop target or the selected attachment. Let the field width determine whether the preview sits beside or above its label.
- Confirm destructive changes, prevent duplicate submissions and keep progress visible until the operation finishes. For uploads, support keyboard browsing and drag and drop, use a dashed target, and replace it with a Spartan Attachment summary for a single selected file. Show inline errors and transfer progress; keep validation and upload logic outside the reusable presentation control.

## Before submitting a UI change

1. Compare the rendered result with the reference screen at desktop and narrow mobile widths. Check shared edges, spacing and control heights. Try the longest Italian or English label; actions must remain reachable without horizontal page scrolling.
2. Check both themes and complete the affected task with the keyboard. Verify focus visibility, legible contrast, validation, and focus restoration after cancel or success.
3. Exercise the affected loading, empty, error and success states. In the PR, name the reference screen and the scenarios actually checked; identify any state that could not be verified.
