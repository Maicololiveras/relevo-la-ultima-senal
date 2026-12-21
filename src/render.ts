import type { create } from './game.ts'
import { enemy, hero, impacts, pickup, projectile, survivor } from './animation.ts'
import { backdrop, light, terrain } from './scenery.ts'
export { loadArt } from './animation.ts'

type Game = ReturnType<typeof create>
type Canvas = CanvasRenderingContext2D

function relayWiring(c: Canvas, g: Game) {
  const start = g.items.find(i => i.kind === 'on')
  const end = g.items.find(i => i.kind === 'off')
  if (!start || !end) return
  const y = start.y + 23
  c.beginPath()
  c.moveTo(start.x, start.y)
  c.lineTo(start.x, y)
  c.lineTo(end.x, y)
  c.lineTo(end.x, end.y)
  c.lineWidth = 5
  c.strokeStyle = '#080e20'
  c.stroke()
  c.lineWidth = 2
  c.strokeStyle = g.bridge ? '#ffab4b' : '#496680'
  c.stroke()
  if (g.bridge) {
    c.fillStyle = '#fff8b9'
    for (let x = start.x + g.tick % 24; x < end.x; x += 24) c.fillRect(x, y - 1, 6, 2)
  }
}

function station(c: Canvas, item: Game['items'][number], tick: number, medic: boolean) {
  const {kind, active} = item
  if (kind === 'rescue') {
    survivor(c, tick, active, medic)
    return
  }
  if (kind === 'speed' || kind === 'shield' || kind === 'life') {
    if (active) pickup(c, kind, tick)
    return
  }
  const door = kind === 'exit' || kind === 'secret'
  const color = kind === 'secret' ? '#ef88ff' : kind === 'off' ? '#ffb445' : '#59ffdc'
  const w = door ? 18 : 9
  const top = door ? -34 : -16
  c.fillStyle = '#090f20'
  c.fillRect(-w, top, w * 2, 10 - top)
  c.fillStyle = '#415071'
  c.fillRect(-w + 2, top + 2, w * 2 - 4, 8 - top)
  c.fillStyle = '#171c32'
  c.fillRect(-w + 4, top + 4, w * 2 - 8, 6 - top)
  c.fillStyle = active || door ? color : '#7886a1'
  c.fillRect(-w + 3, top + 1, w * 2 - 6, 2)
  if (door) {
    for (let i = 0; i < 4; i++) {
      c.fillStyle = '#283552'
      c.fillRect(-13, top + 5 + i * 9, 26, 7)
    }
    light(c, 0, -10, 21 + Math.sin(tick / 13) * 3, color)
    c.fillStyle = color
    for (let j = -5; j <= 5; j++) c.fillRect(3 - Math.abs(j), -10 + j, 3, 1)
  } else if (kind === 'checkpoint') {
    c.fillStyle = color
    c.fillRect(-3, -10, 2, 12)
    c.fillRect(-1, -10, 5, 5)
    if (active) light(c, 0, -6, 14, color)
    return
  } else {
    if (active) light(c, 0, -5, 16, color)
    c.fillStyle = color
    c.fillRect(-3, -7, 6, 2)
    if (kind === 'on') c.fillRect(-1, -9, 2, 6)
    c.fillStyle = active ? color : '#495176'
    c.fillRect(-3, 3, 6, 2)
  }
  const label = {exit: 'SALIDA', secret: '¿?', on: 'ON', off: 'OFF'}[kind]
  c.font = 'bold 8px monospace'
  c.textAlign = 'center'
  c.fillStyle = '#090f20'
  c.fillRect(-w - 2, top - 10, 2 * w + 4, 10)
  c.fillStyle = color
  c.fillText(label, 0, top - 2)
}

export function drawWorld(ctx: Canvas, g: Game, cameraX: number) {
  const camera = Math.round(cameraX)
  ctx.save()
  ctx.imageSmoothingEnabled = false
  backdrop(ctx, g, camera)
  ctx.translate(-camera, 0)
  terrain(ctx, g, camera)
  for (const s of g.solids) {
    if (!s.breakable) continue
    ctx.fillStyle = '#552338'
    ctx.fillRect(s.x, s.y, s.w, s.h)
    ctx.strokeStyle = '#ffbe5a'
    ctx.lineWidth = 2
    ctx.strokeRect(s.x + 1, s.y + 1, s.w - 2, s.h - 2)
    for (let i = 3; i < s.w - 3; i++) {
      const y = Math.floor(i * s.h / s.w)
      ctx.fillStyle = '#f49042'
      ctx.fillRect(s.x + i, s.y + y, 1, 2)
      ctx.fillRect(s.x + i, s.y + s.h - y, 1, 2)
    }
  }
  relayWiring(ctx, g)
  const medic = g.items.find(item => item.kind === 'rescue')
  for (const item of g.items) {
    if (item.x < camera - 24 || item.x > camera + 408) continue
    ctx.save()
    ctx.translate(Math.round(item.x), Math.round(item.y))
    station(ctx, item, g.tick, item === medic)
    ctx.restore()
  }
  for (const e of g.enemies) {
    if (e.hp > 0 && e.x > camera - 50 && e.x < camera + 434) enemy(ctx, e, g)
  }
  impacts(ctx, g)
  hero(ctx, g)
  if (g.partner) {
    hero(ctx, {...g, ...g.partner})
    ctx.font = 'bold 8px monospace'
    ctx.textAlign = 'center'
    for (const [i, actor] of [g.player, g.partner.player].entries()) {
      ctx.fillStyle = i ? '#ffe577' : '#74ffcf'
      ctx.fillText(`J${i+1}`, Math.round(actor.x), Math.round(actor.y) - (actor.crouch ? 27 : 39))
    }
  }
  for (const shot of g.shots) projectile(ctx, shot, g.tick)
  ctx.restore()
}
