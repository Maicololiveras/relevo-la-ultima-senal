import type { Game, Actor } from '../game.ts'
import type { Enemy } from '../levels.ts'

export const name = 'Francotirador de escombros'

export function tick(g:Game, e:Enemy, _target:Actor, _distance:number):void {
  e.y=180
  if(e.cooldown) {
    e.cooldown--
    e.x+=Math.sign(e.home-e.x)*Math.min(0.5,Math.abs(e.home-e.x))
  } else if(e.attack) {
    if(--e.attack===0) {
      g.shots.push({x:e.x,y:e.y-12,vx:e.ax*5,vy:e.ay*5,weapon:0,hostile:true,life:90})
      e.x-=e.ax*4
      e.cooldown=96
    }
  } else if(e.charge) {
    // enemyTick stops tracking the target during this final warning.
    if(--e.charge===0) e.attack=24
  } else e.charge=48
}

export function draw(c:CanvasRenderingContext2D, e:Enemy, time:number):void {
  c.save()
  c.scale(e.ax<0?-1:1,1)
  c.fillStyle='#242335'
  c.fillRect(-9,-5,7,5)
  c.fillRect(3,-8,5,8)
  c.fillRect(-8,-16,14,12)
  c.fillRect(-6,-22,12,7)
  c.fillStyle='#786258'
  c.fillRect(-10,-14,6,10)
  c.fillRect(-6,-18,7,11)
  c.fillRect(-7,-22,11,4)
  c.fillStyle='#c99b70'
  c.fillRect(-4,-24,6,3)
  c.fillRect(1,-21,6,2)
  c.fillRect(-9,-13,4,3)
  c.fillRect(2,-8,6,3)
  c.fillStyle='#ffb34e'
  c.fillRect(2,-18,4,2)

  c.translate(0,-12)
  c.rotate(e.cooldown?0.35:Math.atan2(e.ay,Math.abs(e.ax)))
  c.fillStyle='#171c29'
  c.fillRect(-5,-2,12,5)
  c.fillRect(6,-1,9,2)
  c.fillRect(2,-5,6,3)
  c.fillStyle='#89929b'
  c.fillRect(0,-1,6,2)
  c.fillRect(13,-2,3,4)
  if(e.charge || e.attack) {
    c.fillStyle=e.attack?'#ff5046':'#ffbb58'
    c.fillRect(7,-5,2,3)
    c.globalAlpha=e.attack?0.8:0.45
    if(e.attack) c.fillRect(16,0,208,1)
    else for(let x=16+time%8;x<224;x+=8) c.fillRect(x,0,4,1)
  }
  c.restore()
}
