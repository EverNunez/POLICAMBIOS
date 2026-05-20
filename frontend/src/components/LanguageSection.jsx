import { CheckCircle2, Globe2 } from 'lucide-react'
import useLanguage from '../hooks/useLanguage'
import SectionTitle from './SectionTitle'
import LanguageSelector from './LanguageSelector'

function LanguageSection() {
  const { language, languages, t } = useLanguage()

  return (
    <div>
      <SectionTitle
        eyebrow={t('availableLanguages')}
        title={t('languageRegionalTitle')}
        description={t('languageRegionalDescription')}
      />

      <div className="mt-8 surface-card p-5">
        <LanguageSelector />
      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {languages.map((item) => (
          <article
            key={item.id}
            className="surface-card interactive-card flex items-center gap-4 p-5"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#A7EBF2]/12 text-4xl ring-1 ring-[#A7EBF2]/20">
              {item.flag}
            </span>
            <div>
              <p className="text-xl font-black text-white">{t(item.nameKey)}</p>
              <p className="mt-1 text-sm text-slate-300">
                {t('countryRegion')}: {t(item.regionKey)}
              </p>
              <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#54ACBF]/16 px-3 py-1 text-xs font-black uppercase tracking-[0.16em] text-[#A7EBF2]">
                <Globe2 size={14} />
                {item.code}
              </p>
              <p className="mt-2 inline-flex items-center gap-2 text-xs font-semibold text-slate-300">
                <CheckCircle2 size={14} />
                {t(item.statusKey)}
              </p>
            </div>
          </article>
        ))}
      </div>

      <p className="mt-5 rounded-2xl border border-[#A7EBF2]/16 bg-[#A7EBF2]/8 px-4 py-3 text-sm text-[#DFFBFF]">
        {t('selectedLanguage')}: <strong>{t(language.nameKey)}</strong>.{' '}
        {t('fullTranslationReady')}
      </p>
    </div>
  )
}

export default LanguageSection
