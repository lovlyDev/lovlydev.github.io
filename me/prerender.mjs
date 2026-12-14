import { assetBase } from './assetBase.js'
import { createHash } from 'node:crypto'
import { build } from 'vite'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { readFileSync, writeFileSync, unlinkSync } from 'node:fs'

// Render the same React tree that the browser hydrates. Keep the temporary
// server module out of the public output and resolve React from this project.
const server = await build({
  configFile: false, base: assetBase,
  build: { ssr: 'src/main.jsx', write: false, copyPublicDir: false },
})
const entry = server.output.find(chunk => chunk.isEntry)
const file = new URL('./node_modules/.profile-render.mjs', import.meta.url)
writeFileSync(file, entry.code)
try {
  const { App } = await import(file.href)
  const markup = renderToString(createElement(App))
  const template = readFileSync('dist/index.html', 'utf8')
  if (!markup.includes('<h1>lovlygod') || !markup.includes(assetBase + 'portrait.webp')) {
    throw new Error('Missing first-paint assets')
  }
  // Race the small pre-rendered profile against the main bundle. Neither script
  // waits for the other. Once React owns the root it must never be replaced.
  const preview = `{
    const root = document.getElementById('root')
    if (location.hash !== '#stats' && !root.hasAttribute('data-react')) {
      root.innerHTML = ${JSON.stringify(markup)}
    }
  }`
  const hash = createHash('sha256').update(preview).digest('hex').slice(0, 16)
  const path = 'assets/profile-' + hash + '.js'
  writeFileSync('dist/' + path, preview)
  const html = template
    .replace('<div id="root"></div>', () => `<div id="root"></div>
      <script async crossorigin src="${assetBase}${path}" fetchpriority="high"></script>
      <noscript><h1>lovlygod</h1><a href="https://lovlydev.ru/">Portfolio</a></noscript>`)
    .replace(/>\s+</g, '><')
  writeFileSync('dist/index.html', html)
} finally {
  unlinkSync(file)
}
