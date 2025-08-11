// Serverless pseudo-code (Node/Express-style) for Vercel/Netlify
// Routes: POST /api/auth/signin { password }, GET /api/auth/me, POST /api/auth/signout

const express = require('express')
const router = express.Router()
const { checkAttempts, recordAttempt, lockApp } = require('../server/lib/locks')
const jwt = require('jsonwebtoken')

const JWT_SECRET = process.env.JWT_SECRET
const MAX_ATTEMPTS = Number(process.env.MAX_ATTEMPTS || 5)
const WARN_AFTER = Number(process.env.WARN_AFTER || 2)

// In a real app, member password hash would be stored securely in DB
const MEMBER_HASH = process.env.MEMBER_HASH || '$2b$12$SAMPLE' // bcrypt hash

router.post('/signin', async (req, res) => {
  const { password } = req.body
  const attempts = await checkAttempts('app')
  if(attempts.locked) return res.status(403).json({ message: 'App locked', lockedUntil: attempts.lockedUntil })

  // verify password (bcrypt.compare in production)
  const ok = (password === process.env.MEMBER_PASSWORD) // demo only
  if(!ok){
    await recordAttempt('app')
    const remaining = Math.max(0, MAX_ATTEMPTS - attempts.count - 1)
    if(remaining <= 0){
      await lockApp('app')
      return res.status(403).json({ message:'App locked for 24 hours' })
    }
    let resp = { message: 'Invalid password' }
    if(attempts.count + 1 >= WARN_AFTER) resp.warn = `⚠ You have ${remaining} attempts remaining before a 24-hour lockout.`
    return res.status(401).json(resp)
  }

  // success: issue JWT cookie
  const token = jwt.sign({ id: 'member', role: 'member' }, JWT_SECRET, { expiresIn: '30d' })
  // set cookie (for serverless adapt)
  res.cookie('ss_token', token, { httpOnly: true, secure: true, sameSite: 'lax' })
  return res.json({ user: { id: 'member' } })
})

module.exports = router