export const OfferEditorSection = {
  Studio: 'studio',
  Offer: 'offer',
  Languages: 'languages',
} as const;

export type OfferEditorSection = (typeof OfferEditorSection)[keyof typeof OfferEditorSection];

export function offerSectionForField(field: string): OfferEditorSection {
  const head = field.split('.')[0];
  if (head === 'program') return OfferEditorSection.Studio;
  if (head === 'translations' || head.startsWith('english') || head.startsWith('italian'))
    return OfferEditorSection.Languages;
  return OfferEditorSection.Offer;
}

export function firstInvalidOfferSection(
  fields: ReadonlyArray<string>,
  active: OfferEditorSection,
): OfferEditorSection | undefined {
  const sections = fields.map(offerSectionForField);
  return sections.includes(active)
    ? active
    : Object.values(OfferEditorSection).find((section) => sections.includes(section));
}
