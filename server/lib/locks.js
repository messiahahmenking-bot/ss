// Attempt counting and lockout logic (pseudocode using Redis)
// Keys used in Redis:
//  - "attempt:app" -> integer count with expiry 24h
//  - "locked:app" -> timestamp until unlocked
//  - "attempt:secret:<id>"

const Redis = require('ioredis')
const redis = new Redis(process.env.REDIS_URL)
const MAX = Number(process.env.MAX_ATTEMPTS || 5)
const LOCK_HOURS = Number(process.env.APP_LOCKOUT_HOURS || 24)

async function checkAttempts(key){
  const count = Number(await redis.get(`attempt:${key}`) || 0)
  const lockedUntil = await redis.get(`locked:${key}`)
  if(lockedUntil && Number(lockedUntil) > Date.now()) return { count, locked: true, lockedUntil: Number(lockedUntil) }
  return { count, locked:false }
}

async function recordAttempt(key){
  const cur = await redis.incr(`attempt:${key}`)
  // set expiry on first attempt
  if(cur === 1) await redis.expire(`attempt:${key}`, LOCK_HOURS * 3600)
  if(cur >= MAX){
    await lockKey(key)
  }
  return cur
}

async function lockKey(key){
  await redis.set(`locked:${key}`, Date.now() + LOCK_HOURS*3600*1000)
  // optionally, delete attempt counter
  await redis.del(`attempt:${key}`)
}

module.exports = { checkAttempts, recordAttempt, lockKey }