# Studio / Styles review

Reviewed 4 December 2026 against the 105-record library. The existing strengths are searchable colour/font metadata, explicit source links, contrast checks, comparisons and previews that distinguish measured values from substitutes. The next improvements should help people choose a suitable style and carry it into their project.

## Implemented in this change

- Add/remove Styles in My collection from cards and detail views, using the existing authenticated collection service.
- Show the existing board picker on saved resources, including Styles. Support multiple boards, exact record links and automatic membership removal when a resource is unsaved.
- Preserve the selected style in share URLs and sign-in/legal return state.
- Refresh board item names when their saved details arrive, instead of leaving placeholder IDs visible.
- Fix the comparison dialog’s bottom Close button, which previously required an individual record to be selected.
- Fetch every page of saved resources, show retryable load failures, prevent duplicate save requests and keep saved state isolated across account changes.

## Recommended follow-ups

| Priority | Improvement | Why it helps |
| --- | --- | --- |
| High | Add filters for free fonts, recorded spacing/type tokens, contrast results and saved styles. | Current filters cover source and category, but people also need to know which styles are ready to use in their project. Base each filter on recorded evidence, and describe missing values as unknown. |
| High | Keep Save, Copy CSS and Copy AI prompt visible in long detail views. | Source notes and measurements can make a record lengthy. A compact sticky action bar would avoid repeated scrolling; keep content and keyboard focus unobscured on mobile, and show copy/save feedback inside the dialog. |
| High | Put source type and checked date next to each group of values. | A brand guideline, a live-site measurement and a palette-site estimate can differ. The current record-wide checked date and source badge do not describe every field equally well. Reuse the existing provenance badges and measured dates. |
| Medium | Offer an explicit choice of documented brand palette or measured website UI when exporting. | `aiPrompt()` currently combines both sets of information. A selected basis would avoid conflicting colour roles and give users a clearer, shorter prompt. Preview the resulting prompt before copying. |
| Medium | Include an explicit font plan in CSS exports. | Current CSS exports cover colours and numeric tokens, while font choices live in the preview/prompt. Export the selected available family, fallback stack and required font-loading instructions, clearly distinguishing a substitute from the original. |
| Medium | Load preview fonts and record previews in smaller batches. | Opening Styles builds all records and requests a combined Google Fonts stylesheet for the library. Loading fonts for visible records or the opened detail should reduce startup work, especially on mobile. Measure before/after transfer and interaction timing. |
| Medium | Let users apply a palette to the existing Colour ramps and Typography tools. | This gives people a practical next step: adapt colours and check contrast rather than copy a brand palette unchanged. Preserve the original reference and label the edited version. |

These follow-ups are suggestions, not changes included in this pull request. No external brand information was re-researched during this application review.
