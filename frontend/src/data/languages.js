export const languages = [
  {
    id: 'es',
    nameKey: 'languageNameEs',
    regionKey: 'languageRegionPy',
    code: 'ES',
    flag: '🇵🇾',
    htmlLang: 'es-PY',
    statusKey: 'statusMainLanguage',
  },
  {
    id: 'pt',
    nameKey: 'languageNamePt',
    regionKey: 'languageRegionBr',
    code: 'PT-BR',
    flag: '🇧🇷',
    htmlLang: 'pt-BR',
    statusKey: 'statusReady',
  },
  {
    id: 'en',
    nameKey: 'languageNameEn',
    regionKey: 'languageRegionInternational',
    code: 'EN',
    flag: '🇺🇸',
    htmlLang: 'en',
    statusKey: 'statusReady',
  },
]

export const getLanguageById = (id) =>
  languages.find((language) => language.id === id) || languages[0]
