import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { RefreshCw } from 'lucide-react'
import CurrencyCard from '../components/CurrencyCard'
import DataNotice from '../components/DataNotice'
import ErrorMessage from '../components/ErrorMessage'
import LoadingSpinner from '../components/LoadingSpinner'
import PageHeader from '../components/PageHeader'
import SectionTitle from '../components/SectionTitle'
import useCotizaciones from '../hooks/useCotizaciones'
import useLanguage from '../hooks/useLanguage'
import { api } from '../services/api'
import {
  formatCurrencyName,
  getPrincipalCurrencies,
} from '../utils/currency'
import { formatDateTime } from '../utils/formatters'

const getBestIds = (quotes) => {
  const groups = new Map()
  quotes.forEach((quote) => {
    const code = quote.moneda.codigo
    groups.set(code, [...(groups.get(code) || []), quote])
  })

  const best = {}
  groups.forEach((items, code) => {
    best[code] = {
      buyId: [...items].sort((a, b) => a.venta - b.venta)[0]?.id,
      sellId: [...items].sort((a, b) => b.compra - a.compra)[0]?.id,
    }
  })

  return best
}

function Cotizaciones() {
  const { language, t } = useLanguage()
  const [searchParams, setSearchParams] = useSearchParams()
  const [currencies, setCurrencies] = useState([])
  const currency = searchParams.get('moneda') || ''
  const search = searchParams.get('buscar') || ''
  const {
    cotizaciones: quotes,
    error,
    lastUpdated,
    loading,
    recargar,
    refreshing,
    updateMessage,
    updateStatus,
  } = useCotizaciones({ moneda: currency, buscar: search })

  useEffect(() => {
    api
      .getMonedas()
      .then((currenciesPayload) => {
        setCurrencies(
          getPrincipalCurrencies(currenciesPayload.data).filter(
            (item) => item.codigo !== 'PYG',
          ),
        )
      })
      .catch(() => setCurrencies([]))
  }, [])

  const bestIds = useMemo(() => getBestIds(quotes), [quotes])

  const updateFilters = (key, value) => {
    const next = new URLSearchParams(searchParams)
    if (value) {
      next.set(key, value)
    } else {
      next.delete(key)
    }
    setSearchParams(next)
  }

  return (
    <main>
      <PageHeader
        eyebrow={t('quotesHeaderEyebrow')}
        title={t('quotesHeaderTitle')}
        description={t('quotesHeaderDescription')}
      />

      <section className="section-wrap section-dark">
        <div className="section-inner">
          <div className="mb-8">
            <DataNotice />
          </div>

          <SectionTitle
            eyebrow={t('filters')}
            title={t('quotesFiltersTitle')}
            description={t('quotesFiltersDescription')}
          />

          <div className="surface-card mt-8 grid gap-4 p-5 md:grid-cols-[0.7fr_1.3fr]">
            <label className="form-label">
              <span>{t('currency')}</span>
              <select
                value={currency}
                onChange={(event) => updateFilters('moneda', event.target.value)}
                className="form-control"
              >
                <option value="">{t('all')}</option>
                {currencies.map((item) => (
                  <option key={item.codigo} value={item.codigo}>
                    {item.codigo} - {formatCurrencyName(item, t)}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-label">
              <span>{t('searchExchangeHouse')}</span>
              <input
                type="search"
                value={search}
                onChange={(event) => updateFilters('buscar', event.target.value)}
                placeholder={t('searchPlaceholder')}
                className="form-control placeholder:text-slate-500"
              />
            </label>
          </div>

          <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-[#A7EBF2]/16 bg-[#A7EBF2]/8 px-4 py-3 text-sm text-slate-200 sm:flex-row sm:items-center sm:justify-between">
            <span>
              {t('lastUpdate')}:{' '}
              <strong className="text-[#A7EBF2]">
                {lastUpdated
                  ? formatDateTime(lastUpdated, language.htmlLang, t('noDate'))
                  : t('pending')}
              </strong>
            </span>
            <button
              type="button"
              className="btn-secondary px-4 py-2 text-sm"
              onClick={recargar}
              disabled={refreshing}
            >
              <RefreshCw
                className={refreshing ? 'animate-spin' : ''}
                size={16}
              />
              {refreshing ? t('updating') : t('updateQuotes')}
            </button>
          </div>

          {(updateMessage || updateStatus) && (
            <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.045] px-4 py-3 text-sm text-slate-200">
              {updateMessage && (
                <p className="font-semibold text-[#A7EBF2]">{updateMessage}</p>
              )}
              {updateStatus && (
                <p className="mt-1 text-slate-300">
                  {t('updatedCount')}: {updateStatus.updatedCount || 0} ·{' '}
                  {t('errorCount')}: {updateStatus.errorCount || 0} ·{' '}
                  {t('unavailableSources')}:{' '}
                  {updateStatus.unavailableCount || 0}
                </p>
              )}
            </div>
          )}

          <div className="mt-8">
            {loading && <LoadingSpinner />}
            {error && <ErrorMessage message={error} />}
            {!loading && !error && (
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {quotes.map((quote) => (
                  <CurrencyCard
                    key={quote.id}
                    quote={quote}
                    bestBuyId={bestIds[quote.moneda.codigo]?.buyId}
                    bestSellId={bestIds[quote.moneda.codigo]?.sellId}
                  />
                ))}
              </div>
            )}
            {!loading && !error && quotes.length === 0 && (
              <ErrorMessage message={t('noMatchingQuotes')} />
            )}
          </div>
        </div>
      </section>
    </main>
  )
}

export default Cotizaciones
