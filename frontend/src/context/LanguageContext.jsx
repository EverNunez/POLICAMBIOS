import { useEffect, useMemo, useState } from 'react'
import { getLanguageById, languages } from '../data/languages'
import { translations } from '../i18n/translations'
import LanguageContext from './languageStore'

function getStoredLanguage() {
  if (typeof window === 'undefined') {
    return languages[0]
  }

  const stored =
    window.localStorage.getItem('language') ||
    window.localStorage.getItem('policambios-language')

  return getLanguageById(stored === 'pt-BR' ? 'pt' : stored)
}

function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(getStoredLanguage)

  const setLanguage = (languageId) => {
    setLanguageState(getLanguageById(languageId))
  }

  useEffect(() => {
    document.documentElement.lang = language.htmlLang
    window.localStorage.setItem('language', language.id)
    window.localStorage.setItem('policambios-language', language.id)
  }, [language])

  const value = useMemo(
    () => ({
      language,
      languages,
      setLanguage,
      t: (key, params = {}) => {
        const value =
          translations[language.id]?.[key] ??
          translations.es[key] ??
          params.fallback ??
          key

        if (typeof value === 'function') {
          return value(params)
        }

        return String(value).replace(/\{(\w+)\}/g, (_, paramKey) =>
          params[paramKey] ?? `{${paramKey}}`,
        )
      },
    }),
    [language],
  )

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  )
}

export { LanguageProvider }
