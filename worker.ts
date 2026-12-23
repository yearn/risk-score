import { STATUS_CODES } from 'node:http'
import cdn from './api/cdn.ts'
import monitoring from './api/monitoring.ts'

async function cached(req: Request, ctx: ExecutionContext, handler: (req: Request) => Promise<Response>) {
  if (req.method !== 'GET') return handler(req)
  const hit = await caches.default.match(req)
  if (hit) return hit
  const res = await handler(req)
  if (res.status === 200) ctx.waitUntil(caches.default.put(req, res.clone()))
  return res
}

const PREFLIGHT_HEADERS = {
  'access-control-allow-methods': 'GET, OPTIONS',
  'access-control-allow-headers': '*',
  'access-control-max-age': '86400',
}

async function route(req: Request, env: { ASSETS: Fetcher }, ctx: ExecutionContext): Promise<Response> {
  const url = new URL(req.url)
  const path = url.pathname
  const isCdn = path.startsWith('/cdn/') || path.startsWith('/api/cdn/')
  const isMonitoring = path.startsWith('/api/monitoring/')
  if ((isCdn || isMonitoring) && req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: PREFLIGHT_HEADERS })
  }
  if (isCdn) return cdn(req, env.ASSETS)
  if (isMonitoring) return cached(req, ctx, monitoring)
  if (path.startsWith('/proxy/plausible/')) {
    const fwd = new Request(`https://plausible.io/${path.slice(17)}${url.search}`, req)
    fwd.headers.delete('cookie')
    return fetch(fwd)
  }
  url.pathname = path.replace(/\/?$/, '/index.html')
  return env.ASSETS.fetch(new Request(url, req))
}

export default {
  async fetch(req: Request, env: { ASSETS: Fetcher }, ctx: ExecutionContext): Promise<Response> {
    const res = await route(req, env, ctx)
    const out =
      res.status >= 400 && !res.headers.has('content-type')
        ? new Response(STATUS_CODES[res.status], { status: res.status })
        : new Response(res.body, res)
    // The one place CORS is set: every response, from assets or a handler, is public.
    out.headers.set('access-control-allow-origin', '*')
    return out
  },
}
