import { build } from 'vite'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { readFileSync, writeFileSync, unlinkSync } from 'node:fs'

// Render the same React tree that the browser hydrates. Keep the temporary
// server module out of the public output and resolve React from this project.
const server = await build({
  configFile: false,
  build: { ssr: 'src/main.jsx', write: false, copyPublicDir: false },
})
const entry = server.output.find(chunk => chunk.isEntry)
const file = new URL('./node_modules/.profile-render.mjs', import.meta.url)
writeFileSync(file, entry.code)
try {
  const { App } = await import(file.href)
  const markup = renderToString(createElement(App))
  const html = readFileSync('dist/index.html', 'utf8')
    .replace(/<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/g,
      (_, path) => '<style>' + readFileSync('dist' + path, 'utf8') + '</style>')
    .replace('<div id="root"></div>', () => '<div id="root">' + markup + '</div>')
  if (!html.includes('<h1>lovlygod') || !html.includes('data:font/woff2') || !markup.includes('data:image/webp')) {
    throw new Error('Missing first-paint assets')
  }
  writeFileSync('dist/index.html', html)
} finally {
  unlinkSync(file)
}
