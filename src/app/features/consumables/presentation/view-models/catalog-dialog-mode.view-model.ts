export const CatalogDialogMode = {
  Create: 'create',
  Edit: 'edit',
  Icon: 'icon',
  Archive: 'archive',
} as const;
export type CatalogDialogMode = (typeof CatalogDialogMode)[keyof typeof CatalogDialogMode];
export type CatalogDialogParams =
  | { readonly mode: typeof CatalogDialogMode.Create }
  | {
      readonly mode: Exclude<CatalogDialogMode, typeof CatalogDialogMode.Create>;
      readonly id: string;
    };
