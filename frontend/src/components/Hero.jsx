import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Calculator,
  CircleDollarSign,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from 'lucide-react'
import useLanguage from '../hooks/useLanguage'
import { formatDateTime, formatPercent, formatRate } from '../utils/formatters'

const preferredCodes = ['USD', 'BRL', 'ARS', 'EUR']

const getFeaturedQuotes = (quotes) =>
  preferredCodes
    .map((code) => quotes.find((quote) => quote.moneda?.codigo === code))
    .filter(Boolean)

function Hero({ quotes = [], lastUpdated = '' }) {
  const { language, t } = useLanguage()
  const featuredQuotes = getFeaturedQuotes(quotes)
  const panelQuotes = featuredQuotes.slice(0, 3)

  return (
    <section className="soft-grid animated-gradient relative overflow-hidden bg-[radial-gradient(circle_at_12%_12%,#54ACBF_0,#26658C_26%,#023859_48%,#011C40_80%)]">
      <div className="absolute inset-0 bg-[linear-gradient(115deg,rgba(1,28,64,0.05),rgba(1,28,64,0.72)_68%)]" />
      <div className="absolute left-1/2 top-28 h-72 w-72 -translate-x-1/2 rounded-full bg-[#A7EBF2]/12 blur-3xl" />
      <div className="absolute -right-24 bottom-10 h-80 w-80 rounded-full bg-[#54ACBF]/16 blur-3xl" />
      <div className="divider-glow absolute inset-x-0 top-0" />

      <div className="relative mx-auto grid min-h-[760px] max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1.02fr_0.98fr] lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <p className="pill mb-5 px-4 py-2 text-sm">
            <Sparkles size={16} />
            {t('heroNotice')}
          </p>

          <h1 className="gradient-title max-w-4xl text-6xl font-black tracking-tight sm:text-7xl lg:text-8xl">
            POLICAMBIOS
          </h1>

          <p className="mt-6 max-w-2xl text-2xl font-semibold leading-9 text-white sm:text-3xl">
            {t('heroSubtitle')}
          </p>
          <p className="mt-4 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
            {t('heroDescription')}
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link to="/cotizaciones" className="btn-primary px-6 py-3">
              {t('viewQuotes')}
              <ArrowRight size={18} />
            </Link>
            <Link to="/calculadora" className="btn-secondary px-6 py-3">
              <Calculator size={18} />
              {t('calculateExchange')}
            </Link>
          </div>

          <div className="mt-10 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
            {(featuredQuotes.length ? featuredQuotes : preferredCodes).map(
              (quoteOrCode, index) => {
                const quote =
                  typeof quoteOrCode === 'string' ? null : quoteOrCode
                const code =
                  quote?.moneda?.codigo ||
                  (typeof quoteOrCode === 'string' ? quoteOrCode : '')
                const isDown =
                  quote?.tendencia?.direccion === 'baja' ||
                  Number(quote?.variacion) < 0

                return (
                  <motion.div
                    key={code}
                    className="rounded-2xl border border-white/10 bg-white/[0.06] p-3 backdrop-blur-xl"
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, delay: 0.18 + index * 0.06 }}
                  >
                    <p className="text-xs font-black uppercase tracking-[0.18em] text-[#A7EBF2]">
                      {code}
                    </p>
                    <p className="mt-1 text-xl font-black text-white">
                      {quote
                        ? `Gs. ${formatRate(
                            quote.venta,
                            quote.moneda?.codigo,
                          )}`
                        : 'API'}
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-300">
                      {quote ? (
                        <>
                          {isDown ? (
                            <TrendingDown size={13} />
                          ) : (
                            <TrendingUp size={13} />
                          )}
                          {formatPercent(Math.abs(Number(quote.variacion || 0)))}
                        </>
                      ) : (
                        t('loading')
                      )}
                    </p>
                  </motion.div>
                )
              },
            )}
          </div>
        </motion.div>

        <motion.div
          className="relative"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.12 }}
        >
          <motion.div
            className="absolute -left-6 top-10 hidden rounded-2xl border border-[#A7EBF2]/20 bg-[#A7EBF2]/12 p-4 text-[#A7EBF2] shadow-2xl shadow-[#011C40]/40 backdrop-blur-xl lg:block"
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <CircleDollarSign size={30} />
          </motion.div>

          <div className="surface-card p-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-5">
              <div>
                <p className="text-sm font-semibold text-slate-300">
                  {t('heroComparisonPanel')}
                </p>
                <h2 className="mt-1 text-3xl font-black text-white">
                  {t('heroLocationShort')}
                </h2>
                <p className="mt-2 text-xs font-semibold text-[#A7EBF2]">
                  {t('lastUpdate')}:{' '}
                  {lastUpdated
                    ? formatDateTime(lastUpdated, language.htmlLang, t('noDate'))
                    : t('pending')}
                </p>
              </div>
              <span className="rounded-2xl bg-[#A7EBF2] p-3 text-[#011C40] shadow-lg shadow-[#54ACBF]/20">
                <TrendingUp size={24} />
              </span>
            </div>

            <div className="mt-6 grid gap-4">
              {panelQuotes.length ? (
                panelQuotes.map((quote) => (
                  <motion.div
                    key={quote.id}
                    className="interactive-card rounded-2xl border border-white/10 bg-white/[0.065] p-4"
                    whileHover={{ x: 4 }}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm text-slate-300">{t('sellLabel')}</p>
                        <p className="mt-1 text-3xl font-black text-white">
                          Gs. {formatRate(quote.venta, quote.moneda?.codigo)}
                        </p>
                        <p className="mt-2 text-xs text-slate-400">
                          {quote.casaCambio?.nombre}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-black text-[#A7EBF2]">
                          {quote.moneda?.codigo}
                        </p>
                        <p className="mt-2 rounded-full bg-[#54ACBF]/20 px-3 py-1 text-xs font-semibold text-[#A7EBF2]">
                          {t('exampleTrend')}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 text-sm text-slate-300">
                  {t('loadingRatesFromApi')}
                </div>
              )}
            </div>

            <div className="mt-5 rounded-2xl bg-gradient-to-br from-[#A7EBF2] to-[#54ACBF] p-5 text-[#011C40] shadow-xl shadow-[#54ACBF]/20">
              <p className="text-sm font-semibold">{t('quickRecommendation')}</p>
              <p className="mt-1 text-2xl font-black">
                {t('compareBeforeTrading')}
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default Hero
