import { play } from './art.js'
const $ = (id) => document.getElementById(id)
const pad = (n) => String(n).padStart(2, '0')
let world,
  you,
  audio,
  enabled = false,
  toastTimer
function toast(text) {
  $('toast').textContent = text
  $('toast').hidden = false
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => ($('toast').hidden = true), 4800)
}
function node(tag, text, cls = '') {
  const el = document.createElement(tag)
  el.textContent = text
  el.className = cls
  return el
}
function tone(f) {
  if (!enabled) return
  const osc = audio.createOscillator(),
    g = audio.createGain()
  osc.frequency.value = f
  osc.type = 'triangle'
  osc.connect(g)
  g.connect(audio.destination)
  g.gain.setValueAtTime(0.18, audio.currentTime)
  g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.35)
  osc.start()
  osc.stop(audio.currentTime + 0.36)
}
function soundIcon() {
  $('sound').innerHTML =
    '<svg width="18" height="18" stroke="currentColor" fill="none" stroke-width="1.7" viewBox="0 0 20 20"><path d="M2 7h4l5-4v14l-5-4H2z"/><path d="' +
    (enabled ? 'M14 6q4 4 0 8M16 3q7 7 0 14' : 'M14 8l5 5m0-5-5 5') +
    '"/></svg>'
}
let prior = ''
function update() {
  if (!world) return
  const { seconds, charge, goal, players, pack, outcome, round } = world
  const me = players.find((p) => p.id === you)
  if (!me) return
  const key = JSON.stringify([
    seconds,
    charge,
    round,
    pack,
    players.map((p) => [p.id, p.total, p.held]),
    outcome,
    world.next,
  ])
  if (key === prior) return
  prior = key
  $('time').textContent =
    pad(Math.floor(seconds / 60)) + ':' + pad(seconds % 60)
  $('outcome').hidden = !outcome
  $('outcome').textContent = outcome + ' · ' + seconds
  $('score').textContent = charge + ' / ' + goal
  $('meter').replaceChildren(
    ...Array.from({ length: goal }, (_, i) =>
      node('i', '', i < charge ? 'on' : ''),
    ),
  )
  $('round').textContent = 'ROUND ' + pad(round)
  $('hint').textContent = me.held
    ? 'You have a crystal! Return to the glowing beacon in the center.'
    : 'Walk over a crystal and bring it to the beacon at the center of the island.'
  $('held').textContent = me.held ? '◆ Carrying crystal' : 'Empty hands'
  $('count').textContent = players.length + ' / 20'
  $('crew').replaceChildren(
    ...players.map((p) => {
      const el = node('div', '', 'row')
      el.append(
        node('span', '••', 'avatar' + (p === me ? '' : ' peer')),
        node('span', p.name + (p === me ? ' (you)' : '')),
        node('span', (p.held ? '◆ ' : '') + p.total + ' sent', 'push'),
      )
      return el
    }),
  )
}
const keys = new Set()
function input() {
  const held = (...opts) => +opts.some((k) => keys.has(k))
  return [
    held('d', 'arrowright') - held('a', 'arrowleft'),
    held('s', 'arrowdown') - held('w', 'arrowup'),
  ]
}
window.onkeydown = (e) => {
  if (
    !$('play').hidden &&
    [
      'a',
      's',
      'd',
      'w',
      'arrowleft',
      'arrowright',
      'arrowup',
      'arrowdown',
    ].includes(e.key.toLowerCase())
  ) {
    e.preventDefault()
    keys.add(e.key.toLowerCase())
  }
}
window.onkeyup = (e) => keys.delete(e.key.toLowerCase())
window.onblur = () => keys.clear()
$('expand').onclick = () => {
  if ($('game').requestFullscreen) $('game').requestFullscreen()
  else toast('Use your browser fullscreen controls.')
}
soundIcon()
$('sound').onclick = () => {
  audio ??= new AudioContext()
  enabled = !enabled
  tone(520)
  soundIcon()
}
const key = crypto.randomUUID().replaceAll('-', '')
let move = [0, 0]
$('icon').style.backgroundImage = 'url(/spin.png)'
play(
  await (await fetch('/map.json')).json(),
  () => ({ world, you, keys: input() }),
  (x, y) => {
    move = [x, y]
  },
)
let inFlight = false,
  timer
async function sync() {
  if (inFlight || document.hidden) return
  inFlight = true
  const start = performance.now()
  const moving = move.some(Boolean)
  let delay = moving ? 155 : 850
  try {
    const res = await fetch('/api/game', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key, move }),
      signal: AbortSignal.timeout(5000),
    })
    if (res.status === 409 || res.status === 429) {
      delay = 180
      return
    }
    if (!res.ok) {
      $('online').textContent = res.status === 503 ? 'Room full' : 'Retrying'
      delay = 3500
      return
    }
    const r = await res.json()
    you = r.you
    if (world && r.world.charge > world.charge) {
      tone(950)
      toast(r.world.last + ' delivered a crystal')
    }
    world = r.world
    $('online').textContent = 'Online'
    update()
  } catch {
    $('online').textContent = 'Reconnecting'
    delay = 2200
  } finally {
    inFlight = false
    clearTimeout(timer)
    timer = setTimeout(sync, Math.max(55, delay - (performance.now() - start)))
  }
}
for (const event of ['keydown', 'keyup', 'pointerdown', 'visibilitychange'])
  document.addEventListener(event, () => {
    if (!inFlight) {
      clearTimeout(timer)
      timer = setTimeout(sync, 32)
    }
  })
sync()
