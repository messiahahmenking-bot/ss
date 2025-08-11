// Public route: GET /s/:token -> renders minimal page or returns JSON (CORS safe)
// When viewed: validate expiry, decrypt server-side with passphrase if provided, handle one-time deletion, increment view counter, store minimal audit (viewer IP) — keep plaintext transmission over TLS only.

const express = require('express')
const router = express.Router()
const db = require('../server/lib/db')
const { decrypt } = require('../server/lib/crypto')

router.get('/:token', async (req,res)=>{
  const token = req.params.token
  const row = await db.query('SELECT s.id as secret_id, s.ciphertext, sh.* FROM shares sh JOIN secrets s ON sh.secret_id=s.id WHERE sh.token=$1', [token])
  if(!row.rows.length) return res.status(404).send('Not found')
  const rec = row.rows[0]
  if(new Date(rec.expires_at) < new Date()) return res.status(410).send('Expired')
  try{
    const plain = await decrypt(rec.ciphertext, rec.passphrase || '')
    // handle one-time
    if(rec.one_time){ await db.query('DELETE FROM shares WHERE token=$1', [token]) }
    await db.query('UPDATE shares SET views = views + 1 WHERE token=$1', [token])
    // render minimal page — avoid storing viewer info beyond counts unless needed
    return res.send(`<html><body><pre>${plain}</pre></body></html>`)
  }catch(e){ return res.status(403).send('Unable to decrypt') }
})

module.exports = router