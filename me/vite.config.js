import { defineConfig } from 'vite'
import { assetBase } from './assetBase.js'
import tailwindcss from '@tailwindcss/vite'
import { DatabaseSync } from 'node:sqlite'
import { mkdirSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { onRequestGet, onRequestPost } from './functions/api/views.js'

// Exercise the same handlers as Pages with a local, persistent SQLite database.
function localViews(server) {
  const dir = join(homedir(), '.cache', 'lovlydev-me')
  mkdirSync(dir, { recursive: true })
  const sqlite = new DatabaseSync(join(dir, 'preview.sqlite'))
  sqlite.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'))
  server.httpServer?.once('close', () => sqlite.close())
  const DB = {
    prepare(sql) {
      const stmt = sqlite.prepare(sql)
      return {
        bind: value => ({ run: () => stmt.run(value) }),
        first: () => stmt.get(),
        all: () => ({ results: stmt.all() }),
      }
    },
  }
  server.middlewares.use('/api/views', async (req, res, next) => {
    try {
      const post = req.method === 'POST'
      const request = new Request('http://localhost/api/views', {
        headers: req.headers, method: req.method,
        ...(post && { body: req, duplex: 'half' }),
      })
      const handler = post ? onRequestPost : onRequestGet
      const response = await handler({ request, env: { DB, STATS_TOKEN: process.env.STATS_TOKEN || 'preview' } })
      res.writeHead(response.status, Object.fromEntries(response.headers))
      res.end(await response.text())
    } catch (error) {
      next(error)
    }
  })
}

export default defineConfig({
  base: assetBase,
  plugins: [
    tailwindcss(),
    { name: 'local-views', configureServer: localViews, configurePreviewServer: localViews },
  ],
})
