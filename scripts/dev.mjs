import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' }
const port = Number(process.env.PORT) || 8788

// 與 Pages 的 /* 轉址行為一致：沒有對應檔案就回 index.html 加 200
const read = async (p) => {
  try {
    return [await readFile(p), extname(p)]
  } catch {
    return [await readFile(join(root, 'index.html')), '.html']
  }
}

createServer(async (req, res) => {
  if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host ?? '')) {
    res.writeHead(403).end('forbidden host')
    return
  }
  let path
  try {
    path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname))
  } catch {
    res.writeHead(400).end('bad request')
    return
  }
  const [body, ext] = await read(join(root, path.endsWith('/') ? 'index.html' : path))
  res.writeHead(200, { 'content-type': types[ext] || 'application/octet-stream' })
  res.end(body)
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`))
