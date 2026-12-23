import http from 'node:http'
import { readFile } from 'node:fs/promises'
import { handle } from './game/sync.mjs'
let value,
  version = 0
const store = {
  read: () => ({ value: structuredClone(value), version }),
  write: (v, next) => {
    if (v !== version) return false
    value = next
    version++
    return true
  },
}
const files = {
  '/': 'web/index.html',
  '/phaser.js': 'node_modules/phaser/dist/phaser.min.js',
  '/style.css': 'web/style.css',
  '/game.js': 'web/game.js',
  '/art.js': 'web/art.js',
  '/map.json': 'game/island.json',
  '/spin.png': 'web/spin.png',
  '/font.woff2':
    'node_modules/@fontsource/space-grotesk/files/space-grotesk-latin-700-normal.woff2',
  '/mono.woff2':
    'node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2',
}
const types = {
  html: 'text/html',
  js: 'text/javascript',
  css: 'text/css',
  png: 'image/png',
  woff2: 'font/woff2',
  json: 'application/json',
}
http
  .createServer(async (req, res) => {
    try {
      const path = req.url.split('?')[0]
      if (req.headers.host !== '127.0.0.1:4190') return res.writeHead(403).end()
      if (path === '/api/game') {
        let body = ''
        for await (const buf of req) {
          body += buf
          if (body.length > 256) return res.writeHead(413).end()
        }
        const response = await handle(
          new Request('http://127.0.0.1:4190/api/game', {
            method: req.method,
            headers: req.headers,
            body: body || undefined,
          }),
          store,
        )
        res.writeHead(response.status, Object.fromEntries(response.headers))
        return res.end(await response.text())
      }
      if (!Object.hasOwn(files, path)) return res.writeHead(404).end()
      const data = await readFile(files[path])
      res.writeHead(200, {
        'Content-Type': types[files[path].split('.').pop()],
      })
      res.end(data)
    } catch {
      res.writeHead(400).end()
    }
  })
  .listen(4190, '127.0.0.1', () => console.log('http://127.0.0.1:4190'))
