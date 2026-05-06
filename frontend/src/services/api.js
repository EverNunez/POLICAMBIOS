const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

const buildUrl = (path, params = {}) => {
  const url = new URL(path, API_URL)

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, value)
    }
  })

  return url.toString()
}

const request = async (path, params, options = {}) => {
  const response = await fetch(buildUrl(path, params), {
    method: options.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  })
  const payload = await response.json()

  if (!response.ok || payload.ok === false) {
    throw new Error(payload.error || 'No se pudo obtener la información')
  }

  return payload
}

export const api = {
  getInfo: () => request('/api/info'),
  getCotizaciones: (params) => request('/api/cotizaciones', params),
  actualizarCotizaciones: (params) =>
    request('/api/cotizaciones/actualizar', params, { method: 'POST' }),
  getEstadoActualizacion: () => request('/api/estado-actualizacion'),
  getCasasCambio: () => request('/api/casas-cambio'),
  getMonedas: () => request('/api/monedas'),
  getMonedasPrincipales: () => request('/api/monedas/principales'),
  getAvisos: () => request('/api/avisos'),
  getMejorOpcion: (params) => request('/api/mejor-opcion', params),
  getIntegrantes: () => request('/api/integrantes'),
}
