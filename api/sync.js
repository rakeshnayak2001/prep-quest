// Cross-device sync for Prep Quest.
// Storage: Upstash Redis (Vercel Marketplace). Reads either the Vercel KV-style
// env names or the native Upstash ones, so either integration works.
import { createHash } from 'node:crypto'

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN

function merge(a, b) {
  if (!a) return b
  if (!b) return a
  const out = { v: 1 }
  for (const k of ['days', 'topics', 'mocks', 'targets']) {
    const A = a[k] || {}, B = b[k] || {}
    const m = { ...A }
    for (const id of Object.keys(B)) if (!m[id] || (B[id].u || 0) > (m[id].u || 0)) m[id] = B[id]
    out[k] = m
  }
  return out
}

async function redis(cmd) {
  const r = await fetch(URL_, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd),
  })
  if (!r.ok) throw new Error('redis ' + r.status)
  return (await r.json()).result
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (!URL_ || !TOKEN) return res.status(501).json({ error: 'sync-not-configured' })

  const key = String((req.method === 'GET' ? req.query.key : req.body?.key) || '')
  if (!/^[a-z0-9]{16,64}$/.test(key)) return res.status(400).json({ error: 'bad-key' })
  const rkey = 'pq:' + createHash('sha256').update(key).digest('hex')

  try {
    const raw = await redis(['GET', rkey])
    const current = raw ? JSON.parse(raw) : null
    if (req.method === 'GET') return res.status(200).json({ state: current })
    if (req.method === 'POST') {
      const incoming = req.body?.state
      if (!incoming || typeof incoming !== 'object') return res.status(400).json({ error: 'bad-state' })
      const merged = merge(current, incoming)
      const str = JSON.stringify(merged)
      if (str.length > 900_000) return res.status(413).json({ error: 'too-large' })
      await redis(['SET', rkey, str])
      return res.status(200).json({ state: merged })
    }
    return res.status(405).json({ error: 'method' })
  } catch (e) {
    return res.status(502).json({ error: 'storage-error' })
  }
}
