import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import { execSync } from 'child_process'
import { sessionsRouter } from './routes/sessions.js'
import { operationsRouter } from './routes/operations.js'
import { salesRouter } from './routes/sales.js'
import { acquisitionsRouter } from './routes/acquisitions.js'

const app = new Hono()

// Middleware
app.use('*', logger())
app.use('*', cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowHeaders: ['Content-Type'],
}))

// Health check
app.get('/health', (c) => c.json({ status: 'ok' }))

// Routes
app.route('/api/sessions', sessionsRouter)
app.route('/api/operations', operationsRouter)
app.route('/api/sales', salesRouter)
app.route('/api/acquisitions', acquisitionsRouter)

/**
 * Kills any process using the specified port
 */
function killProcessOnPort(port: number): void {
  try {
    // Find process using the port (works on macOS/Linux)
    const result = execSync(`lsof -ti:${port}`, { encoding: 'utf-8', stdio: 'pipe' }).trim()
    
    if (result) {
      const pids = result.split('\n').filter(pid => pid.trim())
      console.log(`⚠️  Found process(es) using port ${port}: ${pids.join(', ')}`)
      
      // Kill each process
      for (const pid of pids) {
        try {
          execSync(`kill -9 ${pid}`, { stdio: 'pipe' })
          console.log(`✅ Killed process ${pid}`)
        } catch (error) {
          console.log(`⚠️  Could not kill process ${pid}: ${error}`)
        }
      }
      
      // Wait a bit for the port to be released
      setTimeout(() => {}, 500)
    }
  } catch (error) {
    // Port is not in use, which is fine
    // lsof returns non-zero exit code when no process is found
  }
}

const port = 3000

// Kill any process using the port before starting
killProcessOnPort(port)

console.log(`🚀 Server running on http://localhost:${port}`)

serve({
  fetch: app.fetch,
  port,
})
