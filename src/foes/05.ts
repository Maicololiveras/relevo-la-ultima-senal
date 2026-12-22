import type { Game, Actor } from '../game.ts'
import type { Enemy } from '../levels.ts'

export const name = 'Escolta de tren'

export function tick(g:Game, e:Enemy, _target:Actor, _distance:number):void {
  e.y = 180
  if (e.cooldown) {
    if (e.cooldown > 60) e.x -= Math.sign(e.ax) * 1.25
    else e.x += (e.home - e.x) / e.cooldown
    e.cooldown--
    return
  }
  if (!e.attack) {
    if (!e.charge) { e.charge = 32; return }
    if (--e.charge) return
    e.attack = 24
  }
  // Two quick rounds, then a delayed third along the same sight line.
  if (e.attack === 24 || e.attack === 16 || e.attack === 1) {
    g.shots.push({x:e.x, y:e.y-12, vx:3*e.ax, vy:3*e.ay, weapon:0, hostile:true, life:90})
  }
  if (!--e.attack) e.cooldown = 84
}

export function draw(c:CanvasRenderingContext2D, e:Enemy, time:number):void {
  c.save()
  c.scale(e.ax < 0 ? -1 : 1, 1)
  const stride = e.cooldown ? Math.round(2 * Math.sin(time / 3)) : 0
  const flash = e.attack === 23 || e.attack === 15 || e.cooldown === 84
  const signal = e.charge ? (e.charge % 8 < 4 ? '#fff5b1' : '#ff413d') : '#77ebdf'
  // Boots, navy coat and reflective railway sash.
  c.fillStyle = '#10152d'
  c.fillRect(-6-stride, -7, 5, 7)
  c.fillRect(1+stride, -7, 6, 7)
  c.fillRect(-7, -16, 13, 11)
  c.fillStyle = '#35557a'
  c.fillRect(-6, -15, 10, 9)
  c.fillStyle = '#ffad38'
  c.fillRect(-6, -9, 11, 2)
  c.fillRect(-5, -15, 3, 7)
  // Peaked cap and signal lamp.
  c.fillStyle = '#131831'
  c.fillRect(-5, -22, 11, 7)
  c.fillRect(-6, -24, 12, 4)
  c.fillRect(3, -21, 5, 2)
  c.fillStyle = '#e04a43'
  c.fillRect(-5, -23, 10, 2)
  c.fillStyle = signal
  c.fillRect(0, -19, 5, 2)
  c.fillRect(-9, -17, 3, 5)
  c.translate(1, -12)
  c.rotate(Math.atan2(e.ay, Math.abs(e.ax)))
  c.fillStyle = '#10152d'
  c.fillRect(-2, -2, 13, 5)
  c.fillStyle = '#93aec2'
  c.fillRect(0, -1, 10, 2)
  if (e.charge || flash) {
    c.fillStyle = flash ? '#fff592' : signal
    c.fillRect(10, -2, flash ? 6 : 3, 4)
  }
  c.restore()
}
