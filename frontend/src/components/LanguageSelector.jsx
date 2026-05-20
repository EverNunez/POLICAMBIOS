import { Globe2 } from 'lucide-react'
import useLanguage from '../hooks/useLanguage'

function LanguageSelector({ compact = false }) {
  const { language, languages, setLanguage, t } = useLanguage()

  return (
    <label className="grid gap-2">
      {!compact && (
        <span className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-[0.16em] text-[#A7EBF2]">
          <Globe2 size={15} />
          {t('languages')}
        </span>
      )}
      <select
        value={language.id}
        onChange={(event) => setLanguage(event.target.value)}
        className="rounded-2xl border border-[#A7EBF2]/22 bg-[#011C40]/80 px-4 py-3 text-sm font-bold text-white outline-none transition focus:border-[#A7EBF2] focus:ring-2 focus:ring-[#A7EBF2]/20"
        aria-label={t('selectLanguage')}
      >
        {languages.map((item) => (
          <option key={item.id} value={item.id}>
            {item.flag} {t(item.nameKey)}
          </option>
        ))}
      </select>
      {!compact && (
        <span className="text-xs leading-5 text-slate-300">
          {t('selectedLanguage')}: {t(language.nameKey)}. {t('fullTranslationReady')}
        </span>
      )}
    </label>
  )
}

export default LanguageSelector
