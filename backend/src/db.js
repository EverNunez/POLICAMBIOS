const { Pool } = require('pg')

const connectionString = process.env.DATABASE_URL
const useDatabase = Boolean(connectionString) && process.env.USE_DATABASE !== 'false'
const useSsl =
  process.env.DB_SSL === 'true' ||
  process.env.PGSSLMODE === 'require' ||
  process.env.RENDER === 'true'

const pool =
  useDatabase && connectionString
    ? new Pool({
        connectionString,
        ssl: useSsl ? { rejectUnauthorized: false } : undefined,
      })
    : null

const query = (text, params) => {
  if (!pool) {
    throw new Error('PostgreSQL no esta activado. Configura DATABASE_URL.')
  }

  return pool.query(text, params)
}

const isDatabaseEnabled = () => Boolean(pool)

const checkDatabase = async () => {
  if (!pool) {
    return {
      enabled: false,
      connected: false,
      message: 'Usando datos de ejemplo. PostgreSQL preparado pero no activado.',
    }
  }

  try {
    await pool.query('SELECT 1')

    return {
      enabled: true,
      connected: true,
      message: 'PostgreSQL conectado correctamente.',
    }
  } catch (error) {
    return {
      enabled: true,
      connected: false,
      message: error.message,
    }
  }
}

module.exports = {
  checkDatabase,
  isDatabaseEnabled,
  query,
}
