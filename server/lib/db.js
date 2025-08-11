// Database wrapper for PostgreSQL (Supabase/Postgres)
// This is a simplified wrapper - in production, use a proper ORM or connection pool

const { Pool } = require('pg')

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
})

// Simple query wrapper
async function query(text, params) {
  const start = Date.now()
  try {
    const res = await pool.query(text, params)
    const duration = Date.now() - start
    console.log('Executed query', { text, duration, rows: res.rowCount })
    return res
  } catch (error) {
    console.error('Database query error:', error)
    throw error
  }
}

// Get client for transactions
async function getClient() {
  return await pool.connect()
}

module.exports = {
  query,
  getClient,
  pool
}