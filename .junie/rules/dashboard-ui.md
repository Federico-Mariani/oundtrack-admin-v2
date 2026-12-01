# Dashboard UI and UX

Every new or changed Admin page, dialog and control must look and behave like the rest of the dashboard. Before editing, open the closest existing screen and inspect its shared components. Use the [Movies catalog](../../src/app/features/movies/presentation/pages/movies-page/movies-page.html) for list pages, the [media detail dialog](../../src/app/core/catalog/presentation/catalog-detail.html) for detail views and the [offer editor](../../src/app/features/consumables/presentation/components/offer-editor/offer-editor.html) for multi-section forms.

## Layout and spacing

| Surface | Convention                                                                                                                                                                                                                                         |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Page    | Let `DefaultLayout` supply the page gutter and scrolling area. Align the header, filters and content to the same edge. Catalogs use `PageHeader` and `gap-6` between the header and table.                                                         |
| Form    | Use `FormSection` for related fields. Follow the editor’s `space-y-8` between sections and `gap-4` within field grids. Keep labels and errors close to their field. Inputs, selects and buttons in the same row use matching heights.              |
| Dialog  | Use `ModalFrame`. For standard editor dialogs, start with `p-6 sm:p-8`. Align title, content and actions to the same inset. Keep width stable when the language or loading state changes; limit it to the viewport and scroll long content inside. |
| Actions | Keep one primary action per task. In editor dialogs, stack primary and secondary actions at full width (`h-11 w-full`, `gap-3`). Use the compact variants for table and toolbar actions.                                                           |

These values describe the reference layouts. Give each gutter one owner: when a container supplies padding, its children should not add a second inset. Preserve equal side padding and a visible bottom inset when a card expands. Prefer a heading and a list to nested cards or extra dividers. If a different layout solves a specific usability problem, explain the reason in the PR and extend the shared component when the pattern recurs.

## Components and visual language

- Reuse the [app UI components](../../src/app/shared/ui). Use `DataTable` and, where filters exist, `ListControls`; keep the same filters available on narrow screens. Reuse the row action menu, language tags and button variants. Wrap new Spartan primitives under `shared/ui` before using them in feature templates.
- Use Tailwind utilities and semantic theme tokens for surfaces, text, borders, focus and destructive actions. Preserve the dashboard’s heading hierarchy, icon family, corner radii and shadows in both themes. Do not introduce feature-specific colors, arbitrary padding or a second style for an existing control.
- Do not add CSS/SCSS files or inline style blocks for ordinary styling. Dedicated CSS is reserved for behavior utilities cannot express, such as browser-specific audio slider pseudo-elements.

## Interaction and feedback

- Keep labels visible on forms, give icon buttons translated accessible names, and preserve keyboard focus when opening and closing dialogs. Link validation errors to their fields and focus the first invalid editable field on submit.
- Design loading, empty, error and success states alongside populated content. Use a shimmer shaped like the content for an initial load; keep existing data visible during refresh. Preserve input after a failed save, show a clear recovery action, and keep notifications above overlays.
- Confirm destructive changes, prevent duplicate submissions and keep progress visible until the operation finishes. For uploads, support keyboard browsing and drag and drop, use a dashed target, and replace it with a Spartan Attachment summary for a single selected file. Show inline errors and transfer progress; keep validation and upload logic outside the reusable presentation control.

## Before submitting a UI change

1. Compare the rendered result with the reference screen at desktop and narrow mobile widths. Check shared edges, spacing and control heights. Try the longest Italian or English label; actions must remain reachable without horizontal page scrolling.
2. Check both themes and complete the affected task with the keyboard. Verify focus visibility, legible contrast, validation, and focus restoration after cancel or success.
3. Exercise the affected loading, empty, error and success states. In the PR, name the reference screen and the scenarios actually checked; identify any state that could not be verified.
