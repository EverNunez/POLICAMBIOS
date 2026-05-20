import { motion } from 'framer-motion'
import { Clock, ExternalLink, MapPin, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatRate } from '../utils/formatters'
import OfficialLinkButton from './OfficialLinkButton'
import useLanguage from '../hooks/useLanguage'

function ExchangeHouseCard({ house, quotes = [] }) {
  const { t } = useLanguage()
  const updateInfo = house.actualizacionAutomatica
  const updateAvailable =
    house.permiteActualizacion || house.permite_actualizacion
  const updateMessage = !updateAvailable
    ? t('sourceMessageUnavailable')
    : updateInfo?.estado === 'actualizado'
      ? t('sourceMessageOfficial')
      : updateInfo?.estado === 'error'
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
          <h3 className="text-2xl font-black text-white">{house.nombre}</h3>
          <p className="mt-3 text-sm leading-7 text-slate-300">
            {t(`house${house.id}Description`, {
              fallback: house.descripcion,
            })}
          </p>
        </div>
        <span className="pill px-3 py-1 text-xs">CDE</span>
      </div>

      <div className="mt-6 grid gap-3 text-sm text-slate-300">
        <p className="flex gap-3 rounded-2xl border border-white/10 bg-white/[0.035] p-3">
          <MapPin className="mt-0.5 shrink-0 text-[#A7EBF2]" size={17} />
          {house.direccion}
        </p>
        <p className="flex gap-3 rounded-2xl border border-white/10 bg-white/[0.035] p-3">
          <Phone className="mt-0.5 shrink-0 text-[#A7EBF2]" size={17} />
          {house.telefono || t('phoneUnavailable')}
        </p>
        <p className="flex gap-3 rounded-2xl border border-white/10 bg-white/[0.035] p-3">
          <Clock className="mt-0.5 shrink-0 text-[#A7EBF2]" size={17} />
          {house.horario || t('hoursUnavailable')}
        </p>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {house.monedas?.map((currency) => (
          <span key={currency} className="pill px-3 py-1 text-xs">
            {currency}
          </span>
        ))}
      </div>

      <div className="mt-5 rounded-2xl border border-[#A7EBF2]/14 bg-[#A7EBF2]/8 px-4 py-3 text-sm text-[#DFFBFF]">
        <p className="font-bold">
          {updateAvailable
           ? t('automaticUpdateAvailable')
          : t('automaticUpdateUnavailable')
          }
        </p>
        <p className="mt-1 text-xs leading-5 text-slate-300">
          {updateMessage || t('sampleDataFallback')}
        </p>
      </div>

      {quotes.length > 0 && (
        <div className="mt-6 rounded-3xl border border-[#A7EBF2]/16 bg-[#011C40]/70 p-4">
          <p className="text-xs font-black uppercase tracking-[0.16em] text-[#A7EBF2]">
            {t('exampleRates')}
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {quotes.map((quote) => (
              <div
                key={quote.id}
                className="rounded-2xl border border-white/10 bg-white/[0.035] p-3"
              >
                <p className="text-sm font-black text-white">
                  {quote.moneda?.codigo}
                </p>
                <p className="mt-2 text-xs text-slate-300">
                  {t('buyLabel')}: Gs. {formatRate(quote.compra, quote.moneda?.codigo)}
                </p>
                <p className="mt-1 text-xs text-slate-300">
                  {t('sellLabel')}: Gs. {formatRate(quote.venta, quote.moneda?.codigo)}
                </p>
                <p className="mt-2 text-[11px] font-semibold text-[#A7EBF2]">
                  {quote.esReal ? t('officialSource') : t('sampleDataShort')}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        <OfficialLinkButton
          item={house}
          className="btn-primary px-4 py-2 text-sm"
          label={
            <>
              {t('goOfficialPage')}
              <ExternalLink size={15} />
            </>
          }
        />

        <Link
          to={`/cotizaciones?buscar=${encodeURIComponent(house.nombre)}`}
          className="btn-secondary px-4 py-2 text-sm"
        >
          {t('viewQuotes')}
        </Link>

        {house.mapaUrl && (
          <a
            href={house.mapaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost px-4 py-2 text-sm"
          >
            {t('viewOnMap')}
          </a>
        )}
      </div>
    </motion.article>
  )
}

export default ExchangeHouseCard
