import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeftRight, BadgeCheck, RefreshCw } from 'lucide-react'
import useCotizaciones from '../hooks/useCotizaciones'
import useLanguage from '../hooks/useLanguage'
import { api } from '../services/api'
import {
  formatCurrencyName,
  getPrincipalCurrencies,
  sortCurrencies,
} from '../utils/currency'
import { formatDateTime, formatMoney, formatRate } from '../utils/formatters'
import ErrorMessage from './ErrorMessage'
import LoadingSpinner from './LoadingSpinner'

const toNumber = (value) => {
  const raw = String(value || '').trim().replace(/\s/g, '')

  if (!raw) {
    return NaN
  }

  if (raw.includes(',')) {
    return Number(raw.replace(/\./g, '').replace(',', '.'))
  }

  const dotCount = (raw.match(/\./g) || []).length

  if (dotCount > 1 || /\.\d{3}$/.test(raw)) {
    return Number(raw.replace(/\./g, ''))
  }

  return Number(raw)
}

const forInput = (value) => {
  if (!Number.isFinite(Number(value))) {
    return ''
  }

  return Number(value).toFixed(Number(value) < 10 ? 2 : 0)
}

function findQuote(quotes, houseId, currencyCode) {
  return quotes.find(
    (quote) =>
      quote.casaCambio.id === houseId && quote.moneda.codigo === currencyCode,
  )
}

function houseSupportsConversion(quotes, houseId, sourceCurrency, targetCurrency) {
  if (sourceCurrency === targetCurrency) {
    return true
  }

  const needsSourceQuote = sourceCurrency !== 'PYG'
  const needsTargetQuote = targetCurrency !== 'PYG'

  return (
    (!needsSourceQuote || Boolean(findQuote(quotes, houseId, sourceCurrency))) &&
    (!needsTargetQuote || Boolean(findQuote(quotes, houseId, targetCurrency)))
  )
}

function calculateForward(amount, sourceCurrency, targetCurrency, house, quotes, t) {
  if (sourceCurrency === targetCurrency) {
    return {
      sourceAmount: amount,
      targetAmount: amount,
      house,
      details: t('sameCurrency'),
      quote: null,
      sourceQuote: null,
      targetQuote: null,
      rateUsages: [],
    }
  }

  const sourceQuote = findQuote(quotes, house.id, sourceCurrency)
  const targetQuote = findQuote(quotes, house.id, targetCurrency)

  if (sourceCurrency === 'PYG' && targetQuote) {
    return {
      sourceAmount: amount,
      targetAmount: amount / targetQuote.venta,
      house,
      details: '',
      quote: targetQuote,
      sourceQuote: null,
      targetQuote,
      rateUsages: [
        {
          type: 'venta',
          quote: targetQuote,
          rate: targetQuote.venta,
        },
      ],
    }
  }

  if (targetCurrency === 'PYG' && sourceQuote) {
    return {
      sourceAmount: amount,
      targetAmount: amount * sourceQuote.compra,
      house,
      details: '',
      quote: sourceQuote,
      sourceQuote,
      targetQuote: null,
      rateUsages: [
        {
          type: 'compra',
          quote: sourceQuote,
          rate: sourceQuote.compra,
        },
      ],
    }
  }

  if (sourceQuote && targetQuote) {
    const pygAmount = amount * sourceQuote.compra

    return {
      sourceAmount: amount,
      targetAmount: pygAmount / targetQuote.venta,
      house,
      details: '',
      quote: targetQuote,
      sourceQuote,
      targetQuote,
      rateUsages: [
        {
          type: 'compra',
          quote: sourceQuote,
          rate: sourceQuote.compra,
        },
        {
          type: 'venta',
          quote: targetQuote,
          rate: targetQuote.venta,
        },
      ],
    }
  }

  return null
}

function calculateBackward(
  amount,
  sourceCurrency,
  targetCurrency,
  house,
  quotes,
  t,
) {
  if (sourceCurrency === targetCurrency) {
    return {
      sourceAmount: amount,
      targetAmount: amount,
      house,
      details: t('sameCurrency'),
      quote: null,
      sourceQuote: null,
      targetQuote: null,
      rateUsages: [],
    }
  }

  const sourceQuote = findQuote(quotes, house.id, sourceCurrency)
  const targetQuote = findQuote(quotes, house.id, targetCurrency)

  if (sourceCurrency === 'PYG' && targetQuote) {
    return {
      sourceAmount: amount * targetQuote.venta,
      targetAmount: amount,
      house,
      details: '',
      quote: targetQuote,
      sourceQuote: null,
      targetQuote,
      rateUsages: [
        {
          type: 'venta',
          quote: targetQuote,
          rate: targetQuote.venta,
        },
      ],
    }
  }

  if (targetCurrency === 'PYG' && sourceQuote) {
    return {
      sourceAmount: amount / sourceQuote.compra,
      targetAmount: amount,
      house,
      details: '',
      quote: sourceQuote,
      sourceQuote,
      targetQuote: null,
      rateUsages: [
        {
          type: 'compra',
          quote: sourceQuote,
          rate: sourceQuote.compra,
        },
      ],
    }
  }

  if (sourceQuote && targetQuote) {
    const pygNeeded = amount * targetQuote.venta

    return {
      sourceAmount: pygNeeded / sourceQuote.compra,
      targetAmount: amount,
      house,
      details: '',
      quote: targetQuote,
      sourceQuote,
      targetQuote,
      rateUsages: [
        {
          type: 'venta',
          quote: targetQuote,
          rate: targetQuote.venta,
        },
        {
          type: 'compra',
          quote: sourceQuote,
          rate: sourceQuote.compra,
        },
      ],
    }
  }

  return null
}

const buildResultText = (
  calculation,
  lastEdited,
  sourceCurrency,
  targetCurrency,
  t,
) => {
  const sourceAmount = formatMoney(calculation.sourceAmount, sourceCurrency)
  const targetAmount = formatMoney(calculation.targetAmount, targetCurrency)

  if (lastEdited === 'target') {
    return t('resultNeed', { sourceAmount, targetAmount })
  }

  return t('resultWith', { sourceAmount, targetAmount })
}

const buildRateUsageText = (usage, t) => {
  const currencyCode = usage.quote?.moneda?.codigo || ''
  const type = t(usage.type)
  const rate = formatRate(usage.rate, currencyCode)

  return t('rateUsage', { type, currencyCode, rate })
}

function Calculator({ compact = false }) {
  const { language, t } = useLanguage()
  const [sourceAmount, setSourceAmount] = useState('1000000')
  const [targetAmount, setTargetAmount] = useState('')
  const [sourceCurrency, setSourceCurrency] = useState('PYG')
  const [targetCurrency, setTargetCurrency] = useState('USD')
  const [houseId, setHouseId] = useState('auto')
  const [lastEdited, setLastEdited] = useState('source')
  const [allCurrencies, setAllCurrencies] = useState([])
  const {
    cotizaciones: quotes,
    error,
    lastUpdated,
    loading,
    recargar,
    refreshing,
    updateMessage,
  } = useCotizaciones()

  useEffect(() => {
    api
      .getMonedas()
      .then((payload) => setAllCurrencies(sortCurrencies(payload.data)))
      .catch(() => setAllCurrencies([]))
  }, [])

  const currencies = useMemo(() => {
    if (!allCurrencies.length) {
      const map = new Map()
      quotes.forEach((quote) => {
        map.set(quote.moneda.codigo, quote.moneda)
      })
      return sortCurrencies([
        {
          codigo: 'PYG',
          nombre: 'Guaraní paraguayo',
          pais: 'Paraguay',
          esPrincipal: true,
        },
        ...Array.from(map.values()),
      ])
    }

    return getPrincipalCurrencies(allCurrencies)
  }, [allCurrencies, quotes])

  const houses = useMemo(() => {
    const map = new Map()
    quotes.forEach((quote) => {
      map.set(quote.casaCambio.id, quote.casaCambio)
    })
    return Array.from(map.values()).filter((house) =>
      houseSupportsConversion(quotes, house.id, sourceCurrency, targetCurrency),
    )
  }, [quotes, sourceCurrency, targetCurrency])

  const calculation = useMemo(() => {
    const activeAmount =
      lastEdited === 'source' ? toNumber(sourceAmount) : toNumber(targetAmount)

    if (!Number.isFinite(activeAmount) || activeAmount <= 0) {
      return null
    }

    const candidates =
      houseId === 'auto'
        ? houses
        : houses.filter((house) => String(house.id) === String(houseId))

    const results = candidates
      .map((house) =>
        lastEdited === 'source'
          ? calculateForward(
              activeAmount,
              sourceCurrency,
              targetCurrency,
              house,
              quotes,
              t,
            )
          : calculateBackward(
              activeAmount,
              sourceCurrency,
              targetCurrency,
              house,
              quotes,
              t,
            ),
      )
      .filter(Boolean)

    if (!results.length) {
      return null
    }

    return results.sort((a, b) =>
      lastEdited === 'source'
        ? b.targetAmount - a.targetAmount
        : a.sourceAmount - b.sourceAmount,
    )[0]
  }, [
    houseId,
    houses,
    lastEdited,
    quotes,
    sourceAmount,
    sourceCurrency,
    t,
    targetAmount,
    targetCurrency,
  ])

  const displayedSourceAmount =
    lastEdited === 'target' && calculation
      ? forInput(calculation.sourceAmount)
      : sourceAmount
  const displayedTargetAmount =
    lastEdited === 'source' && calculation
      ? forInput(calculation.targetAmount)
      : targetAmount

  const updateCurrency = (side, value) => {
    if (side === 'source') {
      setSourceCurrency(value)
    } else {
      setTargetCurrency(value)
    }
  }

  const reverse = () => {
    const currentSource = displayedSourceAmount
    const currentTarget = displayedTargetAmount

    setSourceCurrency(targetCurrency)
    setTargetCurrency(sourceCurrency)
    setSourceAmount(currentTarget || '')
    setTargetAmount(currentSource || '')
    setLastEdited('source')
  }

  const renderCurrencyOptions = () => (
    <>
      {currencies.map((currency) => (
        <option key={currency.codigo} value={currency.codigo}>
          {currency.codigo} - {formatCurrencyName(currency, t)}
        </option>
      ))}
    </>
  )

  if (loading) {
    return <LoadingSpinner label={t('calculatorTitle')} />
  }

  if (error) {
    return <ErrorMessage message={error} />
  }

  const resultText = calculation
    ? buildResultText(calculation, lastEdited, sourceCurrency, targetCurrency, t)
    : ''

  return (
    <motion.div
      className="surface-card p-5 sm:p-6"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.45 }}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.18em] text-[#A7EBF2]">
            {t('smartConversion')}
          </p>
          <h3 className="mt-2 text-3xl font-black text-white">
            {compact ? t('miniCalculator') : t('calculatorTitle')}
          </h3>
          <p className="mt-3 text-sm leading-6 text-slate-300">
            {t('calculatorDescription')}
          </p>
          <p className="mt-2 text-xs font-semibold text-[#A7EBF2]">
            {t('lastUpdate')}:{' '}
            {lastUpdated
              ? formatDateTime(lastUpdated, language.htmlLang, t('noDate'))
              : t('pending')}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={recargar}
            className="btn-secondary px-4 py-2 text-sm"
            disabled={refreshing}
          >
            <RefreshCw className={refreshing ? 'animate-spin' : ''} size={16} />
            {refreshing ? t('updating') : t('updateQuotes')}
          </button>
          <button
            type="button"
            onClick={reverse}
            className="btn-secondary px-4 py-2 text-sm"
          >
            <ArrowLeftRight size={16} />
            {t('swapCurrencies')}
          </button>
        </div>
      </div>

      {updateMessage && (
        <div className="mt-5 rounded-2xl border border-[#A7EBF2]/16 bg-[#A7EBF2]/8 px-4 py-3 text-sm font-semibold text-[#DFFBFF]">
          {updateMessage}
        </div>
      )}

      <div className="mt-7 grid gap-4 lg:grid-cols-[1fr_auto_1fr] lg:items-end">
        <div className="rounded-3xl border border-white/10 bg-white/[0.035] p-4">
          <label className="form-label">
            <span>{t('sourceAmount')}</span>
            <input
              type="text"
              inputMode="decimal"
              value={displayedSourceAmount}
              onChange={(event) => {
                setSourceAmount(event.target.value)
                setLastEdited('source')
              }}
              placeholder={t('sourcePlaceholder')}
              className="form-control text-lg font-bold"
            />
          </label>

          <label className="form-label mt-4">
            <span>{t('sourceCurrency')}</span>
            <select
              value={sourceCurrency}
              onChange={(event) => updateCurrency('source', event.target.value)}
              className="form-control"
            >
              {renderCurrencyOptions()}
            </select>
          </label>
        </div>

        <button
          type="button"
          onClick={reverse}
          className="icon-button mx-auto h-12 w-12 lg:mb-10"
          aria-label={t('swapCurrencies')}
          title={t('swapCurrencies')}
        >
          <ArrowLeftRight size={20} />
        </button>

        <div className="rounded-3xl border border-white/10 bg-white/[0.035] p-4">
          <label className="form-label">
            <span>{t('targetAmount')}</span>
            <input
              type="text"
              inputMode="decimal"
              value={displayedTargetAmount}
              onChange={(event) => {
                setTargetAmount(event.target.value)
                setLastEdited('target')
              }}
              placeholder={t('targetPlaceholder')}
              className="form-control text-lg font-black text-[#A7EBF2]"
            />
          </label>

          <label className="form-label mt-4">
            <span>{t('targetCurrency')}</span>
            <select
              value={targetCurrency}
              onChange={(event) => updateCurrency('target', event.target.value)}
              className="form-control"
            >
              {renderCurrencyOptions()}
            </select>
          </label>
        </div>
      </div>

      <label className="form-label mt-4">
        <span>{t('exchangeHouse')}</span>
        <select
          value={houseId}
          onChange={(event) => setHouseId(event.target.value)}
          className="form-control"
        >
          <option value="auto">{t('automaticHouse')}</option>
          {houses.map((house) => (
            <option key={house.id} value={house.id}>
              {house.nombre}
            </option>
          ))}
        </select>
      </label>

      <div className="mt-7 rounded-3xl border border-[#A7EBF2]/18 bg-[#011C40]/72 p-5 shadow-inner shadow-black/20">
        {calculation ? (
          <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.18em] text-[#A7EBF2]">
                {t('finalResult')}
              </p>
              <p className="mt-3 break-words text-4xl font-black text-white sm:text-5xl">
                {lastEdited === 'source'
                  ? formatMoney(calculation.targetAmount, targetCurrency)
                  : formatMoney(calculation.sourceAmount, sourceCurrency)}
              </p>
              <p className="mt-3 text-sm leading-6 text-slate-300">
                {resultText}
              </p>
              {calculation.rateUsages?.length > 0 && (
                <div className="mt-4 grid gap-2 rounded-2xl border border-[#A7EBF2]/14 bg-[#A7EBF2]/8 p-3 text-sm font-semibold text-[#DFFBFF]">
                  {calculation.rateUsages.map((usage) => (
                    <p key={`${usage.type}-${usage.quote?.moneda?.codigo}`}>
                      {buildRateUsageText(usage, t)}
                    </p>
                  ))}
                </div>
              )}
              <div className="mt-4 grid gap-2 rounded-2xl border border-white/10 bg-white/[0.035] p-3 text-sm text-slate-300 sm:grid-cols-2">
                {calculation.sourceQuote && (
                  <p>
                    {calculation.sourceQuote.moneda.codigo}: {t('buy')} Gs.{' '}
                    {formatRate(
                      calculation.sourceQuote.compra,
                      calculation.sourceQuote.moneda.codigo,
                    )}{' '}
                    / {t('sell')} Gs.{' '}
                    {formatRate(
                      calculation.sourceQuote.venta,
                      calculation.sourceQuote.moneda.codigo,
                    )}
                  </p>
                )}
                {calculation.targetQuote && (
                  <p>
                    {calculation.targetQuote.moneda.codigo}: {t('buy')} Gs.{' '}
                    {formatRate(
                      calculation.targetQuote.compra,
                      calculation.targetQuote.moneda.codigo,
                    )}{' '}
                    / {t('sell')} Gs.{' '}
                    {formatRate(
                      calculation.targetQuote.venta,
                      calculation.targetQuote.moneda.codigo,
                    )}
                  </p>
                )}
              </div>
              {calculation.quote && (
                <p className="mt-3 text-xs font-semibold text-[#A7EBF2]">
                  {calculation.quote.esReal
                    ? t('officialCalculation')
                    : t('sampleCalculation')}
                </p>
              )}
            </div>

            <div className="rounded-3xl border border-[#A7EBF2]/22 bg-[#A7EBF2]/10 p-5">
              <p className="inline-flex items-center gap-2 text-sm font-bold text-[#A7EBF2]">
                <BadgeCheck size={17} />
                {t('recommendation')}
              </p>
              <p className="mt-3 text-2xl font-black text-white">
                {calculation.house?.nombre || t('notApplicable')}
              </p>
              {calculation.house && (
                <p className="mt-3 text-sm font-semibold text-[#DFFBFF]">
                  {t('bestOptionWithHouse', { house: calculation.house.nombre })}
                </p>
              )}
              <p className="mt-3 text-sm leading-6 text-slate-300">
                {calculation.house
                  ? `${t('lastUpdate')}: ${
                      lastUpdated
                        ? formatDateTime(lastUpdated, language.htmlLang, t('noDate'))
                        : t('pending')
                    }`
                  : t('sameCurrency')}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3 text-amber-100">
            <RefreshCw size={18} />
            {t('noRateCombination')}
          </div>
        )}
      </div>
    </motion.div>
  )
}

export default Calculator
