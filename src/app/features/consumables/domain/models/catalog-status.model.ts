export const CatalogStatus = { Draft: 'draft', Active: 'active', Archived: 'archived' } as const;
export type CatalogStatus = (typeof CatalogStatus)[keyof typeof CatalogStatus];
export function editableStatuses(current?: CatalogStatus): ReadonlyArray<CatalogStatus> {
  return current === CatalogStatus.Archived
    ? [CatalogStatus.Archived]
    : current === CatalogStatus.Active
      ? [CatalogStatus.Active]
      : [CatalogStatus.Draft, CatalogStatus.Active];
}
