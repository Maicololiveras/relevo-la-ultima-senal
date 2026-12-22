import type { create } from './game.ts'
import { light } from './scenery.ts'

type Game = ReturnType<typeof create>
type Enemy = Game['enemies'][number]
type Canvas = CanvasRenderingContext2D

import { drawSuit, drawPiece } from './equipmentArt.ts'
import { variant } from './kit.ts'
const sheets = {
  Brasa: 'poses/Brasa', Tiza: 'poses/Tiza', Muro: 'poses/Muro', Maix: 'poses/Maix',
  gun: 'estacion/arsenal/Armas', fx: 'estacion/arsenal/Efectos', shot: 'estacion/arsenal/Proyectiles',
  drone: 'estacion/centinela/Dron', turret: 'estacion/centinela/Torreta', centinela: 'estacion/centinela/El-Centinela',
}
const images = new Map<keyof typeof sheets, HTMLImageElement>()
const heroSheets = new Map<Game['hero'], HTMLCanvasElement>()

export function getHeroSheet(name: Game['hero']): HTMLImageElement {
  return images.get(name)!
}

export function setHeroSheet(name: Game['hero'], sheet: HTMLCanvasElement) {
  heroSheets.set(name, sheet)
}

export async function loadArt() {
  await Promise.all((Object.keys(sheets) as (keyof typeof sheets)[]).map(async name => {
    const img = new Image()
    for (let tries = 1; ; tries++) {
      img.src = `./artifacts/${sheets[name]}.png` + (tries > 1 ? '?' + tries : '')
      try { await img.decode(); break } catch (error) {
        if (tries === 4) throw error
        await new Promise(done => setTimeout(done, 200 * tries))
      }
    }
    images.set(name, img)
  }))
}

function sprite(c: Canvas, name: keyof typeof sheets, col: number, row: number,
                w: number, h: number, x: number, y: number, width = w, height = h) {
  const override = name === 'Brasa' || name === 'Tiza' || name === 'Muro' || name === 'Maix' ? heroSheets.get(name) : undefined
  c.drawImage(override ?? images.get(name)!, col * w, row * h, w, h, x, y, width, height)
}

export function pickup(c: Canvas, kind: 'speed' | 'shield' | 'life', tick: number) {
  sprite(c, 'fx', (tick >> 3) % 8, {speed: 2, shield: 3, life: 4}[kind], 48, 48, -15, -15, 30, 30)
}

export function projectile(c: Canvas, s: Game['shots'][number], tick: number) {
  c.save()
  c.translate(Math.round(s.x), Math.round(s.y))
  if (s.hostile && s.weapon === 2) {
    c.rotate(Math.atan2(s.vy, s.vx))
    c.fillStyle = '#ff295c'
    c.fillRect(-19, -2, 23, 4)
    c.fillStyle = '#fffbd2'
    c.fillRect(-16, -1, 19, 2)
  } else if (s.hostile) {
    light(c, 0, 0, 10, '#ff4356')
    c.fillStyle = '#ff3158'
    c.fillRect(-4, -2, 8, 4)
    c.fillRect(-2, -4, 4, 8)
    c.fillStyle = '#fff3a9'
    c.fillRect(-2, -2, 4, 4)
  } else {
    c.rotate(Math.atan2(s.vy, s.vx))
    const w = [22, 10, 38, 25, 26][s.weapon]
    if (s.weapon === 1) {
      // Each pellet already has its own trajectory in the simulation.
      c.fillStyle = '#ff9556'
      c.fillRect(-6, -1, 8, 2)
      c.fillStyle = '#ffffbd'
      c.fillRect(-1, -1, 3, 3)
    } else {
      sprite(c, 'shot', (tick >> 1) % 8, s.weapon, 64, 48, -Math.round(w * .65), -10, w, 20)
    }
  }
  c.restore()
}

type Trace = { x: number, y: number, dir: number, start: number, kind: 'step' | 'land' | 'echo' }
type Motion = {
  tick: number, grounded: boolean, shot: number, shoot: number, landed: number, step: number, echo: number, traces: Trace[]
}
const playerMotion = new WeakMap<Game['player'], Motion>()

// Record world-space contacts once per simulation tick, not per display refresh.
function trails(c: Canvas, g: Game) {
  const p = g.player
  const t = g.tick
  let m = playerMotion.get(p)
  if (!m) {
    m = {tick: -1, grounded: p.grounded, shot: -20, shoot: 0, landed: -20, step: -20, echo: -20, traces: []}
    playerMotion.set(p, m)
  }
  if (m.tick !== t) {
    const x = Math.round(p.x), y = Math.round(p.y)
    if (p.shoot > m.shoot || g.events.includes('shot' + g.weapon)) m.shot = t
    m.shoot = p.shoot
    if (p.grounded && (!m.grounded || g.events.includes('land'))) {
      m.landed = m.step = t
      for (const dir of [-1, 1]) m.traces.push({ x, y, dir, start: t, kind: 'land' })
    } else if (p.grounded && Math.abs(p.vx) > 1.6 && t - m.step >= 6) {
      m.step = t
      m.traces.push({ x, y, dir: -Math.sign(p.vx), start: t, kind: 'step' })
    }
    if (p.dash && t - m.echo >= 2) {
      m.echo = t
      m.traces.push({ x, y, dir: p.facing, start: t, kind: 'echo' })
    }
    m.grounded = p.grounded
    m.tick = t
    m.traces = m.traces.filter(trace => t - trace.start < 12)
  }
  for (const trace of m.traces) {
    const age = t - trace.start
    if (!age) continue
    c.save()
    c.translate(trace.x, trace.y)
    c.scale(trace.dir, 1)
    const fade = (1 - age / 12) ** 2
    if (trace.kind === 'echo') {
      c.globalAlpha = .56 * fade
      sprite(c, g.hero, 3, 3, 48, 48, -24, -44)
    } else {
      c.globalAlpha = .85 * fade
      const size = trace.kind === 'land' ? 3 : 2
      for (let i = 0; i < 3; i++) {
        const x = 3 + Math.round((i + 1) * size * age / 5)
        const y = -size - Math.round((i + 1) * age / 4)
        c.fillStyle = '#75a2b7'
        c.fillRect(x, y, size + 2, size)
        c.fillStyle = '#dcf9ef'
        c.fillRect(x + 1, y - 1, size, 1)
      }
    }
    c.restore()
  }
  return m
}

const firePalette = ['#bb1745', '#ff4722', '#ff9b2a', '#fff6a1']
const flame = [
  '    b ', '   bm ', '   bm ', 'b bmh ', 'mbmhm ',
  'mmhmm ', 'mhshmb', 'bhshmb', ' bmmb ', '  bb  ',
]
const horn = ['   s', '   h', '  hm', ' shm', 'shm ', 'mm  ']

function demonAura(c: Canvas, frame: number, tick: number) {
  // Helmet crown relative to the feet in each Maix pose.
  const top = [-29,-29,-30,-30,-29,-26,-34,-33,-24,-24,-24,-28,-29,-28,-29,-28][frame]
  light(c, 0, -15, 32, '#ff421c')
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    const rise = Math.round(2 * Math.sin(tick / 8 + side * 2))
    stamp(c, flame, firePalette, 6, -20 + rise)
    stamp(c, flame, firePalette, 9, -28 - rise)
    stamp(c, horn, firePalette, 3, top - 9)
    c.restore()
  }
}

export function hero(c: Canvas, g: Game) {
  const p = g.player
  const t = g.tick
  const motion = trails(c, g)
  const landing = p.grounded && t - motion.landed < 5
  const moving = Math.abs(p.vx) > .1
  const stride = Math.floor(t / (Math.abs(p.vx) > 2 ? 4 : 7))
  const frame = p.hurt ? 13 : p.dash ? 15 : p.crouch ? 10 : !p.grounded ? (p.vy < 0 ? 7 : 8)
    : landing ? 9 : moving ? 2 + stride % 5 : (t >> 5) % 2
  c.save()
  c.translate(Math.round(p.x), Math.round(p.y))
  if (p.shield) {
    light(c, 0, -15, 25, '#24dbff')
    c.beginPath()
    c.arc(0, -15, 20, 0, Math.PI * 2)
    c.strokeStyle = '#89f7ff'
    c.stroke()
  }
  if (g.hero === 'Maix' && p.demon) demonAura(c, frame, t)
  if (g.stage && g.hero === 'Maix') {
    const ready = p.demonMeter === 100
    const y = Math.max(2 - Math.round(p.y), p.crouch ? -40 : -52)
    c.fillStyle = '#160e23'
    c.fillRect(-11, y, 22, 5)
    c.fillStyle = '#60324b'
    c.fillRect(-10, y + 1, 20, 3)
    c.fillStyle = ready ? (t % 30 < 15 ? '#fffddd' : '#ffd568') : '#ff5438'
    c.fillRect(-10, y + 1, Math.ceil(p.demonMeter / 5), 3)
  }
  if (p.invuln) c.globalAlpha = .76 + .22 * Math.sin(t / 5)
  c.save()
  c.scale(p.facing, 1)
  if (p.roll || p.speed || p.dash) {
    c.fillStyle = '#ffd568'
    for (let i = 0; i < 4; i++) c.fillRect(-21 - (t * 2 + i * 7) % 18, -6 - i * 5, p.dash ? 20 : 8, 1)
  }
  if (g.hero === 'Tiza' && !p.grounded && p.vy < 0) {
    light(c, -8, -6, 10, '#c769ff')
    c.fillStyle = '#ffdfff'
    c.fillRect(-9, -9, 2, 7 + t % 5)
  }
  // Firing opens the ball so the aim stays readable.
  const spinning = p.spin > 0 && !p.shoot
  if (p.roll || spinning) {
    // Fold the crouched pose into a spinning silhouette around the low hitbox.
    c.translate(0,p.roll?-7:-13)
    if (spinning) {
      c.strokeStyle='#82ffbf'
      c.lineWidth=1.5
      for (const side of [0,Math.PI]) {
        const from=(24-p.spin)*Math.PI/5+side
        c.globalAlpha=p.spin/30
        c.beginPath(); c.arc(0,0,12,from-1.7,from); c.stroke()
      }
      c.globalAlpha=1
    }
    c.rotate(p.roll?(16-p.roll)*Math.PI/8:(24-p.spin)*Math.PI/6)
    c.beginPath()
    c.arc(0,0,8,0,Math.PI*2)
    c.fillStyle='#13243a'
    c.fill()
    c.clip()
    c.scale(.62,.72)
    sprite(c,g.hero,2,2,48,48,-24,-33)
    c.fillStyle='#82ffbf'
    c.fillRect(-5,-10,9,2)
    c.restore()
    c.restore()
    return
  }
  sprite(c, g.hero, frame % 4, frame >> 2, 48, 48, -24, -44)
  const kit=g.gear.kit
  if(kit) drawSuit(c,kit.clothing,kit.armor,kit.clothTint,kit.armorTint,t,p.crouch)
  if (g.hero === 'Muro' && p.crouch && !p.guardCooldown) {
    light(c, 14, -10, 11, '#48edff')
    c.fillStyle = '#82ffff'
    c.fillRect(15, -18, 2, 16)
    c.fillRect(12, -20, 4, 2)
    c.fillRect(12, -2, 4, 2)
  }
  c.restore()
  if (p.hurt) sprite(c, 'fx', Math.floor((90 - p.invuln) / 2), 0, 48, 48, -24, -39)
  if (p.guardCooldown > 108) sprite(c, 'fx', (120 - p.guardCooldown) >> 1, 0, 48, 48, 15 * p.facing - 24, -34)
  // Body orientation follows travel. Rotate only the held weapon around the wrist.
  c.translate(0, p.crouch ? -6 : landing ? -9 : -11)
  c.rotate(Math.atan2(p.ay, p.ax))
  if (p.ax < 0) c.scale(1, -1)
  const age = t - motion.shot
  const flash = age < 4 && p.shoot > 0
  const recoil = flash ? [3, 2, 1, 0][age] : 0
  if(kit) {
    const id=variant(g.weapon,g.gear.weapon)
    c.save()
    c.translate(10-recoil,0)
    c.scale(.5,.5)
    drawPiece(c,'weapon'+id,kit.colors[id],kit.ranks[id],t)
    c.restore()
  } else sprite(c, 'gun', flash ? 1 + age % 3 : 0, g.weapon, 48, 32, -recoil, -8, 24, 16)
  if (flash) {
    const color = ['#66feff','#ffc055','#de78ff','#ff773e','#ff4762'][g.weapon]
    light(c, 18, 0, 17 - age * 3, color)
    c.fillStyle = color
    c.fillRect(15, -1, 12 - age * 2, 3)
    for (const dir of [-1, 1]) c.fillRect(19 + age * 2, dir * (3 + age), 4 - age, 1)
    c.fillStyle = '#fffddd'
    c.fillRect(16, 0, 8 - age * 2, 1)
    c.fillRect(18, -2, 2, 5)
  }
  c.restore()
}

// Body stamps face right. Legs, weapons, mandibles and tails move independently.
const bodies = {
  zombie: [
    '  ###### ', ' #sshhhs#', ' #sbhhss#', ' #ssssrr#', '  #ssbss#', ' ###s##h#',
    '#bmmbr###', '#mbmmbr# ', '#bbmrbb# ', ' #bmbbm# ', ' #bbmrb# ', '  #####  ',
  ],
  soldier: [
    '  ######  ', ' #hhmmmb# ', ' #mbbbbb##', ' #b#rrrrr#', '  #mm#bb# ', ' ###bmm#  ',
    '#hmmhhmm# ', '#mmbrbbb# ', '#bbmmmmb# ', ' ##bmmb#  ', ' #mbbhbm# ', '  ######  ',
  ],
  alien: [
    '     ##      ', '  ###m####   ', ' #hmmbmmmh## ', '#hmbbbbbbmm# ', '#mb#rr#rrrb# ',
    ' #bmbbbbbbh##', '  #brr#h#h## ', ' #mbrb## #   ', ' #bmmbr###   ', '  #######    ',
  ],
  cyborg: [
    '      ######     ', '     #hmmhss#    ', '     #mbbsss#    ', '     #brr#rr#    ',
    '  #####mbhsh#    ', ' #hhmmm#bb##mm## ', '#hmmmbmm##mhmmmb#', '#mbrrrbmhhmmbbmb#',
    '#mbbrbbmbbbrb#bb#', ' #mmmm#bbrrrb### ', '  #bb#mmhbrbm#   ', '  #hm#bmmmmmb#   ',
    '  #mb##bsbsb#    ', '  #bb#mbmmmbm#   ', '   ##bmbbhbbmb#  ', '     #########   ',
  ],
  beast: [
    '    #    #        ##   ', '   #m#  #h#   ## #h#   ', '  #hm###hm####hm#hm#   ',
    ' #hmmmbmmmbmmmhmmm###  ', '#hmmmbmmmbmmmbbbmmhh## ', '#mbbbmbbbmbbbm#rrrbbbm#',
    '#brrbmbrrbmbrrbmbbbbm##', ' #mbbbmbbbmbbbbm#h#h#  ', ' #bmmmbmmmbmmmbb# #    ',
    '  #bb#brrrbb#bmmb###   ', '   ## ###### ##bbbbb#  ', '               #####   ',
  ],
}
const palettes = {
  zombie: ['#462649','#914062','#b4ffb2','#63bc8c','#ffe26d'],
  soldier: ['#372239','#b04c46','#ffad62','#d38776','#ff334d'],
  alien: ['#352051','#904caa','#ff83c4','#b5ff9c','#baff53'],
  cyborg: ['#20243c','#587c8c','#c3ffff','#85b782','#ff3e6d'],
  beast: ['#302049','#705298','#dbb6ff','#48d485','#86ff71'],
}

function stamp(c: Canvas, rows: string[], palette: string[], x: number, y: number) {
  const colors = ['#080a19', ...palette]
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      if (row[i] === ' ') continue
      c.fillStyle = colors['#bmhsr'.indexOf(row[i])]
      c.fillRect(x + i * 2, y + j * 2, 2, 2)
    }
  })
}

export function survivor(c: Canvas, tick: number, saved: boolean, medic = false) {
  const phase = tick + (medic ? 32 : 0)
  const skin = medic ? '#c77c60' : '#ffd099'
  const jacket = medic ? '#e9f4de' : '#58c9d0'
  const trim = medic ? '#f65360' : '#ffc459'
  const wave = saved ? 0 : Math.round(2 * Math.sin(phase / 5))
  c.fillStyle = '#0c1025'
  for (const side of [-1, 1]) c.fillRect(side * 3 - 2, 2, 5, 8)
  c.save()
  c.translate(0, saved ? 0 : 1 + Math.round(Math.sin(phase / 9)))
  c.fillStyle = '#131630'
  c.fillRect(-6, -6, 12, 11)
  c.fillRect(-6, -15, 12, 11)
  c.fillStyle = jacket
  c.fillRect(-5, -4, 10, 7)
  c.fillRect(-8, -4, 3, 6)
  c.fillRect(5, saved ? -4 : -8 + wave, 3, saved ? 6 : 8 - wave)
  c.fillStyle = skin
  c.fillRect(-4, -12, 8, 7)
  c.fillRect(-8, 1, 3, 3)
  c.fillRect(5, saved ? 1 : -10 + wave, 3, 3)
  c.fillStyle = '#38243e'
  c.fillRect(-4, -17, 8, 5)
  if (phase % 113 > 5) {
    c.fillRect(-2, -10, 1, 2)
    c.fillRect(2, -10, 1, 2)
  }
  c.fillRect(-1, -4, 1, 7)
  c.fillStyle = trim
  if (medic) {
    c.fillRect(1, -2, 3, 1)
    c.fillRect(2, -3, 1, 3)
    c.fillRect(-7, -12, 2, 9)
  } else {
    c.fillRect(-5, -17, 10, 4)
    c.fillRect(-6, -14, 13, 2)
    c.fillRect(-5, 0, 10, 1)
  }
  c.restore()
  c.save()
  c.translate(0, -3 + Math.round(Math.sin(phase / 8)))
  c.fillStyle = saved ? '#75ffbb' : '#ffc459'
  if (saved) {
    c.fillRect(-3, -20, 2, 2)
    c.fillRect(-1, -18, 2, 2)
    c.fillRect(1, -20, 2, 2)
    c.fillRect(3, -22, 2, 2)
  } else {
    c.fillRect(-1, -26, 2, 6)
    c.fillRect(-1, -18, 2, 2)
  }
  c.restore()
}

// Enemies disappear from the live list on death. Retain their last rendered
// health outside the simulation so a kill still gets the full blast animation.
type Burst = { x: number, y: number, start: number, blast: boolean }
const effects = new WeakMap<Game, { health: Map<Enemy, number>, bursts: Burst[] }>()

export function impacts(c: Canvas, g: Game) {
  let fx = effects.get(g)
  if (!fx) {
    fx = { health: new Map(), bursts: [] }
    effects.set(g, fx)
  }
  for (const [e, hp] of fx.health) {
    if (e.hp < hp) fx.bursts.push({ x: e.x, y: e.y - 12, start: g.tick, blast: e.hp <= 0 })
  }
  fx.health.clear()
  for (const e of g.enemies) fx.health.set(e, e.hp)
  fx.bursts = fx.bursts.filter(b => g.tick - b.start < 16)
  for (const b of fx.bursts) {
    const age = g.tick - b.start
    c.save()
    c.translate(Math.round(b.x), Math.round(b.y))
    if (age < 6) light(c, 0, 0, (6 - age) * (b.blast ? 6 : 3), b.blast ? '#ff652e' : '#71f8ff')
    sprite(c, 'fx', age >> 1, b.blast ? 1 : 0, 48, 48, -24, -24)
    const count = b.blast ? 12 : 6
    c.globalAlpha = 1 - age / 16
    for (let i = 0; i < count; i++) {
      const angle = i * 2 * Math.PI / count + b.x
      const radius = 4 + age * (b.blast ? 2 : 1) * (i % 2 ? .7 : 1)
      const x = Math.round(Math.cos(angle) * radius)
      const y = Math.round(Math.sin(angle) * radius + age * (age - 9) / 12)
      c.fillStyle = i % 2 ? '#ffffd3' : b.blast ? '#ff993d' : '#50edff'
      c.fillRect(x, y, b.blast ? 3 : 2, age < 6 ? 2 : 1)
    }
    c.restore()
  }
}

export function enemy(c: Canvas, e: Enemy, g: Game) {
  const k = e.kind
  const t = g.tick
  const attack = e.attack > 0
  const charging = e.charge > 0
  const wave = Math.sin(t / 5 + e.home)
  const stride = Math.round(wave * 3)
  const bob = Math.round(Math.abs(wave) * 2)
  c.save()
  c.translate(Math.round(e.x), Math.round(e.y))
  const sentinel = k === 'sentinel'
  if (sentinel && charging) {
    c.save()
    c.translate(0, -12)
    c.rotate(Math.atan2(e.ay, e.ax))
    c.fillStyle = e.charge <= 12 ? '#ff546c' : '#ff7599a0'
    for (let x = 8; x < 224; x += 8) c.fillRect(x, 0, e.charge <= 12 ? 8 : 4, 1)
    c.restore()
  }
  c.scale(e.ax < 0 ? -1 : 1, 1)
  let top = -32
  if (sentinel) {
    top = -60
    c.scale(-1, 1)
    sprite(c, 'centinela', (t >> 3) % 4, attack ? 3 : charging ? 2 : (t >> 5) % 2, 208, 160, -42, top, 84, 62)
    if (attack) light(c, 4, -30, 25, '#5effd5')
  } else if (k === 'turret' || k === 'drone') {
    const flying = k === 'drone'
    top = flying ? -22 : -24
    sprite(c, k, !flying && !g.bridge ? 0 : (t >> 3) % 4, attack || charging ? 1 : 0, 64, 48, -16, top, 32, 24)
    if (!flying && !g.bridge) {
      c.fillStyle = '#0b1229aa'
      c.fillRect(-14, -20, 28, 18)
    }
    if (attack) light(c, flying ? 0 : 14, -11, 12, '#ff414b')
  } else {
    const palette = palettes[k]
    const animal = k === 'beast' || k === 'alien'
    const boss = k === 'beast' || k === 'cyborg'
    const reach = attack ? 6 + bob : charging ? -2 : 0
    const leg = boss ? 10 : 7
    top = -bodies[k].length * 2 - leg + bob
    for (const x of animal ? [-8, 5] : [0]) {
      for (const side of [-1, 1]) {
        const foot = x + side * (3 + stride)
        c.fillStyle = '#080a19'
        c.fillRect(foot - 3, -leg - 4, 6, leg + 4)
        c.fillRect(foot - 2, -3, 7, 3)
        c.fillStyle = palette[side > 0 ? 1 : 0]
        c.fillRect(foot - 2, -leg - 2, 4, leg)
      }
    }
    c.translate(reach >> 1, top)
    if (animal) {
      for (let i = 0; i < 16; i++) {
        c.fillStyle = i > 12 ? palette[4] : palette[1]
        c.fillRect((boss ? -20 : -11) - i, 10 - i + Math.round(3 * Math.sin(i / 5 + t / 9)), 4, 4)
      }
    }
    stamp(c, bodies[k], palette, -bodies[k][0].length, 0)
    if (k === 'soldier' || k === 'cyborg') {
      const y = boss ? 18 : 14
      c.fillStyle = '#090e20'
      c.fillRect(0, y - 2, 19 + reach, boss ? 10 : 7)
      c.fillStyle = palette[1]
      c.fillRect(1, y, 15 + reach, 3)
      c.fillStyle = palette[2]
      c.fillRect(5, y, 8, 1)
      c.fillStyle = palette[4]
      c.fillRect(16 + reach, y, 2, boss ? 6 : 3)
      if (attack) light(c, 19 + reach, y, 13 + bob, palette[4])
    } else if (k === 'zombie') {
      c.fillStyle = palette[1]
      c.fillRect(-5, 12, 14 + reach, 5)
      c.fillStyle = palette[3]
      c.fillRect(8 + reach, 11 + bob, 5, 3)
      c.fillRect(12 + reach, 10 + bob, 2, 2)
    } else {
      c.fillStyle = palette[2]
      c.fillRect(boss ? 15 : 7, 15 + bob, 5 + reach, 2)
      if (attack) light(c, boss ? 20 : 10, 14, 15, palette[4])
    }
    c.translate(-(reach >> 1), -top)
  }
  if (charging) {
    light(c, 0, top - 9, 8 + bob, '#ff462d')
    c.fillStyle = '#ffae60'
    c.fillRect(-1, top - 13, 2, 5)
    c.fillRect(-1, top - 7, 2, 2)
  }
  const step = k === 'beast' || k === 'cyborg' ? 2 : 3
  const left = -Math.floor(e.hp * step / 2)
  c.fillStyle = '#100d26'
  c.fillRect(left - 1, top - 4, step * e.hp + 1, 4)
  c.fillStyle = '#ff7668'
  for (let i = 0; i < e.hp; i++) c.fillRect(left + step * i, top - 3, step - 1, 2)
  c.restore()
}
