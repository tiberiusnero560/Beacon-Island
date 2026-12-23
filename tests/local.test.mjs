import test from 'node:test'
import assert from 'node:assert/strict'
import { createStore } from '../store.mjs'
import { advance } from '../game/sync.mjs'

test('local storage round trips live rooms and rejects stale writes', () => {
  const store = createStore()
  const t = Date.now()
  const { next } = advance(null, 'one', [0, 0], t)
  assert.equal(store.write(0, next), true)
  assert.equal(store.write(0, next), false)
  const saved = store.read()
  const result = advance(saved.value, 'two', [1, 0], t + 200)
  assert.equal(result.view.players.length, 2)
  assert.equal(store.read().value.players.length, 1)
})
