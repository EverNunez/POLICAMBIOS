import { useCallback, useEffect, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import BestOptionCard from '../components/BestOptionCard'
import DataNotice from '../components/DataNotice'
import ErrorMessage from '../components/ErrorMessage'
import LoadingSpinner from '../components/LoadingSpinner'
import PageHeader from '../components/PageHeader'
import SectionTitle from '../components/SectionTitle'
import useLanguage from '../hooks/useLanguage'
import { api } from '../services/api'
import { cotizacionesService } from '../services/cotizacionesService'
import {
  formatCurrencyName,
  getPrincipalCurrencies,
} from '../utils/currency'
import { formatDateTime, formatMoney } from '../utils/formatters'

const fallbackCurrencies = [
  { codigo: 'USD', nombre: 'Dólar estadounidense', pais: 'Estados Unidos' },
  { codigo: 'BRL', nombre: 'Real brasileño', pais: 'Brasil' },
  { codigo: 'ARS', nombre: 'Peso argentino', pais: 'Argentina' },
  { codigo: 'EUR', nombre: 'Euro', pais: 'Unión Europea' },
]

function BestPlaces() {
  const { language, t } = useLanguage()
  const [currency, setCurrency] = useState('USD')
  const [operation, setOperation] = useState('comprar')
  const [amount, setAmount] = useState(1000000)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [lastUpdated, setLastUpdated] = useState('')
  const [error, setError] = useState('')
  const [currencies, setCurrencies] = useState([])
  const [updateMessage, setUpdateMessage] = useState('')
  const [updateStatus, setUpdateStatus] = useState(null)

  const cargarMejorOpcion = useCallback((silent = false) => {
    if (silent) {
      setRefreshing(true)
    }

    api
      .getMejorOpcion({ moneda: currency, operacion: operation, monto: amount })
      .then((payload) => {
        setData(payload.data)
        setLastUpdated(payload.lastUpdated || new Date().toISOString())
        setError('')
      })
      .catch((apiError) => setError(apiError.message))
      .finally(() => {
        setLoading(false)
        setRefreshing(false)
      })
  }, [amount, currency, operation])

  const actualizarYComparar = async () => {
    setRefreshing(true)
    setUpdateMessage(t('updatingQuotesLabel'))

    try {
      const payload = await cotizacionesService.actualizarCotizaciones()
      setUpdateStatus(payload.data?.estado || null)
      setUpdateMessage(t('quotesUpdated'))
      cargarMejorOpcion(true)
    } catch {
      setUpdateMessage(t('officialSourceUpdateFailed'))
      setError(t('officialSourceUpdateFailed'))
      setRefreshing(false)
    }
  }

  useEffect(() => {
    api
      .getMonedas()
      .then((payload) => {
        setCurrencies(
          getPrincipalCurrencies(payload.data).filter(
            (item) => item.codigo !== 'PYG',
          ),
        )
      })
      .catch(() => {
        setCurrencies(fallbackCurrencies)
      })
  }, [])

  useEffect(() => {
    const initialTimeout = window.setTimeout(() => {
      cargarMejorOpcion()
    }, 0)

    const interval = window.setInterval(() => {
      cargarMejorOpcion(true)
    }, 60000)

    return () => {
      window.clearTimeout(initialTimeout)
      window.clearInterval(interval)
    }
  }, [cargarMejorOpcion])

  return (
    <main>
      <PageHeader
        eyebrow={t('bestHeaderEyebrow')}
        title={t('bestHeaderTitle')}
        description={t('bestHeaderDescription')}
      />

      <section className="section-wrap section-dark">
        <div className="section-inner">
          <div className="mb-8">
            <DataNotice />
          </div>

          <SectionTitle
            eyebrow={t('bestOption')}
            title={t('bestFormTitle')}
            description={t('bestFormDescription')}
          />

          <div className="surface-card mt-8 grid gap-4 p-5 md:grid-cols-3">
            <label className="form-label">
              <span>{t('amount')}</span>
              <input
                type="number"
                min="0"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                className="form-control"
              />
            </label>

            <label className="form-label">
              <span>{t('currency')}</span>
              <select
                value={currency}
                onChange={(event) => setCurrency(event.target.value)}
                className="form-control"
              >
                {(currencies.length ? currencies : fallbackCurrencies).map((item) => (
                  <option key={item.codigo} value={item.codigo}>
                    {item.codigo} - {formatCurrencyName(item, t)}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-label">
              <span>{t('operation')}</span>
              <select
                value={operation}
                onChange={(event) => setOperation(event.target.value)}
                className="form-control"
              >
                <option value="comprar">{t('buyForeign')}</option>
                <option value="vender">{t('sellForeign')}</option>
              </select>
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
              onClick={actualizarYComparar}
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
                  {t('updatedCount')}: {updateStatus.updatedCount || 0} · {t('errorCount')}:{' '}
                  {updateStatus.errorCount || 0} · {t('unavailableSources')}:{' '}
                  {updateStatus.unavailableCount || 0}
                </p>
              )}
            </div>
          )}

          <div className="mt-8">
            {loading && <LoadingSpinner />}
            {error && <ErrorMessage message={error} />}
            {!loading && !error && data?.porMonto && (
              <div className="surface-card p-6">
                <p className="text-sm font-black uppercase tracking-[0.18em] text-[#A7EBF2]">
                  {t('youWouldReceiveApprox')}{' '}
                </p>
                <h2 className="mt-3 text-3xl font-black text-white">
                  {data.porMonto.casaCambio.nombre}
                </h2>
                <p className="mt-3 text-lg text-slate-200">
                  {t('youWouldReceiveApprox')}{' '}
                  <span className="font-black text-[#A7EBF2]">
                    {formatMoney(data.porMonto.recibis, data.porMonto.monedaResultado)}
                  </span>
                </p>
                <p className="mt-2 text-sm text-slate-300">
                  {t('amountRecommendationDescription')}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="section-wrap section-blue">
        <div className="section-inner">
          <SectionTitle
            eyebrow={t('generalSummary')}
            title={t('bestPlacesByCurrency')}
            description={t('bestPlacesSummaryDescription')}
          />


          {loading && <div className="mt-8"><LoadingSpinner /></div>}
          {!loading && !error && (
            <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {data?.resumen.map((option) => (
                <div key={option.moneda.codigo} className="grid gap-5">
                  <BestOptionCard option={option} type="comprar" />
                  <BestOptionCard option={option} type="vender" />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  )
}

export default BestPlaces
