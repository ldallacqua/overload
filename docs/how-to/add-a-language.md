# How to add a language

Example: Spanish (`es`).

1. Copy `src/i18n/locales/en.json` to `src/i18n/locales/es.json` and translate every value. Keep the keys and
   the `{{placeholders}}` exactly as they are. Plural keys use i18next suffixes (`_one`, `_other`, …) — add the
   forms the language needs.
2. Register it in [`src/i18n/index.ts`](../../src/i18n/index.ts):
   - import the JSON and add it to `resources`;
   - add `{ code: 'es', label: 'Español' }` to `LANGUAGES` (label in the language itself);
   - map browser codes in `toSupportedLanguage` (e.g. `es-*` → `es`).
3. Add it to `LOCALES` in [`src/i18n/locales.test.ts`](../../src/i18n/locales.test.ts).
4. Run `npm run check` and look at every screen at 375 px wide — longer words can overflow.
