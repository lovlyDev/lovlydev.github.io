import { defineConfig } from 'vite'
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

// Serve the release track from the same origin so the Web Audio analyser works.
// Only the resulting audio is public. The source URL stays in the build environment.
async function releaseTrack() {
  const url = process.env.TRACK_URL
  if (!url) return
  if (new URL(url).protocol !== 'https:') throw new Error('TRACK_URL requires HTTPS')
  const response = await fetch(url, { signal: AbortSignal.timeout(60000) })
  if (!response.ok) throw new Error(`Track download failed (HTTP ${response.status})`)
  const bytes = new Uint8Array(await response.arrayBuffer())
  const id3 = bytes[0] === 73 && bytes[1] === 68 && bytes[2] === 51
  const frame = bytes[0] === 255 && (bytes[1] & 224) === 224
  if (!id3 && !frame) throw new Error('TRACK_URL must serve an MP3 file')
  this.emitFile({ type: 'asset', fileName: 'holod.mp3', source: bytes })
}

export default defineConfig({
  plugins: [
    tailwindcss(),
    { name: 'release-track', apply: 'build', buildStart: releaseTrack },
    { name: 'local-views', configureServer: localViews, configurePreviewServer: localViews },
  ],
})
