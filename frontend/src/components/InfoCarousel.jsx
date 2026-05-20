import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Calculator,
  ChevronLeft,
  ChevronRight,
  Landmark,
  MapPinned,
  Trophy,
} from 'lucide-react'
import useLanguage from '../hooks/useLanguage'


const slides = [
  {
    titleKey: 'carouselQuotesTitle',
    textKey: 'carouselQuotesText',
    metricKey: 'carouselQuotesMetric',
    icon: Landmark,
  },
  {
    titleKey: 'carouselBestTitle',
    textKey: 'carouselBestText',
    metricKey: 'carouselBestMetric',
    icon: Trophy,
  },
  {
    titleKey: 'carouselCalculatorTitle',
    textKey: 'carouselCalculatorText',
    metricKey: 'carouselCalculatorMetric',
    icon: Calculator,
  },
  {
    titleKey: 'carouselPlacesTitle',
    textKey: 'carouselPlacesText',
    metricKey: 'carouselPlacesMetric',
    icon: MapPinned,
  },
]


function InfoCarousel() {
  const { t } = useLanguage()
  const [active, setActive] = useState(0)
  const slide = slides[active]
  const Icon = slide.icon

  useEffect(() => {
    const interval = window.setInterval(() => {
      setActive((value) => (value + 1) % slides.length)
    }, 4600)

    return () => window.clearInterval(interval)
  }, [])

  const goTo = (direction) => {
    setActive((value) => {
      if (direction === 'next') {
        return (value + 1) % slides.length
      }

      return value === 0 ? slides.length - 1 : value - 1
    })
  }

  return (
    <div className="surface-card p-5 sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#A7EBF2]">
            {t('quickGuide')}
          </p>
          <p className="mt-2 text-sm text-slate-300">
            {t('projectMainConcepts')}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            className="icon-button"
            onClick={() => goTo('prev')}
            aria-label={t('previous')}
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            className="icon-button"
            onClick={() => goTo('next')}
            aria-label={t('next')}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_0.72fr]">
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.titleKey}
            initial={{ opacity: 0, x: 26 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.34, ease: 'easeOut' }}
            className="min-h-[15rem] rounded-3xl border border-white/10 bg-white/[0.055] p-6"
          >
            <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#A7EBF2] to-[#54ACBF] text-[#011C40] shadow-lg shadow-[#54ACBF]/20">
              <Icon size={30} />
            </span>
            <p className="mt-7 text-sm font-black uppercase tracking-[0.18em] text-[#A7EBF2]">
              {t(slide.metricKey)}
            </p>
            <h3 className="mt-3 text-3xl font-black text-white">
              {t(slide.titleKey)}
            </h3>
            <p className="mt-4 max-w-xl text-base leading-7 text-slate-300">
              {t(slide.textKey)}
            </p>
          </motion.div>
        </AnimatePresence>

        <div className="grid gap-3">
          {slides.map((item, index) => {
            const ActiveIcon = item.icon
            const isActive = index === active

            return (
              <button
                key={item.titleKey}
                type="button"
                className={`flex items-center gap-3 rounded-2xl border p-3 text-left ${
                  isActive
                    ? 'border-[#A7EBF2]/50 bg-[#A7EBF2]/14'
                    : 'border-white/10 bg-white/[0.035] hover:bg-white/[0.07]'
                }`}
                onClick={() => setActive(index)}
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    isActive
                      ? 'bg-[#A7EBF2] text-[#011C40]'
                      : 'bg-white/8 text-[#A7EBF2]'
                  }`}
                >
                  <ActiveIcon size={19} />
                </span>
                <span>
                  <span className="block text-sm font-black text-white">
                    {t(item.titleKey)}
                  </span>
                  <span className="mt-1 block text-xs text-slate-400">
                    {t(item.metricKey)}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="mt-6 flex gap-2">
        {slides.map((item, index) => (
          <button
            key={item.titleKey}
            type="button"
            className={`h-2 rounded-full transition-all ${
              index === active ? 'w-12 bg-[#A7EBF2]' : 'w-2 bg-white/25'
            }`}
            onClick={() => setActive(index)}
            aria-label={`${t('view')} ${t(item.titleKey)}`}
          />
        ))}
      </div>
    </div>
  )
}

export default InfoCarousel
