import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), {
    name: 'athlivo-netlify-functions-dev-bridge',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const requestUrl = new URL(req.url || '/', 'http://localhost')
        const handlers = {
          '/api/f1': './netlify/functions/f1.mjs',
          '/api/football': './netlify/functions/football.mjs',
        }
        const handlerPath = handlers[requestUrl.pathname]
        if (!handlerPath) return next()
        try {
          const { default: handler } = await import(handlerPath)
          const response = await handler(new Request(requestUrl, { method: req.method || 'GET' }))
          res.statusCode = response.status
          response.headers.forEach((value, key) => res.setHeader(key, value))
          res.end(await response.text())
        } catch {
          res.statusCode = 500
          res.setHeader('content-type', 'application/json; charset=utf-8')
          res.end(JSON.stringify({ status: 'error', message: 'Local sports function failed.' }))
        }
      })
    },
  }],
})
