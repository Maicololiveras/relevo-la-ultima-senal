import type { Game, Actor } from '../game.ts'
import type { Enemy } from '../levels.ts'

export const name = 'Buzo abisal'

export function tick(g:Game, e:Enemy, _target:Actor, distance:number):void {
  e.y = 180
  if (e.cooldown) e.cooldown--
  if (e.charge) {
    if (--e.charge) return
    const dir = e.ax < 0 ? -1 : 1
    for (const angle of [0.06, 0.36, 0.66]) {
      g.shots.push({x:e.x, y:e.y-12, vx:dir*1.6*Math.cos(angle), vy:-1.6*Math.sin(angle),
        weapon:0, hostile:true, life:90})
    }
    e.cooldown = 100
  } else if (!e.cooldown && distance <= 144) {
    e.charge = 36
  } else if (distance > 84) {
    e.x += e.ax * 0.32
  }
}

export function draw(c:CanvasRenderingContext2D, e:Enemy, time:number):void {
  c.save()
  c.scale(e.ax < 0 ? -1 : 1, 1)
  const dark = '#102037', brass = '#d78943', foam = '#aaffff'
  const step = !e.charge && Math.floor(time/14)%2
  c.fillStyle = dark
  c.fillRect(-7, -12, 13, 10)
  c.fillRect(-8, -4, 7, 4)
  c.fillRect(2, -4, 7, 4)
  c.fillRect(-10, -17, 5, 13)
  c.fillStyle = '#287785'
  c.fillRect(-9, -16, 3, 10)
  c.fillRect(-5, -10, 9, 5)
  c.fillStyle = brass
  c.fillRect(-7, step ? -3 : -2, 6, 2)
  c.fillRect(3, step ? -2 : -3, 6, 2)
  c.fillRect(-6, -21, 14, 10)
  c.fillRect(-3, -24, 8, 3)
  c.fillRect(-7, -12, 15, 2)
  c.fillStyle = '#ffda85'
  c.fillRect(-3, -23, 6, 2)
  c.fillRect(-5, -20, 2, 5)
  c.fillStyle = dark
  c.fillRect(-1, -21, 8, 8)
  c.fillRect(5, -14, 6, 5)
  c.fillStyle = e.charge ? '#ff6548' : '#34cbd4'
  c.fillRect(0, -20, 6, 6)
  c.fillStyle = foam
  c.fillRect(1, -19, 3, 2)
  if (e.charge) {
    const size = 2 + Math.floor((36-e.charge)/9)
    c.fillStyle = '#34cbd4'
    c.fillRect(9, -12-size, size, size*2)
    c.fillStyle = foam
    c.fillRect(10, -11-size, 2, 2)
    c.fillRect(10, -18-(time%8), 2, 2)
  }
  c.restore()
}
