import assert from 'node:assert/strict'
import test from 'node:test'
import { Room } from '../game/world.mjs'
import { advance, handle } from '../game/sync.mjs'
test('two scouts, one winner, one delivery', () => {
  const room = new Room('aqua')
  const first = room.join('red', 'One', 0),
    second = room.join('blue', 'Two', 0)
  Object.assign(first, room.drops[0])
  Object.assign(second, room.drops[0])
  room.tick(Date.now())
  assert.equal(first.held, true)
  assert.equal(second.held, false)
  Object.assign(first, room.beacon)
  room.tick(Date.now())
  room.tick(Date.now())
  assert.equal(room.charge, 1)
})
test('bounded input frequency and stale guest eviction', () => {
  const t = Date.now()
  const { next } = advance(null, 'red', [0, 0], t)
  assert.equal(advance(next, 'red', [1, 0], t + 10).status, 429)
  assert.equal(advance(next, 'blue', [0, 0], t + 16000).view.players.length, 1)
})
test('client cannot supply charge or movement outside input range', async () => {
  const origin = 'https://play.example'
  let value,
    version = 0
  const store = {
    read: () => ({ value, version }),
    write: (v, x) => {
      value = x
      version++
      return true
    },
  }
  async function send(move, from = origin) {
    const body = JSON.stringify({ move, key: 'a'.repeat(32), charge: 50 })
    return handle(
      new Request(origin + '/api/game', {
        method: 'POST',
        body,
        headers: {
          Origin: from,
          'Content-Type': 'application/json',
          'Content-Length': String(body.length),
        },
      }),
      store,
    )
  }
  assert.equal((await send([0, 0], 'https://other.example')).status, 403)
  assert.equal((await send([10, 0])).status, 400)
  const r = await (await send([1, 0])).json()
  assert.equal(r.world.charge, 0)
  assert.equal(r.world.players.length, 1)
})
