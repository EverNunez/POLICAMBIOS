import { motion } from 'framer-motion'
import { ArrowDownToLine, ArrowUpFromLine, ExternalLink, Trophy } from 'lucide-react'
import { formatRate } from '../utils/formatters'
import { formatCurrencyName } from '../utils/currency'
import OfficialLinkButton from './OfficialLinkButton'
import useLanguage from '../hooks/useLanguage'

function BestOptionCard({ option, type }) {
  const { t } = useLanguage()
  if (!option) {
    return null
  }

  const isBuy = type === 'comprar'
  const data = isBuy ? option.comprar : option.vender
  const rate = isBuy ? data.cotizacion.venta : data.cotizacion.compra
  const currencyName = formatCurrencyName(option.moneda, t)

  return (
    <motion.article
      className="surface-card interactive-card p-5"
      whileHover={{ y: -6 }}
      transition={{ duration: 0.22 }}
    >
      <div className="flex items-center justify-between gap-4">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#A7EBF2] to-[#54ACBF] text-[#011C40] shadow-lg shadow-[#54ACBF]/20">
          {isBuy ? <ArrowDownToLine size={24} /> : <ArrowUpFromLine size={24} />}
        </span>
        <span className="pill px-3 py-1 text-xs">{option.moneda.codigo}</span>
      </div>

      <h3 className="mt-5 text-xl font-black text-white">
        {t(isBuy ? 'bestPlaceToBuy' : 'bestPlaceToSell', {
          currency: currencyName,
        })}
      </h3>
      <p className="mt-2 text-sm leading-6 text-slate-300">
        {t(isBuy ? 'bestBuyReason' : 'bestSellReason', {
          fallback: data.motivo,
        })}
      </p>

      <div className="mt-5 rounded-2xl border border-[#A7EBF2]/18 bg-[#011C40]/72 p-4">
        <p className="flex items-center gap-2 text-sm font-bold text-[#A7EBF2]">
          <Trophy size={16} />
          {data.casaCambio.nombre}
        </p>
        <p className="mt-3 text-4xl font-black text-white">
          Gs. {formatRate(rate, option.moneda.codigo)}
        </p>
      </div>

      <div className="mt-5">
        <OfficialLinkButton
          item={data.casaCambio}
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

export default BestOptionCard
