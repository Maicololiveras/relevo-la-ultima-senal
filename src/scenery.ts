import type { create } from './game.ts'

type Game = ReturnType<typeof create>
type Canvas = CanvasRenderingContext2D
const ink = '#080e20'

export function light(c: Canvas, x: number, y: number, radius: number, color: string) {
  const glow = c.createRadialGradient(x, y, 0, x, y, radius)
  glow.addColorStop(0, color + '80')
  glow.addColorStop(1, color + '00')
  c.fillStyle = glow
  c.fillRect(x - radius, y - radius, radius * 2, radius * 2)
}

// Stepped curves keep the cables and organic growth on the pixel grid.
function cable(c: Canvas, x: number, y: number, span: number, drop: number, color: string) {
  c.fillStyle = color
  for (let i = 0; i < span; i++) {
    c.fillRect(x + i, y + Math.round(drop * Math.sin(i * Math.PI / span)), 1, 2)
  }
}

function growth(c: Canvas, x: number, y: number, length: number, tick: number, secret: boolean) {
  const neon = secret ? '#94ff83' : '#ff548b'
  const rind = secret ? '#287660' : '#853359'
  const vein = secret ? '#194352' : '#471e46'
  for (let i = 0; i < length; i++) {
    const bend = Math.round(Math.sin(i / 14) * 7 + Math.sin(i / 5) * 2)
    const w = Math.ceil((length - i) / 10)
    c.fillStyle = vein
    c.fillRect(x + bend - w, y + i, w * 2, 2)
    c.fillStyle = rind
    c.fillRect(x + bend - w, y + i, 1, 1)
    if (i % 22 !== 8) continue
    const a = x + bend + (i % 4 ? w : -w)
    const b = y + i
    c.fillStyle = ink
    c.fillRect(a - 5, b - 4, 11, 10)
    c.fillRect(a - 3, b - 6, 7, 14)
    c.fillStyle = rind
    c.fillRect(a - 4, b - 3, 9, 8)
    c.fillRect(a - 2, b - 5, 5, 11)
    light(c, a, b, 11 + Math.sin(tick / 19 + i) * 5, neon)
    c.fillStyle = neon
    c.fillRect(a - 2, b - 3, 4, 6)
    c.fillStyle = '#ffeed9'
    c.fillRect(a - 2, b - 2, 2, 2)
  }
}

function turbine(c: Canvas, x: number, y: number, tick: number) {
  for (const r of [30, 27, 24, 22]) {
    c.fillStyle = r === 27 ? '#31526a' : r === 22 ? '#1d425b' : '#0e1a32'
    for (let j = -r; j <= r; j++) {
      const w = Math.round(Math.sqrt(r * r - j * j))
      c.fillRect(x - w, y + j, 2 * w, 1)
    }
  }
  c.fillStyle = '#0a1a31'
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 + tick / 55
    for (let j = 4; j < 20; j++) {
      c.fillRect(x + Math.round(Math.cos(a + j / 50) * j) - 3,
        y + Math.round(Math.sin(a + j / 50) * j) - 3, 6, 6)
    }
  }
  c.fillRect(x - 6, y - 6, 12, 12)
  c.fillStyle = '#508297'
  c.fillRect(x - 3, y - 3, 6, 6)
}

function orbit(c: Canvas, x: number) {
  light(c, x, 68, 69, '#87e5ea')
  // Slice the moon into a crescent with a thin, inclined debris ring.
  for (let y = -31; y <= 31; y++) {
    const w = Math.round(Math.sqrt(961 - y * y))
    const shadow = Math.sqrt(Math.max(0, 961 - (y + 8) ** 2))
    c.fillStyle = y < 12 ? '#9ae6d9' : '#66bac9'
    c.fillRect(x - w, 68 + y, Math.min(2 * w, Math.max(0, 14 + w - Math.round(shadow))), 1)
  }
  for (let i = -24; i <= 24; i++) {
    c.fillStyle = i % 5 ? '#c6f7dcaa' : '#e4f4d0'
    c.fillRect(x + 2 * i, 72 - Math.round(i * .68), 2, 1)
  }
}

function express(c: Canvas, camera: number, tick: number) {
  const nose = (tick * 2 + 1114 - Math.round(camera * .28)) % 920 - 24
  for (let car = 0; car < 3; car++) {
    const x = nose - car * 68 - 64
    if (x > 396 || x < -80) continue
    c.fillStyle = '#183754'
    c.fillRect(x, 96, 66, 15)
    c.fillRect(x + 3, 93, 58, 4)
    c.fillStyle = '#456783'
    c.fillRect(x + 3, 94, 58, 1)
    c.fillStyle = '#e48469'
    c.fillRect(x, 105, 66, 2)
    for (let i = 0; i < 7; i++) {
      c.fillStyle = i === 3 ? '#32778b' : '#8addce'
      c.fillRect(x + 4 + i * 8, 98, 6, 4)
    }
    if (!car) {
      c.fillStyle = '#183754'
      for (let j = 0; j < 6; j++) c.fillRect(x + 66, 100 + j * 2, j * 2, 2)
      c.fillStyle = '#fff4bc'
      c.fillRect(x + 68, 106, 5, 2)
      light(c, x + 73, 106, 13, '#fcdf89')
    }
  }
}

function hive(c: Canvas, far: number) {
  // The nest has a vaulted rib cage instead of a skyline.
  for (let n = -1; n < 8; n++) {
    const x = n * 70 - far
    for (let j = 0; j < 30; j++) {
      const bend = Math.round(32 * Math.sin(j / 12))
      c.fillStyle = '#502048'
      c.fillRect(x + bend, 16 + j * 5, 26 - (j >> 1), 5)
      c.fillStyle = '#a63861'
      c.fillRect(x + bend, 16 + j * 5, 3, 5)
    }
  }
}

function iris(c: Canvas, x: number, tick: number) {
  const blink = Math.min(1, Math.abs(tick % 210 - 105) / 8)
  const pupil = Math.round(Math.sin(tick / 53) * 6)
  light(c, x, 78, 47, '#ff5961')
  for (let j = -30; j <= 30; j++) {
    const h = Math.round((1 - (j / 30) ** 2) * 16)
    c.fillStyle = '#371338'
    c.fillRect(x + j, 74 - h, 1, h * 2 + 8)
    c.fillStyle = '#b7325c'
    c.fillRect(x + j, 74 - h, 1, 2)
    const lid = Math.round(blink * h)
    c.fillStyle = Math.abs(j - pupil) < 11 ? '#ffb344' : '#ed5960'
    c.fillRect(x + j, 78 - lid, 1, lid * 2)
    const slit = Math.round(blink * Math.max(0, 13 - Math.abs(j - pupil) * 3))
    c.fillStyle = '#3a1536'
    c.fillRect(x + j, 78 - slit, 1, slit * 2)
  }
  if (blink > .7) {
    c.fillStyle = '#ffedbb'
    c.fillRect(x + pupil - 6, 70, 4, 3)
  }
}

export function backdrop(c: Canvas, g: Game, camera: number) {
  const secret = g.secret
  const sky = c.createLinearGradient(0, 0, 0, 212)
  sky.addColorStop(0, secret ? '#271535' : '#0c1735')
  sky.addColorStop(.48, secret ? '#962d62' : '#287992')
  sky.addColorStop(.69, secret ? '#f58473' : '#7ec2bb')
  sky.addColorStop(1, ink)
  c.fillStyle = sky
  c.fillRect(-8, -8, 400, 232)
  const tick = g.tick
  const far = Math.floor(camera * .16)
  if (secret) hive(c, far)
  else orbit(c, 316 - Math.round(camera * .09))
  for (let n = Math.floor(far / 47) - 1; !secret && n * 47 < far + 400; n++) {
    const x = n * 47 - far
    const y = 53 + Math.round(29 * Math.sin(n * 17))
    c.fillStyle = '#21516e'
    c.fillRect(x, y + 30, 31, 160)
    c.fillRect(x + 4, y + 24, 24, 9)
    c.fillRect(x + 9, y, 7, 25)
    c.fillRect(x + 13, y - 14, 1, 14)
    c.fillStyle = '#ff9878'
    c.fillRect(x + 12, y - 14, 3, 2)
    c.fillStyle = '#fcd38c88'
    for (let j = 0; j < 4; j++) c.fillRect(x + 5 + j * 6, y + 37, 3, 2)
  }
  if (!secret) express(c, camera, tick)
  const mid = Math.round(camera * .41)
  for (let n = Math.floor(mid / 192) - 1; n * 192 < mid + 400; n++) {
    const x = n * 192 - mid
    cable(c, x, 8, 192, 32, '#15233b')
    cable(c, x, 6, 192, 40, '#15233b')
    cable(c, x, 15, 98, 43, '#172a41')
    c.fillStyle = '#14263f'
    c.fillRect(x, 121, 192, 7)
    c.fillRect(x, 110, 192, 1)
    for (let i = 0; i < 192; i += 16) c.fillRect(x + i, 111, 2, 10)
    c.fillRect(x, 0, 42, 216)
    c.fillRect(x + 42, 0, 6, 105)
    c.fillStyle = '#345672'
    c.fillRect(x + 8, 0, 11, 192)
    c.fillRect(x + 29, 0, 4, 192)
    c.fillStyle = '#508397'
    c.fillRect(x + 15, 0, 2, 192)
    for (let i = 0; i < 5; i++) {
      c.fillStyle = '#0c1930'
      c.fillRect(x - 3, i * 42, 49, 9)
      c.fillStyle = '#39556b'
      c.fillRect(x - 3, i * 42, 49, 2)
    }
    if (secret) iris(c, x + 23, tick + n * 51)
    else turbine(c, x + 23, 86, tick)
    c.fillStyle = '#0d1b32'
    c.fillRect(x, 150, 192, 70)
    c.fillRect(x + 98, 137, 82, 18)
    c.fillRect(x + 102, 129, 14, 9)
    for (let i = 0; i < 9; i++) {
      const age = (tick + i * 9) % 81
      c.fillStyle = `rgba(199,244,244,${(81 - age) / 550})`
      c.fillRect(x + 104 + Math.round(Math.sin(age / 10) * 4), 128 - Math.floor(age / 2), 8 + (age >> 2), 7)
    }
    c.fillStyle = '#34516a'
    c.fillRect(x, 153, 192, 4)
    c.fillRect(x, 165, 192, 2)
    c.fillStyle = '#efa76b'
    c.fillRect(x + 132, 141, 21, 2)
    light(c, x + 142, 141, 20, '#ff8748')
  }
  const near = Math.round(camera * .73)
  for (let n = Math.floor(near / 240) - 1; n * 240 < near + 400; n++) {
    const x = n * 240 - near
    c.fillStyle = ink
    c.fillRect(x, -8, 240, 22)
    c.fillRect(x + 51, 14, 78, 9)
    c.fillRect(x + 63, 23, 49, 5)
    c.fillStyle = '#b1ffff'
    c.fillRect(x + 66, 26, 43, 2)
    light(c, x + 87, 27, 37, '#53e6ff')
    growth(c, x + 164, 10, 69, tick, secret)
    growth(c, x + 173, 11, secret ? 115 : 42, tick, secret)
    if (secret) growth(c, x + 13, 9, 93, tick, true)
    for (let i = 0; i < 12; i++) {
      c.fillStyle = i % 3 ? '#aaffff78' : '#ff9baf'
      c.fillRect(x + i * 19 + Math.round(Math.sin(tick / 40 + i) * 6), 185 - ((i * 43 + (tick >> 2)) % 160), 1, 2)
    }
  }
}

export function terrain(c: Canvas, g: Game, camera: number) {
  for (const { x, y, w, h, kind } of g.solids) {
    if (g.stage >= 2 && !g.secret && kind === 'solid' && y === 180) continue // biomeFloor paints this strip.
    if (x > camera + 392 || x + w < camera - 8 || (kind === 'bridge' && !g.bridge)) continue
    c.save()
    c.translate(Math.round(x), Math.round(y))
    c.beginPath()
    c.rect(0, 0, w, h)
    c.clip()
    const edge = kind === 'solid' ? '#a4c8d0' : kind === 'moving' ? '#e7a1ff' : kind === 'bridge' ? '#ffca60' : '#45f5e4'
    c.fillStyle = ink
    c.fillRect(0, 0, w, h)
    const firstTile = Math.max(0, Math.floor((camera - x) / 24) * 24)
    for (let i = firstTile; i < Math.min(w, camera + 384 - x); i += 24) {
      c.fillStyle = '#263650'
      c.fillRect(i + 1, 10, 22, h)
      c.fillStyle = '#111c32'
      c.fillRect(i + 4, 12, 16, h)
      c.fillStyle = '#4d637b'
      c.fillRect(i, 2, 23, 5)
      c.fillRect(i + 2, 12, 2, 2)
      c.fillStyle = edge
      c.fillRect(i + 2, 7, 10, 1)
      for (let j = 0; j < 5; j++) {
        c.fillStyle = ink
        c.fillRect(i + 16 - j, 2 + j, 4, 1)
        c.fillStyle = '#283951'
        c.fillRect(i + 6, 16 + j * 3, 12, 1)
      }
    }
    c.fillStyle = edge
    c.fillRect(0, 0, w, 2)
    c.restore()
  }
}
