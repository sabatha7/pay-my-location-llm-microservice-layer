import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { randomUUID } from 'crypto'

const app = new Hono()

// 🗄️ in-memory job store (replace later)
const jobs = new Map()

// =========================
// 📨 REQUEST
// =========================
app.post('/request', async (c) => {
  const body = await c.req.json()
  const jobId = randomUUID()

  jobs.set(jobId, {
    status: 'pending',
    result: null
  })

  // 🚀 async execution (non-blocking)
  runLLMJob(jobId, body)

  return c.json({ jobId })
})

// =========================
// 📊 STATUS
// =========================
app.get('/status/:id', (c) => {
  const job = jobs.get(c.req.param('id'))

  if (!job) return c.json({ error: 'Not found' }, 404)

  return c.json({ status: job.status })
})

// =========================
// 📬 RESPONSE
// =========================
app.get('/response/:id', (c) => {
  const job = jobs.get(c.req.param('id'))

  if (!job) return c.json({ error: 'Not found' }, 404)

  if (job.status !== 'done') {
    return c.json({ status: job.status })
  }

  return c.json({ result: job.result })
})

serve({
  fetch: app.fetch,
  port: 3000
}, (info) => {
  console.log(`Server is running on http://localhost:${info.port}`)
})
