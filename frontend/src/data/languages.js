export const languages = [
  {
    id: 'es',
    name: 'Español',
    region: 'Paraguay',
    code: 'ES',
    flag: '🇵🇾',
    htmlLang: 'es-PY',
    status: 'Idioma principal',
  },
  {
    id: 'pt',
    name: 'Português (Brasil)',
    region: 'Brasil',
    code: 'PT-BR',
    flag: '🇧🇷',
    htmlLang: 'pt-BR',
    status: 'Estructura preparada',
  },
  {
    id: 'en',
    name: 'English',
    region: 'Internacional',
    code: 'EN',
    flag: '🇺🇸',
    htmlLang: 'en',
    status: 'Estructura preparada',
  },
]

export const getLanguageById = (id) =>
  languages.find((language) => language.id === id) || languages[0]
