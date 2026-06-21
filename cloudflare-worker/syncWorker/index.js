addEventListener('fetch', event => {
  event.respondWith(handle(event.request))
})

// Expects KV binding named SYNC_KV. PUT stores JSON under key, GET retrieves.
async function handle(request) {
  const url = new URL(request.url)
  const key = url.pathname.replace(/^\//, '') || 'default'

  if (request.method === 'PUT' || request.method === 'POST') {
    try {
      const data = await request.json()
      await SYNC_KV.put(key, JSON.stringify(data))
      return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { 'Content-Type': 'application/json' } })
    } catch (err) {
      return new Response(JSON.stringify({ error: err.message }), { status: 400 })
    }
  }

  if (request.method === 'GET') {
    const raw = await SYNC_KV.get(key)
    if (!raw) return new Response(null, { status: 404 })
    return new Response(raw, { status: 200, headers: { 'Content-Type': 'application/json' } })
  }

  return new Response('Method Not Allowed', { status: 405 })
}
