const cron = require('node-cron')
const { casasCambio, cotizaciones, monedas } = require('../sampleData')

const ONE_HOUR_MS = 60 * 60 * 1000
const REQUEST_TIMEOUT_MS = 12000
const USER_AGENT =
  'POLICAMBIOS academic project (+https://localhost) Node.js updater'

const sourceConfigs = [
  {
    id: 'lamoneda',
    nombre: 'La Moneda Cambios S.A.',
    url: 'https://www.lamoneda.com.py/cotizaciones',
    permiteActualizacion: true,
    tipoFuente: 'oficial',
    parser: parseLaMoneda,
    casas: [
      { casaCambioId: 1, sucursal: 'Sucursal Centro', blockIndex: 2 },
      { casaCambioId: 2, sucursal: 'Sucursal Jebai', blockIndex: 1 },
    ],
  },
  {
    id: 'cambioschaco',
    nombre: 'Cambios Chaco S.A.',
    url: 'https://www.cambioschaco.com.py/',
    permiteActualizacion: true,
    tipoFuente: 'oficial_general',
    parser: parseCambiosChaco,
    nota:
      'Fuente oficial general. La web pública no expone una URL separada por cada sucursal cargada.',
    casas: [
      { casaCambioId: 3, sucursal: 'Sucursal Adrián Jara', shared: true },
      { casaCambioId: 4, sucursal: 'Yta Ybaté', shared: true },
    ],
  },
  {
    id: 'orientecambios',
    nombre: 'Oriente Cambios',
    url: 'https://www.orientecambios.com.py/',
    permiteActualizacion: true,
    tipoFuente: 'oficial',
    parser: parseOrienteCambios,
    nota:
      'Fuente oficial de Oriente Cambios. Se toma la tabla pública de Casa Matriz - Km 4.',
    casas: [{ casaCambioId: 5, sucursal: 'Casa Matriz' }],
  },
  {
    id: 'yrendague',
    nombre: 'Cambios Yrendague S.A.',
    url: 'https://www.yrendague.com.py/',
    permiteActualizacion: true,
    tipoFuente: 'oficial_general',
    parser: parseYrendague,
    nota:
      'Fuente oficial general publicada por la empresa. Queda preparada para separar sucursales si la web expone una URL pública por local.',
    casas: [
      { casaCambioId: 6, sucursal: 'Casa Matriz', shared: true },
      { casaCambioId: 7, sucursal: 'Shopping Vendome', shared: true },
    ],
  },
  {
    id: 'maxicambios',
    nombre: 'Maxicambios S.A.',
    url: 'https://www.maxicambios.com.py/',
    permiteActualizacion: true,
    tipoFuente: 'oficial_general',
    parser: parseMaxicambios,
    nota:
      'Fuente oficial general publicada por la empresa. Se aplica al local cargado mientras no exista una URL pública específica para Shopping Paris.',
    casas: [{ casaCambioId: 8, sucursal: 'Shopping Paris', shared: true }],
  },
]

const sourceByHouseId = new Map(
  sourceConfigs.flatMap((source) =>
    source.casas.map((houseSource) => [
      houseSource.casaCambioId,
      {
        ...houseSource,
        source,
      },
    ]),
  ),
)

let nextRuntimeQuoteId = Math.max(...cotizaciones.map((quote) => quote.id)) + 1
let runtimeQuotes = buildInitialQuotes()
let updateTask = null
let updating = false
let updateStatus = {
  lastRunAt: null,
  lastSuccessAt: null,
  updatedCount: 0,
  errorCount: 0,
  unavailableCount: sourceConfigs.filter((source) => !source.permiteActualizacion)
    .length,
  failures: [],
  sources: buildInitialSourceStatus(),
  updating: false,
}

function buildInitialSourceStatus() {
  return sourceConfigs.map((source) => ({
    id: source.id,
    nombre: source.nombre,
    url: source.url,
    permiteActualizacion: source.permiteActualizacion,
    estado: source.permiteActualizacion ? 'pendiente' : 'no_disponible',
    mensaje: source.permiteActualizacion
      ? 'Fuente preparada para actualización automática.'
      : source.nota,
    casas: source.casas.map((item) => item.casaCambioId),
    monedas: [],
    updatedCount: 0,
    error: null,
    lastUpdatedAt: null,
    nota: source.nota || null,
  }))
}

function buildInitialQuotes() {
  return cotizaciones.map((quote) => {
    const houseSource = sourceByHouseId.get(quote.casaCambioId)
    const source = houseSource?.source

    return {
      ...quote,
      actualizadoEn: quote.actualizadoEn,
      updatedAt: quote.actualizadoEn,
      updated_at: quote.actualizadoEn,
      variacion: 0,
      fuente: source?.url || 'datos-de-ejemplo',
      fuenteNombre: source?.nombre || 'Datos de ejemplo',
      fuenteTipo: 'ejemplo',
      esReal: false,
      estadoActualizacion: source?.permiteActualizacion
        ? 'pendiente'
        : 'no_disponible',
      mensajeActualizacion: source?.permiteActualizacion
        ? 'Fuente automática pendiente.'
        : 'Actualización automática no disponible para este local.',
    }
  })
}

function getRuntimeQuotes() {
  return runtimeQuotes.map((quote) => ({ ...quote }))
}

function getUpdateStatus() {
  return {
    ...updateStatus,
    updating,
    sources: updateStatus.sources.map((source) => ({ ...source })),
    failures: updateStatus.failures.map((failure) => ({ ...failure })),
  }
}

function decorateCasasCambio(houses = casasCambio) {
  return houses.map((house) => {
    const houseSource = sourceByHouseId.get(house.id)
    const source = houseSource?.source
    const sourceStatus = updateStatus.sources.find(
      (item) => item.id === source?.id,
    )

    return {
      ...house,
      fuenteCotizacion: source?.url || null,
      fuente_cotizacion: source?.url || null,
      permiteActualizacion: Boolean(source?.permiteActualizacion),
      permite_actualizacion: Boolean(source?.permiteActualizacion),
      actualizacionAutomatica: {
        disponible: Boolean(source?.permiteActualizacion),
        estado: sourceStatus?.estado || 'no_disponible',
        fuente: source?.url || null,
        fuenteNombre: source?.nombre || null,
        mensaje:
          sourceStatus?.mensaje ||
          source?.nota ||
          'Actualización automática no disponible para este local.',
        ultimaActualizacion: sourceStatus?.lastUpdatedAt || null,
        sucursal: houseSource?.sucursal || null,
        compartida: Boolean(houseSource?.shared),
      },
    }
  })
}

async function ensureFreshRates({ maxAgeMs = ONE_HOUR_MS, persist } = {}) {
  const lastRun = updateStatus.lastRunAt
    ? new Date(updateStatus.lastRunAt).getTime()
    : 0

  if (!lastRun || Date.now() - lastRun > maxAgeMs) {
    return updateExchangeRates({ persist, reason: 'stale' })
  }

  return getUpdateStatus()
}

async function updateExchangeRates({ persist, reason = 'manual' } = {}) {
  if (updating) {
    const started = Date.now()

    while (updating && Date.now() - started < 45000) {
      await new Promise((resolve) => setTimeout(resolve, 250))
    }

    return getUpdateStatus()
  }

  updating = true
  updateStatus = {
    ...updateStatus,
    updating: true,
    lastRunAt: new Date().toISOString(),
    failures: [],
  }

  console.log('Iniciando actualización de cotizaciones...')

  const startedAt = new Date().toISOString()
  const appliedQuotes = []
  const sourceStatuses = []
  const failures = []

  for (const source of sourceConfigs) {
    if (!source.permiteActualizacion || !source.parser) {
      console.log(`${source.nombre}: fuente automática no disponible`)
      sourceStatuses.push({
        id: source.id,
        nombre: source.nombre,
        url: source.url,
        permiteActualizacion: false,
        estado: 'no_disponible',
        mensaje: source.nota || 'Fuente automática pendiente.',
        casas: source.casas.map((item) => item.casaCambioId),
        monedas: [],
        updatedCount: 0,
        error: null,
        lastUpdatedAt: null,
        nota: source.nota || null,
      })
      continue
    }

    try {
      const html = await fetchOfficialSource(source.url)
      const parsed = source.parser(html)
      const sourceQuotes = buildQuotesForSource(source, parsed)

      if (!sourceQuotes.length) {
        throw new Error('No se encontraron cotizaciones principales en la fuente.')
      }

      sourceQuotes.forEach((quote) => {
        console.log(
          `${source.nombre}: ${quote.monedaCodigo} actualizado para casa ${quote.casaCambioId}`,
        )
      })

      const sourceLastUpdatedAt =
        sourceQuotes.find((quote) => quote.updatedAt)?.updatedAt || startedAt

      appliedQuotes.push(...sourceQuotes)
      sourceStatuses.push({
        id: source.id,
        nombre: source.nombre,
        url: source.url,
        permiteActualizacion: true,
        estado: 'actualizado',
        mensaje:
          source.tipoFuente === 'oficial_general'
            ? 'Actualizado desde fuente oficial general.'
            : 'Actualizado desde fuente oficial.',
        casas: source.casas.map((item) => item.casaCambioId),
        monedas: [...new Set(sourceQuotes.map((quote) => quote.monedaCodigo))],
        updatedCount: sourceQuotes.length,
        error: null,
        lastUpdatedAt: sourceLastUpdatedAt,
        nota: source.nota || null,
      })
    } catch (error) {
      console.warn(`${source.nombre}: ${error.message}`)
      failures.push({
        id: source.id,
        nombre: source.nombre,
        url: source.url,
        error: error.message,
      })
      sourceStatuses.push({
        id: source.id,
        nombre: source.nombre,
        url: source.url,
        permiteActualizacion: true,
        estado: 'error',
        mensaje: 'No se pudo actualizar desde la fuente oficial.',
        casas: source.casas.map((item) => item.casaCambioId),
        monedas: [],
        updatedCount: 0,
        error: error.message,
        lastUpdatedAt: null,
        nota: source.nota || null,
      })
      markRuntimeQuotesWithSourceError(source, error.message)
    }
  }

  if (appliedQuotes.length) {
    applyRuntimeUpdates(appliedQuotes)

    if (typeof persist === 'function') {
      await persist(appliedQuotes)
    }
  }

  updateStatus = {
    lastRunAt: startedAt,
    lastSuccessAt: appliedQuotes.length ? startedAt : updateStatus.lastSuccessAt,
    updatedCount: appliedQuotes.length,
    errorCount: failures.length,
    unavailableCount: sourceStatuses.filter(
      (source) => source.estado === 'no_disponible',
    ).length,
    failures,
    sources: sourceStatuses,
    updating: false,
    reason,
  }
  updating = false

  console.log('Actualización finalizada')

  return getUpdateStatus()
}

function scheduleExchangeUpdates({ persist } = {}) {
  if (updateTask) {
    return updateTask
  }

  updateTask = cron.schedule('0 * * * *', () => {
    updateExchangeRates({ persist, reason: 'cron' }).catch((error) => {
      console.error(`Error en actualización programada: ${error.message}`)
    })
  })

  return updateTask
}

async function fetchOfficialSource(url) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  try {
    const response = await fetch(url, {
      headers: {
        'user-agent': USER_AGENT,
        accept:
          'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
      signal: controller.signal,
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    return response.text()
  } finally {
    clearTimeout(timeout)
  }
}

function buildQuotesForSource(source, parsed) {
  const quotes = []

  source.casas.forEach((houseSource) => {
    const rates =
      parsed.branches?.[houseSource.blockIndex]?.rates ||
      parsed.rates ||
      parsed.branches?.[0]?.rates ||
      {}

    Object.entries(rates).forEach(([codigo, rate]) => {
      const currency = monedas.find((item) => item.codigo === codigo)

      if (!currency || !Number.isFinite(rate.compra) || !Number.isFinite(rate.venta)) {
        return
      }

      quotes.push({
        casaCambioId: houseSource.casaCambioId,
        monedaId: currency.id,
        monedaCodigo: currency.codigo,
        compra: rate.compra,
        venta: rate.venta,
        variacion: Number.isFinite(rate.variacion) ? rate.variacion : 0,
        fuente: source.url,
        fuenteNombre: source.nombre,
        fuenteTipo: source.tipoFuente,
        esReal: true,
        estadoActualizacion: 'oficial',
        mensajeActualizacion:
          source.tipoFuente === 'oficial_general'
            ? 'Actualizado desde fuente oficial general.'
            : 'Actualizado desde fuente oficial.',
        sucursalFuente: houseSource.sucursal,
        cotizacionCompartida: Boolean(houseSource.shared),
        updatedAt: rate.updatedAt || parsed.updatedAt || new Date().toISOString(),
      })
    })
  })

  return quotes
}

function applyRuntimeUpdates(updates) {
  updates.forEach((update) => {
    const index = runtimeQuotes.findIndex(
      (quote) =>
        quote.casaCambioId === update.casaCambioId &&
        quote.monedaId === update.monedaId,
    )
    const existing = index >= 0 ? runtimeQuotes[index] : null
    const next = {
      ...(existing || {
        id: nextRuntimeQuoteId,
        casaCambioId: update.casaCambioId,
        monedaId: update.monedaId,
      }),
      ...update,
      id: existing?.id || nextRuntimeQuoteId++,
      actualizadoEn: update.updatedAt,
      updatedAt: update.updatedAt,
      updated_at: update.updatedAt,
      tendencia: {
        direccion: update.variacion < 0 ? 'baja' : 'sube',
        variacion: update.variacion,
        etiqueta: update.esReal
          ? 'Variación de fuente oficial; gráfica referencial'
          : 'Tendencia de ejemplo',
        historial: buildReferenceHistory(update.venta, update.variacion),
      },
      historialTendencia: buildReferenceHistory(update.venta, update.variacion),
    }

    if (index >= 0) {
      runtimeQuotes[index] = next
    } else {
      runtimeQuotes.push(next)
    }
  })
}

function markRuntimeQuotesWithSourceError(source, message) {
  const houseIds = new Set(source.casas.map((house) => house.casaCambioId))
  runtimeQuotes = runtimeQuotes.map((quote) => {
    if (!houseIds.has(quote.casaCambioId) || quote.esReal) {
      return quote
    }

    return {
      ...quote,
      estadoActualizacion: 'error',
      mensajeActualizacion: message,
    }
  })
}

function parseLaMoneda(html) {
  const text = htmlToText(html)
  const blocks = text
    .split(/Monedas Principales/i)
    .slice(1)
    .map((part) => part.split(/Arbitraje/i)[0])
    .filter((part) => /DOLAR|REAL|PESOS|EURO/i.test(part))

  const branches = blocks.map((block) => ({
    rates: parseNamedRateBlock(block, [
      { codigo: 'USD', names: [/DOLAR/i] },
      { codigo: 'BRL', names: [/REAL/i] },
      { codigo: 'ARS', names: [/PESOS/i] },
      { codigo: 'EUR', names: [/EURO/i] },
    ]),
  }))

  return { branches }
}

function parseCambiosChaco(html) {
  const text = htmlToText(html)

  return {
    rates: parseNamedRateBlock(text, [
      { codigo: 'USD', names: [/D[oó]lar Americano/i, /US Dollar/i] },
      { codigo: 'BRL', names: [/Real(?: brasile[ñn]o)?/i, /Brazilian Real/i] },
      { codigo: 'ARS', names: [/Peso Argentino/i, /Argentine Peso/i] },
      { codigo: 'EUR', names: [/Euro/i] },
    ]),
  }
}

function parseOrienteCambios(html) {
  const text = htmlToText(html)
  const agencyStart = text.search(/Cotizaciones de Monedas por Agencia/i)
  const section = agencyStart >= 0 ? text.slice(agencyStart) : text
  const tableStart = section.search(/Símbolo\s+Compra\s+Venta/i)
  const tableWithRest = tableStart >= 0 ? section.slice(tableStart) : section
  const tableEnd = tableWithRest.search(/Última actualización:/i)
  const firstAgencyTable =
    tableEnd >= 0 ? tableWithRest.slice(0, tableEnd) : tableWithRest
  const updateMatch = tableWithRest.match(
    /Última actualización:\s*(\d{2}\/\d{2}\/\d{4})\s+(\d{2}:\d{2})/i,
  )
  const updatedAt = updateMatch
    ? parseParaguayDateTime(`${updateMatch[1]} ${updateMatch[2]}`)
    : null

  return {
    updatedAt,
    rates: parseNamedRateBlock(firstAgencyTable, [
      { codigo: 'USD', names: [/D[oó]lar Americano\s+USD/i] },
      { codigo: 'BRL', names: [/Real Brasileño\s+BRL/i] },
      { codigo: 'ARS', names: [/Peso Argentino\s+ARS/i] },
      { codigo: 'EUR', names: [/Euro\s+EUR/i] },
    ]),
  }
}

function parseYrendague(html) {
  const text = htmlToText(html)
  const rates = {}
  const specs = [
    { codigo: 'USD', regex: /(?:USD\s*[–-]\s*D[oó]lar|D[oó]lar\s+USD)\s+PYG\s+([0-9.,]+)\s+([0-9.,]+)\s+([-+0-9.,]+)?/i },
    { codigo: 'BRL', regex: /(?:BRL\s*[–-]\s*Real|Real\s+BRL)\s+PYG\s+([0-9.,]+)\s+([0-9.,]+)\s+([-+0-9.,]+)?/i },
    { codigo: 'ARS', regex: /(?:ARS\s*[–-]\s*Peso|Peso\s+ARS)\s+PYG\s+([0-9.,]+)\s+([0-9.,]+)\s+([-+0-9.,]+)?/i },
    { codigo: 'EUR', regex: /(?:EUR\s*[–-]\s*Euro|Euro\s+EUR)\s+PYG\s+([0-9.,]+)\s+([0-9.,]+)\s+([-+0-9.,]+)?/i },
  ]

  specs.forEach((spec) => {
    const match = text.match(spec.regex)
    if (match) {
      rates[spec.codigo] = {
        compra: parseRateNumber(match[1], spec.codigo),
        venta: parseRateNumber(match[2], spec.codigo),
        variacion: parseVariation(match[3]),
      }
    }
  })

  if (!Object.keys(rates).length) {
    return {
      rates: parseNamedRateBlock(text, [
        { codigo: 'USD', names: [/D[oó]lar Americano/i] },
        { codigo: 'BRL', names: [/Real brasile[ñn]o/i] },
        { codigo: 'ARS', names: [/Peso argentino/i] },
        { codigo: 'EUR', names: [/Euro/i] },
      ]),
    }
  }

  return { rates }
}

function parseMaxicambios(html) {
  const text = htmlToText(html)
  const rates = {}
  const specs = [
    { codigo: 'USD', regex: /D[oó]lar\s+Compra\s+([0-9.,]+)\s+Venta\s+([0-9.,]+)/i },
    { codigo: 'ARS', regex: /Peso(?:\s+Arg)?\s+Compra\s+([0-9.,]+)\s+Venta\s+([0-9.,]+)/i },
    { codigo: 'BRL', regex: /Real\s+Compra\s+([0-9.,]+)\s+Venta\s+([0-9.,]+)/i },
    { codigo: 'EUR', regex: /Euro\s+Compra\s+([0-9.,]+)\s+Venta\s+([0-9.,]+)/i },
  ]

  specs.forEach((spec) => {
    const match = text.match(spec.regex)
    if (match) {
      rates[spec.codigo] = {
        compra: parseRateNumber(match[1], spec.codigo),
        venta: parseRateNumber(match[2], spec.codigo),
        variacion: 0,
      }
    }
  })

  return { rates }
}

function parseNamedRateBlock(text, specs) {
  const rates = {}

  specs.forEach((spec) => {
    const match = findCurrencyMatch(text, spec.names)

    if (match) {
      rates[spec.codigo] = {
        compra: parseRateNumber(match.compra, spec.codigo),
        venta: parseRateNumber(match.venta, spec.codigo),
        variacion: parseVariation(match.variacion),
      }
    }
  })

  return rates
}

function findCurrencyMatch(text, names) {
  for (const name of names) {
    const match = text.match(
      new RegExp(
        `${name.source}[\\s\\S]{0,140}?([0-9][0-9.,]*)\\s+([0-9][0-9.,]*)\\s*([-+]?\\d[\\d.,]*\\s*%)?`,
        'i',
      ),
    )

    if (match) {
      return {
        compra: match[1],
        venta: match[2],
        variacion: match[3],
      }
    }
  }

  return null
}

function parseRateNumber(value, currencyCode) {
  const raw = String(value || '').trim()

  if (!raw) {
    return NaN
  }

  if (currencyCode === 'ARS') {
    if (raw.includes(',')) {
      return Number(raw.replace(/\./g, '').replace(',', '.'))
    }

    return Number(raw)
  }

  if (/,\d{1,3}$/.test(raw) && !/\.\d{3}$/.test(raw)) {
    return Number(raw.replace(/\./g, '').replace(',', '.'))
  }

  return Number(raw.replace(/\./g, '').replace(',', '.'))
}

function parseVariation(value) {
  if (!value) {
    return 0
  }

  const normalized = String(value)
    .replace('%', '')
    .replace(/\s/g, '')
    .replace(',', '.')
  const parsed = Number(normalized)

  return Number.isFinite(parsed) ? parsed : 0
}

function parseParaguayDateTime(value) {
  const match = String(value || '').match(
    /(\d{2})\/(\d{2})\/(\d{4})\s+(\d{2}):(\d{2})/,
  )

  if (!match) {
    return null
  }

  const [, day, month, year, hour, minute] = match

  return new Date(
    Number(year),
    Number(month) - 1,
    Number(day),
    Number(hour),
    Number(minute),
  ).toISOString()
}

function buildReferenceHistory(value, variation = 0) {
  const base = Number(value || 0)
  const direction = variation < 0 ? -1 : 1
  const step = Math.max(Math.abs(base * 0.002), base < 10 ? 0.02 : 2)
  const decimals = base < 10 ? 2 : 0

  return [0, 1, 2, 3, 4, 5].map((index) =>
    Number((base + (index - 2.5) * step * direction).toFixed(decimals)),
  )
}

function htmlToText(html) {
  return String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

module.exports = {
  ONE_HOUR_MS,
  decorateCasasCambio,
  ensureFreshRates,
  getRuntimeQuotes,
  getUpdateStatus,
  scheduleExchangeUpdates,
  sourceConfigs,
  updateExchangeRates,
}
