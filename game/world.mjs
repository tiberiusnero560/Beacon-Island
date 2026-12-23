import island from './island.json' with { type: 'json' }
export const center = ([x, y]) => ({ x: x + 0.5, y: y + 0.5 })
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
export function validateMap(m) {
  if (
    m.tiles.length !== 32 ||
    m.tiles.some((r) => r.length !== 32 || r.some((t) => ![0, 1].includes(t)))
  )
    throw Error('Expected a 32 × 32 binary map')
  const seen = new Set()
  function visit(x, y) {
    const id = x + ',' + y
    if (!m.tiles[y]?.[x] || seen.has(id)) return
    seen.add(id)
    visit(x + 1, y)
    visit(x - 1, y)
    visit(x, y + 1)
    visit(x, y - 1)
  }
  visit(...m.start)
  for (const p of [m.start, m.beacon, ...m.spawns])
    if (!seen.has(p.join(','))) throw Error('Unreachable tile ' + p)
}
validateMap(island)
function startPoint(index) {
  const pos = center(island.start)
  if (!index) return pos
  const angle = (index - 1) * 2.4
  const radius = index <= 6 ? 2 : 3.6
  return {
    x: pos.x + Math.cos(angle) * radius,
    y: pos.y + Math.sin(angle) * radius,
  }
}
export class Room {
  players = new Map()
  round = 0
  constructor(pack, score = () => {}, duration = 300) {
    this.score = score
    this.duration = duration
    this.next = pack
    this.start()
  }
  start() {
    this.round++
    this.pack = this.next
    this.beacon = center(island.beacon)
    this.charge = 0
    this.goal = Math.max(4, this.players.size * 2)
    this.ends = Date.now() + this.duration * 1000
    this.outcome = ''
    this.drops = island.spawns.map((p) => ({ ...center(p), ready: 0 }))
    this.last = ''
    let slot = 0
    for (const p of this.players.values())
      Object.assign(p, startPoint(slot++), { held: false })
  }
  join(id, name, total) {
    if (this.players.has(id)) return this.players.get(id)
    const p = {
      id,
      name,
      total,
      ...startPoint(this.players.size),
      held: false,
      input: [0, 0],
      at: 0,
    }
    this.players.set(id, p)
    return p
  }
  tick(now) {
    if (this.outcome) {
      if (now >= this.ends) this.start()
      return
    }
    if (now >= this.ends) {
      this.outcome = 'Night fell'
      this.ends = now + 6000
      return
    }
    for (const p of this.players.values()) {
      if (p.away) continue
      if (now - p.at < 300) {
        const [x, y] = p.input
        const scale = 0.36 / Math.max(1, Math.hypot(x, y))
        const nx = p.x + x * scale,
          ny = p.y + y * scale
        if (island.tiles[Math.floor(p.y)]?.[Math.floor(nx)]) p.x = nx
        if (island.tiles[Math.floor(ny)]?.[Math.floor(p.x)]) p.y = ny
      }
      if (!p.held) {
        const drop = this.drops.find((d) => d.ready <= now && dist(d, p) < 1.14)
        if (drop) {
          p.held = true
          drop.ready = now + 6500
        }
      } else if (dist(p, this.beacon) < 1.8) {
        p.held = false
        p.total++
        this.score(p)
        this.last = p.name
        if (++this.charge === this.goal) {
          this.outcome = 'Beacon lit!'
          this.ends = now + 6000
          break
        }
      }
    }
  }
  view(now) {
    const { round, goal, charge, beacon, last, outcome, pack, next } = this
    return {
      round,
      goal,
      charge,
      beacon,
      last,
      outcome,
      pack,
      next,
      seconds: Math.max(0, Math.ceil((this.ends - now) / 1000)),
      drops: this.drops.filter((d) => d.ready <= now),
      players: [...this.players.values()]
        .filter((p) => !p.away)
        .map(({ id, name, total, x, y, held }) => ({
          id,
          name,
          total,
          x,
          y,
          held,
        })),
    }
  }
}
