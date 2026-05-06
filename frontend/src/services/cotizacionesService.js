import { api } from './api'

export const cotizacionesService = {
  getCotizaciones: (params) => api.getCotizaciones(params),
  actualizarCotizaciones: (params) => api.actualizarCotizaciones(params),
  getEstadoActualizacion: () => api.getEstadoActualizacion(),
}

export default cotizacionesService
