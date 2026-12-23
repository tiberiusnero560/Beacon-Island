const W = 480,
  H = 320
const at = (x, y) => [
  Math.round(240 + (x - 15.5) * 14),
  Math.round(151 + (y - 15.5) * 8.5),
]
let c, seed
function rnd() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
  return seed / 4294967296
}
function rect(x, y, w, h, col) {
  c.fillStyle = col
  c.fillRect(Math.round(x), Math.round(y), w, h)
}
function oval(x, y, w, h, col) {
  for (let i = -h; i <= h; i++) {
    const dx = Math.round(w * Math.sqrt(1 - (i * i) / (h * h)))
    rect(x - dx, y + i, 2 * dx + 1, 1, col)
  }
}
function star(x, y, color) {
  rect(x - 2, y, 5, 1, color)
  rect(x, y - 2, 1, 5, color)
}
function rock(x, y, s) {
  oval(x, y, s + 2, 2, '#21465166')
  oval(x, y - 2, s, Math.ceil(s * 0.7), '#304457')
  oval(x - 1, y - 4, s - 1, Math.floor(s * 0.56), '#577582')
  oval(x - 2, y - 5, s - 2, Math.floor(s * 0.3), '#97b3af')
}
function pine(x, y, s) {
  oval(x + 3, y, 12, 4, '#13483872')
  rect(x - 2, y - 10, 5, 11, '#422f38')
  rect(x - 1, y - 9, 2, 9, '#b96743')
  for (let j = 0; j < 3; j++) {
    let k = s - 3 * j,
      b = y - 5 - j * 8
    for (let h = 0; h <= k + 3; h++) {
      let w = Math.ceil((k + 3 - h) * 0.92)
      rect(x - w, b - h, w * 2 + 1, 1, '#143f42')
      if (h > 1) {
        rect(x - w + 1, b - h, w * 2 - 1, 1, j === 2 ? '#18775a' : '#11614c')
        rect(x - w + 1, b - h, w, 1, j === 2 ? '#60b852' : '#349a50')
        if (h % 3 === 0) rect(x - w + 1, b - h, 3, 1, '#95ce54')
      }
    }
  }
}
function terrain(map) {
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  c = canvas.getContext('2d')
  seed = 337
  for (let y = 0; y < H; y++)
    rect(
      0,
      y,
      W,
      1,
      ['#10547c', '#105d82', '#12698c', '#137493'][Math.floor(y / 80)],
    )
  for (let i = 0; i < 1400; i++)
    rect(
      rnd() * W,
      rnd() * H,
      2 + Math.floor(rnd() * 14),
      1,
      rnd() < 0.5 ? '#77eff324' : '#052d661c',
    )
  const points = []
  map.tiles.forEach((row, y) =>
    row.forEach((v, x) => {
      if (v) points.push(at(x + 0.5, y + 0.5))
    }),
  )
  for (const [dy, r, h, col] of [
    [7, 32, 20, '#1187a3'],
    [6, 23, 16, '#18a9ac'],
    [7, 18, 12, '#72e3cc'],
    [6, 16, 11, '#d4ffdc'],
    [6, 15, 10, '#c57744'],
    [4, 15, 10, '#e9a756'],
    [2, 15, 10, '#ffe194'],
    [0, 10, 7, '#a0723e'],
    [-2, 10, 7, '#639447'],
    [-3, 10, 7, '#93c95a'],
  ])
    for (const [x, y] of points) oval(x, y + dy, r, h, col)
  for (const [x, y] of points) {
    if (rnd() < 0.4) oval(x, y - 2, 9, 4, rnd() > 0.4 ? '#85bf54' : '#a0ce61')
    for (let i = 0; i < 3; i++) {
      let a = x + rnd() * 14 - 7,
        b = y + rnd() * 8 - 6
      rect(a, b, 2, 1, '#69ab4f')
      if (rnd() < 0.2) {
        rect(a, b - 2, 1, 2, '#469653')
        rect(a + 2, b - 1, 1, 2, '#469653')
      }
      if (rnd() < 0.08) {
        rect(a, b - 1, 2, 2, rnd() < 0.5 ? '#fffce2' : '#ffc134')
        rect(a, b + 1, 1, 1, '#459150')
      }
    }
  }
  for (const [sx, sy] of map.spawns) {
    const [a, b] = at(sx + 0.5, sy + 0.5)
    for (let i = 0; i < 22; i++) {
      const f = i / 22,
        x = 240 + (a - 240) * f + Math.sin(i * 0.23) * 4,
        y = 151 + (b - 151) * f
      oval(Math.round(x), Math.round(y), 6, 4, '#dbbf6d')
      if (i % 2 === 0)
        oval(Math.round(x + rnd() * 6 - 3), Math.round(y), 2, 1, '#fce098')
    }
  }
  for (const [x, y] of [
    [31, 114],
    [46, 100],
    [408, 52],
    [445, 222],
    [62, 271],
    [74, 276],
    [399, 280],
    [119, 43],
    [25, 208],
  ])
    rock(x, y, 4 + Math.floor(rnd() * 5))
  for (const [x, y] of [
    [136, 88],
    [151, 78],
    [159, 98],
    [195, 69],
    [225, 66],
    [252, 62],
    [269, 71],
    [349, 111],
    [364, 99],
    [379, 120],
    [103, 152],
    [122, 161],
    [75, 169],
    [138, 216],
    [157, 224],
    [201, 243],
    [336, 209],
    [359, 198],
    [397, 167],
    [301, 250],
    [278, 254],
    [214, 105],
    [283, 145],
    [177, 152],
    [276, 196],
  ]) {
    pine(x, y, 9 + Math.floor(rnd() * 6))
    if (rnd() < 0.65) rock(x + 11, y + 2, 4)
  }
  for (let i = 0; i < 120; i++) {
    let x = rnd() * W,
      y = rnd() * H
    if (((x - 240) / 199) ** 2 + ((y - 150) / 125) ** 2 > 1.23)
      rect(x, y, 5, 1, '#8ce2d9aa')
  }
  return canvas
}
function beacon(x, y, lit, t) {
  for (let i = 0; i < 3; i++) {
    oval(x, y - i * 4, 24 - i * 5, 10 - i * 2, '#354053')
    oval(x, y - i * 4 - 2, 23 - i * 5, 9 - i * 2, '#77808b')
    oval(x, y - i * 4 - 4, 22 - i * 5, 8 - i * 2, '#d1cabb')
  }
  for (let dx of [-11, 11]) {
    rect(x + dx - 3, y - 29, 7, 19, '#403f56')
    rect(x + dx - 2, y - 29, 4, 16, '#91939c')
    rect(x + dx - 3, y - 30, 7, 3, '#ffdc78')
    rect(x + dx, y - 24, 1, 7, '#58ffef')
  }
  const g = c.createRadialGradient(x, y - 27, 2, x, y - 27, lit ? 78 : 26)
  g.addColorStop(0, lit ? '#ffff99' : '#61fffcd9')
  g.addColorStop(1, '#60ffff00')
  rect(x - 80, y - 107, 160, 160, g)
  y += Math.round(Math.sin(t / 330) * 2)
  for (let i = -12; i <= 12; i++) {
    const w = Math.ceil((12 - Math.abs(i)) * 0.55)
    rect(x - w - 1, y - 31 + i, w * 2 + 3, 1, '#125467')
    rect(x - w, y - 31 + i, w * 2 + 1, 1, lit ? '#ffb12c' : '#15c6da')
    rect(x - w, y - 31 + i, w + 1, 1, i < 0 ? '#fffde4' : '#92fff2')
  }
  for (let i = 0; i < 6; i++)
    rect(
      x + Math.sin(i * 19) * 14,
      y - 16 - ((i * 11 + t / 60) % 38),
      1,
      2,
      '#fff',
    )
}
function hero(x, y, self, walk) {
  const edge = '#2c2440',
    coat = self ? '#fa7129' : '#6552e6'
  oval(x, y, 8, 3, '#15333977')
  y -= walk
  rect(x - 5, y - 4, 4, 5, edge)
  rect(x + 2, y - 4, 4, 5, edge)
  rect(x - 7, y - 12, 15, 10, edge)
  rect(x - 5, y - 10, 11, 7, coat)
  rect(x - 5, y - 10, 11, 2, '#fff8c0')
  rect(x - 8, y - 19, 17, 10, edge)
  rect(x - 6, y - 21, 13, 3, edge)
  rect(x - 7, y - 18, 15, 8, coat)
  rect(x - 5, y - 20, 11, 3, coat)
  rect(x - 4, y - 19, 6, 2, self ? '#ffc14f' : '#bea8ff')
  rect(x - 5, y - 16, 12, 6, edge)
  rect(x - 3, y - 15, 2, 3, '#fffbd2')
  rect(x + 3, y - 15, 2, 3, '#fffbd2')
}
export function play(map, read, move) {
  let bg = terrain(map),
    image,
    pack,
    goal,
    positions = {}
  class Island extends Phaser.Scene {
    create() {
      const tex = this.textures.createCanvas('scene', W, H)
      this.add.image(0, 0, 'scene').setOrigin(0)
      this.input.on('pointerdown', (p) => {
        goal = [p.x, p.y]
      })
      this.input.on('pointermove', (p) => {
        if (p.isDown) goal = [p.x, p.y]
      })
      this.paint = tex
    }
    update(t) {
      const { world: w, you, keys } = read()
      if (!w || !this.paint) return
      const me = w.players.find((p) => p.id === you)
      if (!me) return
      let [dx, dy] = keys
      if (dx || dy || w.outcome) goal = null
      if (goal) {
        const hit = w.drops.find((d) => {
          const [a, b] = at(d.x, d.y)
          return Math.hypot(goal[0] - a, goal[1] - b + 10) < 12
        })
        if (hit) goal = at(hit.x, hit.y)
        else if (
          Math.abs(goal[0] - 240) < 20 &&
          goal[1] >= 105 &&
          goal[1] <= 155
        )
          goal = [240, 151]
        const [x, y] = at(me.x, me.y)
        dx = (goal[0] - x) / 14
        dy = (goal[1] - y) / 8.5
        const len = Math.hypot(dx, dy)
        if (len < 0.42) {
          goal = null
          dx = dy = 0
        } else {
          dx /= Math.max(len,1.85)
          dy /= Math.max(len,1.85)
        }
      }
      move(dx, dy)
      c = this.paint.context
      c.imageSmoothingEnabled = false
      c.drawImage(bg, 0, 0)
      for (let i = 0; i < 58; i++) {
        const x = (i * 101 + t / 95) % W,
          y = (i * 79) % H
        if (
          ((x - 240) / 201) ** 2 + ((y - 150) / 127) ** 2 > 1.25 &&
          Math.sin(i + t / 500) > 0.1
        )
          rect(x, y, 6, 1, '#a3fafa')
      }
      if (pack !== w.pack) {
        pack = w.pack
        image = new Image()
        image.src = '/spin.png'
      }
      function gem(x, y) {
        if (image.naturalWidth)
          c.drawImage(
            image,
            (Math.floor(t / 125) % 8) * 64,
            0,
            64,
            64,
            x - 10,
            y - 10,
            20,
            20,
          )
      }
      if (goal) oval(Math.floor(goal[0]), Math.floor(goal[1]), 3, 2, '#fff')
      for (const d of w.drops) {
        const [x, y] = at(d.x, d.y)
        oval(x, y, 6, 2, '#65445672')
        gem(x, y - 10 + Math.round(Math.sin(t / 290 + x) * 1.5))
        if (Math.cos(t / 360 + x) > 0.25) star(x + 8, y - 14, '#fff')
      }
      beacon(...at(w.beacon.x, w.beacon.y), w.charge >= w.goal, t)
      for (const p of [...w.players].sort(
        (a, b) => Number(a.id === you) - Number(b.id === you),
      )) {
        const [x, y] = at(p.x, p.y),
          self = p === me
        const pos = (positions[p.id] ??= [x, y])
        const walking = Math.hypot(pos[0] - x, pos[1] - y) > 1
        pos[0] += (x - pos[0]) * 0.18
        pos[1] += (y - pos[1]) * 0.18
        const a = Math.round(pos[0]),
          b = Math.round(pos[1])
        hero(a, b, self, walking ? Math.round(Math.sin(t / 60) * 1.5) : 0)
        if (p.held) gem(a, b - 32)
        if (self) {
          const h = b - (p.held ? 50 : 31)
          for (let i = 0; i < 4; i++)
            rect(a - 3 + i, h + i, 7 - 2 * i, 1, '#fffaab')
        }
      }
      this.paint.refresh()
    }
  }
  new Phaser.Game({
    type: Phaser.CANVAS,
    width: W,
    height: H,
    parent: 'game',
    pixelArt: true,
    banner: false,
    audio: { noAudio: true },
    scene: Island,
  })
}
