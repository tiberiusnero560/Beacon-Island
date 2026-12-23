import { Room } from './world.mjs'

// Only direction inputs enter the simulation. The host supplies identity and time.
export function advance(snapshot, id, direction, now) {
  const room = new Room('aqua')
  if (snapshot) {
    const { players, clock, ...rest } = snapshot
    Object.assign(room, rest)
    room.players = new Map(players.map((p) => [p.id, p]))
    for (const p of room.players.values())
      if (now - p.at > 15000) room.players.delete(p.id)
    if (!room.players.size) room.start()
    else {
      for (let t = Math.max(clock + 50, now - 500); t <= now; t += 50)
        room.tick(t)
    }
  }
  const existing = room.players.get(id)
  if (!existing && room.players.size >= 20) return { status: 503 }
  if (existing && now - existing.at < 90) return { status: 429 }
  const p = room.join(id, 'Scout ' + id.slice(0, 4), 0)
  p.at = now
  p.input = direction
  const view = room.view(now)
  const next = {
    ...room,
    players: [...room.players.values()],
    clock: now - (now % 50),
  }
  return { view, next }
}
export async function handle(req, store) {
  const error = (status) => new Response(null, { status })
  if (req.method !== 'POST') return error(405)
  const url = new URL(req.url)
  if (req.headers.get('origin') !== url.origin) return error(403)
  if (
    req.headers.get('content-type') !== 'application/json' ||
    Number(req.headers.get('content-length') || Infinity) > 256
  )
    return error(400)
  const body = await req.json().catch(() => null)
  if (
    typeof body?.key !== 'string' ||
    !/^[a-f0-9]{32}$/.test(body.key) ||
    !Array.isArray(body.move) ||
    body.move.length !== 2 ||
    body.move.some((n) => !Number.isFinite(n) || Math.abs(n) > 1)
  )
    return error(400)
  const hash = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(body.key),
  )
  const id = Array.from(new Uint8Array(hash))
    .slice(0, 12)
    .map((n) => n.toString(16).padStart(2, '0'))
    .join('')
  for (let attempt = 0; attempt < 3; attempt++) {
    const { value, version } = await store.read()
    const result = advance(value, id, body.move, Date.now())
    if (result.status) return error(result.status)
    if (await store.write(version, result.next))
      return Response.json(
        { you: id, world: result.view },
        { headers: { 'Cache-Control': 'no-store' } },
      )
  }
  return error(409)
}
