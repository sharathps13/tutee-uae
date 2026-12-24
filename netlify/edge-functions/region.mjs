/**
 * Regional home page.
 *
 *   Visitor in the UAE     -> UAE version (written for people who already live there)
 *   India and everywhere else -> index.html exactly as it is (the India version)
 *
 * index.html is the only page to maintain. Copy that differs by region sits between
 * markers in it:   <!--r:hero-sub-->India text<!--/r-->
 * and the UAE text for the same key is in ../regions/ae.mjs. A key with no UAE text
 * keeps the India text.
 *
 * To check a version from anywhere:  /?region=ae   or   /?region=in
 */
import ae from '../regions/ae.mjs'

const REGIONS = { AE: ae }

export function applyRegion(html, code) {
  const copy = REGIONS[code]
  if (!copy) return html
  return html
    .replace(/<!--r:([\w-]+)-->([\s\S]*?)<!--\/r-->/g, (_, key, india) => {
      const value = copy[key]
      if (value === undefined) return india
      return typeof value === 'function' ? value(india) : value
    })
    .replace('<html lang="en">', `<html lang="en" data-region="${code.toLowerCase()}">`)
}

export default async function region(request, context) {
  const forced = new URL(request.url).searchParams.get('region')
  const code = (forced || context.geo?.country?.code || '').toUpperCase()
  if (!REGIONS[code]) return undefined // carry on to the static page, untouched

  const response = await context.next()
  if (response.status !== 200 || !(response.headers.get('content-type') || '').includes('text/html')) return response

  const headers = new Headers(response.headers)
  // These describe the India file, not the page being sent.
  for (const name of ['etag', 'last-modified', 'content-length', 'content-encoding']) headers.delete(name)
  // A shared cache must not hand the UAE page to someone elsewhere.
  headers.set('cache-control', 'private, max-age=0, must-revalidate')
  return new Response(applyRegion(await response.text(), code), { status: 200, headers })
}

// If this ever fails, visitors still get the normal page.
export const config = { path: ['/', '/index.html'], method: 'GET', onError: 'bypass' }
