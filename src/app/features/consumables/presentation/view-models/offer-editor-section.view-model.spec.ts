import {
  firstInvalidOfferSection,
  OfferEditorSection,
  offerSectionForField,
} from './offer-editor-section.view-model';

describe('Offer editor navigation', () => {
  it('routes local and API field errors to the same section', () => {
    expect(offerSectionForField('program.cues.0.timeline')).toBe(OfferEditorSection.Studio);
    expect(offerSectionForField('program')).toBe(OfferEditorSection.Studio);
    expect(offerSectionForField('translations.1.name')).toBe(OfferEditorSection.Languages);
    expect(offerSectionForField('englishDescription')).toBe(OfferEditorSection.Languages);
    expect(offerSectionForField('coinPrice')).toBe(OfferEditorSection.Offer);
  });
  it('keeps focus in the current section if it already has an error', () => {
    expect(firstInvalidOfferSection(['program', 'code'], OfferEditorSection.Offer)).toBe(
      OfferEditorSection.Offer,
    );
    expect(firstInvalidOfferSection(['englishName'], OfferEditorSection.Studio)).toBe(
      OfferEditorSection.Languages,
    );
    expect(firstInvalidOfferSection([], OfferEditorSection.Studio)).toBeUndefined();
  });
});
