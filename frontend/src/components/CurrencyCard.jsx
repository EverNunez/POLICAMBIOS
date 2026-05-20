import { motion } from 'framer-motion'
import { ExternalLink, Star, TrendingDown, TrendingUp } from 'lucide-react'
import { formatDateTime, formatRate } from '../utils/formatters'
import useLanguage from '../hooks/useLanguage'
import { formatCurrencyName } from '../utils/currency'
import MiniTrendChart from './MiniTrendChart'
import OfficialLinkButton from './OfficialLinkButton'

function CurrencyCard({ quote, bestBuyId, bestSellId }) {
  const { language, t } = useLanguage()
  const isBestBuy = quote.id === bestBuyId
  const isBestSell = quote.id === bestSellId
  const sourceLabel = quote.esReal
    ? quote.fuenteTipo === 'oficial_general'
      ? t('officialGeneralSource')
    : t('officialSource')
  : t('sampleData')
  const updateMessage = quote.esReal
    ? quote.fuenteTipo === 'oficial_general'
      ? t('sourceMessageOfficialGeneral')
      : t('sourceMessageOfficial')
    : quote.estadoActualizacion === 'error'
      ? t('sourceMessageError')
      : t('sourceMessagePending')

  return (
    <motion.article
      className="surface-card interactive-card p-5"
      whileHover={{ y: -6 }}
      transition={{ duration: 0.22 }}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-xl font-black text-white">
            {quote.casaCambio?.nombre}
          </h3>
          <p className="mt-1 text-sm text-slate-300">
            {formatCurrencyName(quote.moneda, t)}
          </p>
        </div>
        <span className="rounded-2xl bg-gradient-to-br from-[#A7EBF2] to-[#54ACBF] px-3 py-2 text-sm font-black text-[#011C40] shadow-lg shadow-[#54ACBF]/20">
          {quote.moneda?.codigo}
        </span>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-white/10 bg-[#011C40]/70 p-4">
          <p className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.16em] text-slate-400">
            <TrendingUp size={14} />
            {t('buyLabel')}
          </p>
          <p className="mt-3 text-3xl font-black text-white">
            Gs. {formatRate(quote.compra, quote.moneda?.codigo)}
          </p>
          {isBestSell && (
            <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-[#A7EBF2]/15 px-3 py-1 text-xs font-bold text-[#A7EBF2]">
              <Star size={13} />
              {t('bestSell')}
            </span>
          )}
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#011C40]/70 p-4">
          <p className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.16em] text-slate-400">
            <TrendingDown size={14} />
            {t('sellLabel')}
          </p>
          <p className="mt-3 text-3xl font-black text-white">
            Gs. {formatRate(quote.venta, quote.moneda?.codigo)}
          </p>
          {isBestBuy && (
            <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-[#A7EBF2]/15 px-3 py-1 text-xs font-bold text-[#A7EBF2]">
              <Star size={13} />
              {t('bestBuy')}
            </span>
          )}
        </div>
      </div>

      <MiniTrendChart trend={quote.tendencia} />

      <div className="mt-4 rounded-2xl border border-[#A7EBF2]/14 bg-[#A7EBF2]/8 px-3 py-2 text-xs font-semibold text-[#DFFBFF]">
        <span>{sourceLabel}</span>
        {quote.mensajeActualizacion && (
          <span className="mt-1 block text-slate-300">{updateMessage}</span>
        )}
      </div>

      <div className="mt-5 flex flex-col gap-4 border-t border-white/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-400">
          {t('lastUpdate')}:{' '}
          {formatDateTime(
            quote.updated_at || quote.updatedAt || quote.actualizadoEn,
            language.htmlLang,
            t('noDate'),
          )}
        </p>

        <OfficialLinkButton
          item={quote.casaCambio}
          label={
            <>
              {t('goOfficialPage')}
              <ExternalLink size={15} />
            </>
          }
        />
      </div>
    </motion.article>
  )
}

export default CurrencyCard
