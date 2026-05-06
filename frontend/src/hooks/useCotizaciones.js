import { useCallback, useEffect, useMemo, useState } from 'react'
import { cotizacionesService } from '../services/cotizacionesService'

const REFRESH_INTERVAL_MS = 60000

const getLastUpdatedFromQuotes = (quotes, payloadUpdatedAt) => {
  if (payloadUpdatedAt) {
    return payloadUpdatedAt
  }

  const dates = quotes
    .map((quote) => quote.updated_at || quote.updatedAt || quote.actualizadoEn)
    .filter(Boolean)
    .map((value) => new Date(value).getTime())
    .filter(Number.isFinite)

  if (!dates.length) {
    return ''
  }

  return new Date(Math.max(...dates)).toISOString()
}

function useCotizaciones(params = {}, intervalMs = REFRESH_INTERVAL_MS) {
  const paramsKey = useMemo(() => JSON.stringify(params), [params])
  const [cotizaciones, setCotizaciones] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [lastUpdated, setLastUpdated] = useState('')
  const [updateMessage, setUpdateMessage] = useState('')
  const [updateStatus, setUpdateStatus] = useState(null)

  const cargarCotizaciones = useCallback(
    async ({ silent = false, forceUpdate = false } = {}) => {
      const currentParams = JSON.parse(paramsKey)

      if (silent) {
        setRefreshing(true)
      }

      try {
        if (forceUpdate) {
          setUpdateMessage('Actualizando cotizaciones...')
          const updatePayload =
            await cotizacionesService.actualizarCotizaciones(currentParams)
          setUpdateStatus(updatePayload.data?.estado || null)
          setUpdateMessage(
            updatePayload.message || 'Cotizaciones actualizadas',
          )
        }

        const payload = await cotizacionesService.getCotizaciones(currentParams)
        setCotizaciones(payload.data)
        setLastUpdated(getLastUpdatedFromQuotes(payload.data, payload.lastUpdated))
        setError('')
      } catch (apiError) {
        const message = forceUpdate
          ? 'No se pudo actualizar desde la fuente oficial'
          : apiError.message
        setUpdateMessage(message)
        setError(message)
      } finally {
        setLoading(false)
        setRefreshing(false)
      }
    },
    [paramsKey],
  )

  useEffect(() => {
    const initialTimeout = window.setTimeout(() => {
      cargarCotizaciones()
    }, 0)

    const interval = window.setInterval(() => {
      cargarCotizaciones({ silent: true })
    }, intervalMs)

    return () => {
      window.clearTimeout(initialTimeout)
      window.clearInterval(interval)
    }
  }, [cargarCotizaciones, intervalMs])

  return {
    cotizaciones,
    error,
    lastUpdated,
    loading,
    recargar: () => cargarCotizaciones({ silent: true, forceUpdate: true }),
    refreshing,
    updateMessage,
    updateStatus,
  }
}

export { REFRESH_INTERVAL_MS }
export default useCotizaciones
