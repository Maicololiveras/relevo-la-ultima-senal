import type { Game, Actor } from '../game.ts'
import type { Enemy } from '../levels.ts'

export const name = 'Mutante probeta'

export function tick(g:Game, e:Enemy, target:Actor, distance:number):void {
  e.y = 180
  if (e.cooldown) e.cooldown--
  if (e.attack) e.attack--
  if (e.charge) {
    if (--e.charge) return
    const dx = target.player.x - e.x
    // After 32 ticks the drop returns to mouth height, at most 112 px away.
    g.shots.push({
      x:e.x, y:e.y-12, vx:Math.max(-3.5, Math.min(3.5, dx/32)),
      get vy() { return (90 - this.life! - 15.5) * 0.2 },
      weapon:0, hostile:true, life:90
    })
    e.attack = 10
    e.cooldown = 88
    return
  }
  if (!e.cooldown && distance <= 112) {
    e.charge = 32
    return
  }
  const dir = Math.sign(e.ax)
  if (distance > 96 && (e.x-e.home)*dir < 72) e.x += dir*0.48
  else if (distance < 48 && (e.x-e.home)*dir > -48) e.x -= dir*0.36
}

export function draw(c:CanvasRenderingContext2D, e:Enemy, time:number):void {
  c.save()
  c.scale(e.ax < 0 ? -1 : 1, 1)
  const acid = e.charge && e.charge % 8 < 4 ? '#ffffbc' : '#baff39'
  const fill = e.charge ? 6 + Math.floor((32-e.charge)/5) : 5
  c.fillStyle = '#492960'
  c.fillRect(-9,-5,7,5)
  c.fillRect(2,-5,8,5)
  c.fillRect(-8,-15,15,12)
  c.fillStyle = '#a759a8'
  c.fillRect(-5,-14,12,9)
  c.fillRect(0,-18,9,8)
  c.fillStyle = '#251937'
  c.fillRect(4,-12,6,e.attack ? 5 : 2)
  c.fillRect(-10,-24,10,3)
  c.fillStyle = '#66c6cf'
  c.fillRect(-9,-21,8,15)
  c.fillStyle = acid
  c.fillRect(-8,-7-fill,6,fill)
  c.fillRect(4,-17,4,3)
  if (e.charge) c.fillRect(8,-12,3,3 + Math.floor((32-e.charge)/8))
  c.fillStyle = '#f1ffff'
  c.fillRect(-8,-20,2,6)
  c.fillRect(-5,-9-Math.floor(time/5)%fill,2,2)
  c.restore()
}
