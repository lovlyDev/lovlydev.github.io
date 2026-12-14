const actions = ['discord', 'telegram', 'github', 'roblox', 'portfolio', 'discord_copy']
const count = 'SELECT COUNT(*) AS views FROM visitors'
const headers = { 'Cache-Control': 'no-store' }

export async function onRequestPost({ request, env }) {
  if (!env.DB) return new Response(null, { status: 503 })
  if (request.headers.get('sec-fetch-site') === 'cross-site') return new Response(null, { status: 403 })
  const data = await request.json().catch(() => null)
  if (actions.includes(data?.action)) {
    await env.DB.prepare(
      'INSERT INTO actions(name,total) VALUES (?,1) ON CONFLICT(name) DO UPDATE SET total=total+1'
    ).bind(data.action).run()
    return new Response(null, { status: 204 })
  }
  if (data?.action !== 'visit' || typeof data.id !== 'string' || !/^[a-f0-9]{32}$/.test(data.id)) {
    return new Response(null, { status: 400 })
  }
  await env.DB.prepare('INSERT OR IGNORE INTO visitors(id) VALUES (?)').bind(data.id).run()
  return Response.json(await env.DB.prepare(count).first(), { headers })
}

export async function onRequestGet({ request, env }) {
  if (!env.DB) return new Response(null, { status: 503 })
  const result = await env.DB.prepare(count).first()
  if (env.STATS_TOKEN && request.headers.get('Authorization') === 'Bearer ' + env.STATS_TOKEN) {
    const { results } = await env.DB.prepare('SELECT name,total FROM actions').all()
    result.actions = Object.fromEntries(actions.map(name => [name, results.find(a => a.name === name)?.total ?? 0]))
  }
  return Response.json(result, { headers })
}
