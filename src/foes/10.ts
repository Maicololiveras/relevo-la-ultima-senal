import type { Game, Actor } from '../game.ts'
import type { Enemy } from '../levels.ts'

export const name = 'Fantasma de señal'

export function tick(g:Game, e:Enemy, _target:Actor, distance:number):void {
  e.y = 180
  if (e.cooldown) e.cooldown--
  if (e.charge || e.attack) {
    // The engine holds the first shot's aim until the echo fires.
    if (e.charge) {
      if (--e.charge) return
      e.attack = 10
      e.cooldown = 96
    } else if (--e.attack) return
    g.shots.push({x:e.x, y:e.y-12, vx:2.6*e.ax, vy:2.6*e.ay,
      weapon:0, hostile:true, life:90})
  } else if (e.cooldown > 80) {
    const retreat = e.x - Math.sign(e.ax)*4
    e.x = Math.max(e.home-40, Math.min(e.home+40, retreat))
  } else if (!e.cooldown) {
    e.charge = 32
  } else if (distance > 96) {
    e.x += Math.sign(e.home-e.x)*Math.min(0.4, Math.abs(e.home-e.x))
  }
}

export function draw(c:CanvasRenderingContext2D, e:Enemy, time:number):void {
  c.save()
  c.scale(e.ax < 0 ? -1 : 1, 1)
  const glitch = !e.attack && e.cooldown > 80
  const shift = glitch ? (time%2 ? 3 : -3) : 0
  const cyan = '#6afff5', pink = '#ff50c9'
  c.fillStyle = '#392265'
  c.fillRect(-7, -20, 14, 16)
  c.fillRect(-4, -24, 8, 4)
  c.fillRect(-9, -13, 18, 6)
  c.fillStyle = '#9464ef'
  c.fillRect(-6, -22, 12, 3)
  c.fillRect(-7+shift, -14, 14, 3)
  for (let i=0; i<3; i++) {
    const drop = Math.floor(time/6+i)%3
    c.fillRect(-8+i*6, -7, 4, 5+drop)
  }
  c.fillStyle = '#140f31'
  c.fillRect(-4-shift, -19, 12, 5)
  c.fillStyle = e.charge || e.attack ? '#ffdf63' : cyan
  c.fillRect(shift, -18, 2, 3)
  c.fillRect(5+shift, -18, 2, 3)
  c.fillStyle = cyan
  c.fillRect(-10+shift, -16, 5, 1)
  c.fillRect(-8-shift, -9, 8, 1)
  c.fillStyle = pink
  c.fillRect(-10-shift, -12, 6, 2)
  c.fillRect(3+shift, -6, 7, 1)
  if (e.charge || e.attack) {
    const size = e.attack ? 4 : 1+Math.floor((32-e.charge)/8)
    c.fillStyle = '#fff799'
    if (e.charge) c.fillRect(7, -14-size, size, size)
    c.fillRect(7, -10, size, size)
  }
  c.restore()
}
