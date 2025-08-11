// POST /api/share { secretId, expiryHours, oneTime, passphrase }
// DELETE /api/share/:token -> revoke

const express = require('express')
const router = express.Router()
const db = require('../server/lib/db')

router.post('/', async (req,res)=>{
  const { secretId, expiryHours = 1, oneTime = true, passphrase } = req.body
  // validate ownership
  const s = await db.query('SELECT id,owner FROM secrets WHERE id=$1', [secretId])
  if(!s.rows.length || s.rows[0].owner !== req.user.id) return res.status(403).json({ message:'Forbidden' })
  const token = require('crypto').randomBytes(12).toString('hex')
  const expiresAt = new Date(Date.now() + expiryHours*3600*1000)
  await db.query('INSERT INTO shares (token, secret_id, expires_at, one_time, passphrase) VALUES ($1,$2,$3,$4,$5)', [token, secretId, expiresAt, oneTime, passphrase || null])
  const url = `${process.env.APP_URL}/s/${token}`
  await db.query('INSERT INTO activity (owner,text,at) VALUES ($1,$2,NOW())', [req.user.id, `Created share link for ${secretId}`])
  res.json({ url })
})

router.delete('/:token', async (req,res)=>{
  await db.query('DELETE FROM shares WHERE token=$1 AND owner=$2', [req.params.token, req.user.id])
  res.json({ ok:true })
})

module.exports = router