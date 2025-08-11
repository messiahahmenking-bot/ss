// Endpoints example:
// GET /api/secrets -> list secrets metadata (no plaintext)
// POST /api/secrets -> create secret { name, encryptedBlob, tags, perSecretPassHash? }
// POST /api/secrets/:id/reveal -> reveal secret plaintext (server decrypt & enforce per-secret lockouts & audit)

const express = require('express')
const router = express.Router()
const db = require('../server/lib/db') // pseudocode wrapper
const { encrypt, decrypt } = require('../server/lib/crypto')
const { checkAttempts, recordAttempt, lockKey } = require('../server/lib/locks')

router.get('/', async (req,res)=>{
  const secrets = await db.query('SELECT id,name,tags,locked,created_at FROM secrets WHERE owner=$1', [req.user.id])
  const activity = await db.query('SELECT * FROM activity WHERE owner=$1 ORDER BY at DESC LIMIT 50', [req.user.id])
  res.json({ secrets: secrets.rows, activity: activity.rows })
})

router.post('/', async (req,res)=>{
  const { name, value, tags, perSecretPass } = req.body
  // server-side encrypt with KMS-wrapped key + libsodium
  const ciphertext = await encrypt(value, perSecretPass)
  const r = await db.query('INSERT INTO secrets (owner,name,ciphertext,tags,locked) VALUES ($1,$2,$3,$4,false) RETURNING id', [req.user.id,name,ciphertext,tags])
  await db.query('INSERT INTO activity (owner,text,at) VALUES ($1,$2,NOW())', [req.user.id, `Created secret ${name}`])
  res.json({ id: r.rows[0].id })
})

router.post('/:id/reveal', async (req,res)=>{
  const id = req.params.id
  const attempts = await checkAttempts(`secret:${id}`)
  if(attempts.locked) return res.status(403).json({ locked:true, message:'Secret locked for 24 hours' })

  const row = await db.query('SELECT ciphertext FROM secrets WHERE id=$1 AND owner=$2', [id, req.user.id])
  if(!row.rows.length) return res.status(404).json({ message:'Not found' })
  try{
    const plaintext = await decrypt(row.rows[0].ciphertext, req.body.passphrase)
    // record audit
    await db.query('INSERT INTO activity (owner,text,at) VALUES ($1,$2,NOW())', [req.user.id, `Revealed secret ${id}`])
    // handle one-time reveal flag by deleting or marking
    return res.json({ value: plaintext })
  }catch(e){
    await recordAttempt(`secret:${id}`)
    const remaining = Math.max(0, Number(process.env.MAX_ATTEMPTS || 5) - attempts.count - 1)
    if(remaining <= 0){ await lockKey(id); return res.status(403).json({ locked:true, message:'Key locked' }) }
    let resp = { message:'Incorrect passphrase' }
    if(attempts.count + 1 >= Number(process.env.WARN_AFTER || 2)) resp.warn = `⚠ You have ${remaining} attempts remaining before this key locks for 24 hours.`
    return res.status(401).json(resp)
  }
})

module.exports = router