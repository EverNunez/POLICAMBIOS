const express = require('express')
const cors = require('cors')
require('dotenv').config()

const { checkDatabase, isDatabaseEnabled, query } = require('./db')
const {
  avisos,
  casasCambio,
  integrantes,
  monedas,
} = require('./sampleData')
const {
  ONE_HOUR_MS,
  decorateCasasCambio,
  ensureFreshRates,
  getRuntimeQuotes,
  getUpdateStatus,
  scheduleExchangeUpdates,
  updateExchangeRates,
} = require('./services/ratesUpdaterService')

const app = express()
const port = process.env.PORT || 4000
const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  process.env.FRONTEND_URL,
  process.env.CORS_ORIGIN,
].filter(Boolean)

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true)
        return
      }

      callback(new Error(`Origen no permitido por CORS: ${origin}`))
    },
    credentials: true,
  }),
)
app.use(express.json())

const normalize = (value) =>
  String(value || '')
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

const principalCurrencyOrder = ['PYG', 'USD', 'BRL', 'ARS', 'EUR']

const sortCurrencies = (items) =>
  [...items].sort((a, b) => {
    const aIndex = principalCurrencyOrder.indexOf(a.codigo)
    const bIndex = principalCurrencyOrder.indexOf(b.codigo)
    const aRank = aIndex >= 0 ? aIndex : principalCurrencyOrder.length + 1
    const bRank = bIndex >= 0 ? bIndex : principalCurrencyOrder.length + 1

    if (aRank !== bRank) {
      return aRank - bRank
    }

    return a.codigo.localeCompare(b.codigo)
  })

const buildTrend = (quote) => {
  const base = Number(quote.venta || quote.compra || 0)
  const quoteVariation = Number(quote.variacion)
  const hasSourceVariation = Number.isFinite(quoteVariation) && quoteVariation !== 0
  const isDown = hasSourceVariation
    ? quoteVariation < 0
    : quote.id % 4 === 0 || quote.id % 7 === 0
  const direction = isDown ? 'baja' : 'sube'
  const fallbackVariation = Number((((quote.id % 6) + 1) * 0.12).toFixed(2))
  const signedVariation = hasSourceVariation
    ? quoteVariation
    : isDown
      ? -fallbackVariation
      : fallbackVariation
  const step = Math.max(base * 0.0014, base < 10 ? 0.02 : 2)
  const decimals = base < 10 ? 2 : 0
  const directionFactor = isDown ? -1 : 1
  const history = [0, 1, 2, 3, 4, 5].map((index) =>
    Number((base + (index - 2.5) * step * directionFactor).toFixed(decimals)),
  )

  return {
    direccion: direction,
    variacion: signedVariation,
    etiqueta: quote.esReal
      ? 'Variación de fuente oficial; gráfica referencial'
      : 'Tendencia de ejemplo',
    historial: history,
  }
}

const withTrend = (quote) => {
  const tendencia = quote.tendencia || buildTrend(quote)

  return {
    ...quote,
    tendencia,
    variacion: tendencia.variacion,
    historialTendencia: tendencia.historial,
  }
}

const withHouseAndCurrency = (quote, responseUpdatedAt = new Date().toISOString()) => {
  const house = decorateCasasCambio(casasCambio).find(
    (item) => item.id === quote.casaCambioId,
  )
  const currency = monedas.find((item) => item.id === quote.monedaId)
  const updatedAt =
    quote.updated_at || quote.updatedAt || quote.actualizadoEn || responseUpdatedAt

  return withTrend({
    ...quote,
    casaCambio: house,
    casa_cambio: house,
    moneda: currency,
    actualizadoEn: updatedAt,
    updatedAt,
    updated_at: updatedAt,
  })
}

const filterQuotes = (quotes, { moneda, buscar } = {}) => {
  const currencyFilter = normalize(moneda)
  const searchFilter = normalize(buscar)

  return quotes.filter((quote) => {
    const matchesCurrency =
      !currencyFilter ||
      normalize(quote.moneda?.codigo) === currencyFilter ||
      normalize(quote.moneda?.nombre) === currencyFilter

    const matchesSearch =
      !searchFilter ||
      normalize(quote.casaCambio?.nombre).includes(searchFilter) ||
      normalize(quote.casaCambio?.direccion).includes(searchFilter)

    return matchesCurrency && matchesSearch
  })
}

const sampleQuotes = () => {
  const responseUpdatedAt = new Date().toISOString()
  return getRuntimeQuotes().map((quote) =>
    withHouseAndCurrency(quote, responseUpdatedAt),
  )
}

const getQuotes = ({ moneda, buscar } = {}) =>
  filterQuotes(sampleQuotes(), { moneda, buscar })

const readWithFallback = async (loader, fallback) => {
  if (!isDatabaseEnabled()) {
    return {
      data: fallback,
      source: 'sample',
    }
  }

  try {
    return {
      data: await loader(),
      source: 'database',
    }
  } catch (error) {
    console.warn(`Usando datos de ejemplo: ${error.message}`)

    return {
      data: fallback,
      source: 'sample',
      warning: 'No se pudo leer PostgreSQL. Se usaron datos de ejemplo.',
    }
  }
}

const loadMonedas = () =>
  readWithFallback(async () => {
    const result = await query(`
      SELECT
        id,
        codigo,
        nombre,
        pais,
        simbolo,
        es_base AS "esBase",
        es_principal AS "esPrincipal",
        activo
      FROM monedas
      WHERE activo = TRUE AND es_principal = TRUE
      ORDER BY es_base DESC, codigo ASC
    `)

    return sortCurrencies(result.rows)
  }, sortCurrencies(monedas.filter((currency) => currency.esPrincipal)))

const loadCasasCambio = () =>
  readWithFallback(async () => {
    const result = await query(`
      SELECT
        cc.id,
        cc.nombre,
        cc.direccion,
        cc.telefono,
        cc.horario,
        cc.sitio_web AS "sitioWeb",
        cc.sitio_web AS website,
        cc.sitio_web AS "urlOficial",
        cc.fuente_cotizacion AS "fuenteCotizacion",
        cc.fuente_cotizacion AS fuente_cotizacion,
        cc.permite_actualizacion AS "permiteActualizacion",
        cc.permite_actualizacion AS permite_actualizacion,
        cc.mapa_url AS "mapaUrl",
        cc.descripcion,
        COALESCE(
          ARRAY_AGG(DISTINCT m.codigo) FILTER (WHERE m.codigo IS NOT NULL),
          ARRAY[]::VARCHAR[]
        ) AS monedas
      FROM casas_cambio cc
      LEFT JOIN cotizaciones c ON c.casa_cambio_id = cc.id
      LEFT JOIN monedas m ON m.id = c.moneda_id
      GROUP BY cc.id
      ORDER BY cc.nombre ASC
    `)

    return decorateCasasCambio(result.rows)
  }, decorateCasasCambio(casasCambio))

const loadAvisos = () =>
  readWithFallback(async () => {
    const result = await query(`
      SELECT id, titulo, descripcion, tipo, fecha
      FROM avisos
      ORDER BY fecha DESC, id DESC
    `)

    return result.rows
  }, avisos)

const loadIntegrantes = () =>
  readWithFallback(async () => {
    const result = await query(`
      SELECT
        id,
        nombre,
        rol,
        cargo_tecnico AS "cargoTecnico",
        descripcion
      FROM integrantes
      ORDER BY id ASC
    `)

    return result.rows
  }, integrantes)

const loadCotizaciones = ({ moneda, buscar } = {}) => {
  const fallback = getQuotes({ moneda, buscar })

  return readWithFallback(async () => {
    const params = []
    const where = []

    if (moneda) {
      params.push(`%${moneda}%`)
      where.push(
        `(m.codigo ILIKE $${params.length} OR m.nombre ILIKE $${params.length})`,
      )
    }

    if (buscar) {
      params.push(`%${buscar}%`)
      where.push(
        `(cc.nombre ILIKE $${params.length} OR cc.direccion ILIKE $${params.length})`,
      )
    }

    const result = await query(
      `
        SELECT
          c.id,
          c.casa_cambio_id AS "casaCambioId",
          c.moneda_id AS "monedaId",
          c.compra::FLOAT AS compra,
          c.venta::FLOAT AS venta,
          c.variacion::FLOAT AS variacion,
          c.tendencia,
          c.fuente,
          c.es_real AS "esReal",
          COALESCE(c.updated_at, c.actualizado_en) AS "actualizadoEn",
          COALESCE(c.updated_at, c.actualizado_en) AS "updatedAt",
          COALESCE(c.updated_at, c.actualizado_en) AS updated_at,
          JSON_BUILD_OBJECT(
            'id', cc.id,
            'nombre', cc.nombre,
            'direccion', cc.direccion,
            'telefono', cc.telefono,
            'horario', cc.horario,
            'sitioWeb', cc.sitio_web,
            'website', cc.sitio_web,
            'urlOficial', cc.sitio_web,
            'fuenteCotizacion', cc.fuente_cotizacion,
            'fuente_cotizacion', cc.fuente_cotizacion,
            'permiteActualizacion', cc.permite_actualizacion,
            'permite_actualizacion', cc.permite_actualizacion,
            'mapaUrl', cc.mapa_url,
            'descripcion', cc.descripcion
          ) AS "casaCambio",
          JSON_BUILD_OBJECT(
            'id', cc.id,
            'nombre', cc.nombre,
            'direccion', cc.direccion,
            'telefono', cc.telefono,
            'horario', cc.horario,
            'sitioWeb', cc.sitio_web,
            'website', cc.sitio_web,
            'urlOficial', cc.sitio_web,
            'fuenteCotizacion', cc.fuente_cotizacion,
            'fuente_cotizacion', cc.fuente_cotizacion,
            'permiteActualizacion', cc.permite_actualizacion,
            'permite_actualizacion', cc.permite_actualizacion,
            'mapaUrl', cc.mapa_url,
            'descripcion', cc.descripcion
          ) AS casa_cambio,
          JSON_BUILD_OBJECT(
            'id', m.id,
            'codigo', m.codigo,
            'nombre', m.nombre,
            'pais', m.pais,
            'simbolo', m.simbolo,
            'esBase', m.es_base,
            'esPrincipal', m.es_principal,
            'activo', m.activo
          ) AS moneda
        FROM cotizaciones c
        INNER JOIN casas_cambio cc ON cc.id = c.casa_cambio_id
        INNER JOIN monedas m ON m.id = c.moneda_id
        ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
        ORDER BY m.codigo ASC, cc.nombre ASC
      `,
      params,
    )

    const decoratedHouses = decorateCasasCambio(
      result.rows
        .map((quote) => quote.casaCambio)
        .filter(Boolean),
    )

    return result.rows.map((quote) => {
      const updatedAt =
        quote.updated_at || quote.updatedAt || quote.actualizadoEn || new Date()
      const casaCambio =
        decoratedHouses.find((house) => house.id === quote.casaCambio?.id) ||
        quote.casaCambio

      return withTrend({
        ...quote,
        casaCambio,
        casa_cambio: casaCambio,
        actualizadoEn: updatedAt,
        updatedAt,
        updated_at: updatedAt,
      })
    })
  }, fallback)
}

const bestForCurrency = (codigoMoneda, quotes) => {
  const currencyQuotes = filterQuotes(quotes, { moneda: codigoMoneda })

  if (!currencyQuotes.length) {
    return null
  }

  const bestBuy = [...currencyQuotes].sort((a, b) => a.venta - b.venta)[0]
  const bestSell = [...currencyQuotes].sort((a, b) => b.compra - a.compra)[0]

  return {
    moneda: currencyQuotes[0].moneda,
    comprar: {
      tipo: 'Mejor lugar para comprar',
      casaCambio: bestBuy.casaCambio,
      cotizacion: bestBuy,
      motivo: 'Tiene la venta más baja para esta moneda.',
    },
    vender: {
      tipo: 'Mejor lugar para vender',
      casaCambio: bestSell.casaCambio,
      cotizacion: bestSell,
      motivo: 'Tiene la compra más alta para esta moneda.',
    },
  }
}

const bestByAmount = ({
  quotes,
  moneda = 'USD',
  operacion = 'comprar',
  monto = 1000,
}) => {
  const amount = Number(monto)
  const currencyQuotes = filterQuotes(quotes, { moneda })

  if (!Number.isFinite(amount) || amount <= 0 || !currencyQuotes.length) {
    return null
  }

  const results = currencyQuotes.map((quote) => {
    if (operacion === 'vender') {
      return {
        casaCambio: quote.casaCambio,
        cotizacion: quote,
        recibis: amount * quote.compra,
        monedaResultado: 'PYG',
      }
    }

    return {
      casaCambio: quote.casaCambio,
      cotizacion: quote,
      recibis: amount / quote.venta,
      monedaResultado: quote.moneda.codigo,
    }
  })

  return results.sort((a, b) => b.recibis - a.recibis)[0]
}

const persistOfficialQuotes = async (quotes) => {
  if (!isDatabaseEnabled() || !quotes.length) {
    return
  }

  for (const quote of quotes) {
    await query(
      `
        INSERT INTO cotizaciones (
          casa_cambio_id,
          moneda_id,
          compra,
          venta,
          variacion,
          tendencia,
          fuente,
          es_real,
          actualizado_en,
          updated_at
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
        ON CONFLICT (casa_cambio_id, moneda_id) DO UPDATE SET
          compra = EXCLUDED.compra,
          venta = EXCLUDED.venta,
          variacion = EXCLUDED.variacion,
          tendencia = EXCLUDED.tendencia,
          fuente = EXCLUDED.fuente,
          es_real = EXCLUDED.es_real,
          actualizado_en = CURRENT_TIMESTAMP,
          updated_at = CURRENT_TIMESTAMP
      `,
      [
        quote.casaCambioId,
        quote.monedaId,
        quote.compra,
        quote.venta,
        quote.variacion || 0,
        quote.variacion < 0 ? 'baja' : 'sube',
        quote.fuente,
        quote.esReal,
      ],
    )
  }
}

const refreshIfStale = () =>
  ensureFreshRates({
    maxAgeMs: ONE_HOUR_MS,
    persist: isDatabaseEnabled() ? persistOfficialQuotes : null,
  }).catch((error) => {
    console.warn(`No se pudo refrescar automáticamente: ${error.message}`)
  })

const sendData = (res, data, meta = {}) => {
  res.json({
    ok: true,
    source: meta.source || 'sample',
    notice: 'Datos de ejemplo para presentación académica.',
    lastUpdated: new Date().toISOString(),
    data,
    ...meta,
  })
}

app.get('/', (req, res) => {
  res.json({
    ok: true,
    message: 'API de POLICAMBIOS funcionando',
    docs: {
      cotizaciones: '/api/cotizaciones',
      actualizarCotizaciones: 'POST /api/cotizaciones/actualizar',
      estadoActualizacion: '/api/estado-actualizacion',
      casasCambio: '/api/casas-cambio',
      monedas: '/api/monedas',
      monedasPrincipales: '/api/monedas/principales',
      avisos: '/api/avisos',
      mejorOpcion: '/api/mejor-opcion',
    },
  })
})

app.get('/api/health', async (req, res) => {
  const database = await checkDatabase()

  res.json({
    ok: true,
    status: 'ok',
    service: 'POLICAMBIOS backend',
    database,
  })
})

app.get('/api/info', (req, res) => {
  sendData(res, {
    name: 'POLICAMBIOS',
    description:
      'Comparador académico de cotizaciones y casas de cambio del centro de Ciudad del Este.',
    frontend: 'React + Vite + Tailwind CSS',
    backend: 'Node.js + Express.js',
    database: 'PostgreSQL',
    city: 'Centro de Ciudad del Este, Paraguay',
  })
})

app.get('/api/cotizaciones', async (req, res, next) => {
  try {
    await refreshIfStale()
    const result = await loadCotizaciones({
      moneda: req.query.moneda,
      buscar: req.query.buscar,
    })

    sendData(res, result.data, {
      source: result.source,
      warning: result.warning,
      total: result.data.length,
      filters: {
        moneda: req.query.moneda || null,
        buscar: req.query.buscar || null,
      },
    })
  } catch (error) {
    next(error)
  }
})

app.post('/api/cotizaciones/actualizar', async (req, res, next) => {
  try {
    const estado = await updateExchangeRates({
      persist: isDatabaseEnabled() ? persistOfficialQuotes : null,
      reason: 'manual',
    })
    const result = await loadCotizaciones({
      moneda: req.query.moneda,
      buscar: req.query.buscar,
    })

    sendData(
      res,
      {
        estado,
        cotizaciones: result.data,
      },
      {
        source: result.source,
        warning: result.warning,
        total: result.data.length,
        message:
          estado.updatedCount > 0
            ? 'Cotizaciones actualizadas'
            : 'No se pudo actualizar desde la fuente oficial',
      },
    )
  } catch (error) {
    next(error)
  }
})

app.get('/api/estado-actualizacion', (req, res) => {
  sendData(res, getUpdateStatus(), {
    source: 'runtime',
  })
})

app.get('/api/casas-cambio', async (req, res, next) => {
  try {
    const result = await loadCasasCambio()

    sendData(res, result.data, {
      source: result.source,
      warning: result.warning,
      total: result.data.length,
    })
  } catch (error) {
    next(error)
  }
})

app.get('/api/monedas', async (req, res, next) => {
  try {
    const result = await loadMonedas()

    sendData(res, result.data, {
      source: result.source,
      warning: result.warning,
      total: result.data.length,
    })
  } catch (error) {
    next(error)
  }
})

app.get('/api/monedas/principales', async (req, res, next) => {
  try {
    const result = await loadMonedas()

    sendData(res, result.data, {
      source: result.source,
      warning: result.warning,
      total: result.data.length,
    })
  } catch (error) {
    next(error)
  }
})

app.get('/api/avisos', async (req, res, next) => {
  try {
    const result = await loadAvisos()

    sendData(res, result.data, {
      source: result.source,
      warning: result.warning,
      total: result.data.length,
    })
  } catch (error) {
    next(error)
  }
})

app.get('/api/integrantes', async (req, res, next) => {
  try {
    const result = await loadIntegrantes()

    sendData(res, result.data, {
      source: result.source,
      warning: result.warning,
      total: result.data.length,
    })
  } catch (error) {
    next(error)
  }
})

app.get('/api/mejor-opcion', async (req, res, next) => {
  try {
    await refreshIfStale()
    const quotesResult = await loadCotizaciones()
    const monedasAnalizadas = [
      ...new Set(
        quotesResult.data
          .map((quote) => quote.moneda?.codigo)
          .filter((codigo) => codigo && codigo !== 'PYG'),
      ),
    ]
    const resumen = monedasAnalizadas
      .map((codigo) => bestForCurrency(codigo, quotesResult.data))
      .filter(Boolean)
    const porMonto = bestByAmount({
      quotes: quotesResult.data,
      moneda: req.query.moneda,
      operacion: req.query.operacion || 'comprar',
      monto: req.query.monto || 1000,
    })

    sendData(
      res,
      {
        resumen,
        porMonto,
        parametros: {
          moneda: req.query.moneda || 'USD',
          operacion: req.query.operacion || 'comprar',
          monto: Number(req.query.monto || 1000),
        },
      },
      {
        source: quotesResult.source,
        warning: quotesResult.warning,
      },
    )
  } catch (error) {
    next(error)
  }
})

app.use((req, res) => {
  res.status(404).json({
    ok: false,
    error: 'Ruta no encontrada',
    path: req.originalUrl,
  })
})

app.use((error, req, res, next) => {
  console.error(error)
  res.status(500).json({
    ok: false,
    error: 'Error interno del servidor',
    detail:
      process.env.NODE_ENV === 'production'
        ? 'Contacta al administrador.'
        : error.message,
  })
})

app.listen(port, () => {
  console.log(`Backend de POLICAMBIOS iniciado en http://localhost:${port}`)
  scheduleExchangeUpdates({
    persist: isDatabaseEnabled() ? persistOfficialQuotes : null,
  })
  updateExchangeRates({
    persist: isDatabaseEnabled() ? persistOfficialQuotes : null,
    reason: 'startup',
  }).catch((error) => {
    console.warn(`No se pudo actualizar al iniciar: ${error.message}`)
  })
})
