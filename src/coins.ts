import { coinReach } from './kit.ts'
import type { Game } from './game.ts'
import type { Enemy } from './levels.ts'
import { height } from './physics.ts'

type Coin = {x:number, y:number, floor:number, vy:number}

export class Coins {
  private living:Enemy[]=[]
  private drops:Coin[]=[]
  private room=''
  private kills=0
  private spin=0

  before(g:Game) {
    this.room=g.scene
    this.living=g.enemies.filter(e=>e.hp>0)
  }

  after(g:Game,cavern:boolean):number {
    if(this.room!==g.scene) { this.drops=[]; return 0 }
    for(const e of this.living) {
      if(e.hp>0 || this.kills++%3!==0) continue
      // Land on permanent terrain, including the nearest ledge for kills over pits.
      let x=e.x, floor=e.y, distance=Infinity
      for(const s of g.solids) {
        if(s.kind!=='solid' && s.kind!=='oneway') continue
        const center=Math.max(s.x+6,Math.min(e.x,s.x+s.w-6))
        const dx=Math.abs(center-e.x)
        // Nearest column first; within it, the first surface underneath, else the closest above.
        const fall=s.y-e.y, best=floor-e.y
        const higher=fall>=0 ? best<0 || fall<best : best<0 && fall>best
        if(dx<distance || (dx===distance && higher)) {
          x=center; floor=s.y; distance=dx
        }
      }
      this.drops.push({x,y:e.y,floor,vy:-3})
    }
    this.living=[]
    this.spin=g.tick/5
    const actors=g.partner?[g,g.partner]:[g]
    let credits=0
    const reach=coinReach(g.gear.kit), slack=reach-11
    this.drops=this.drops.filter(d=>{
      d.vy+=0.35
      d.y=Math.min(d.floor,d.y+d.vy)
      if(!actors.some(a=>Math.abs(a.player.x-d.x)<reach && a.player.y>d.y-12-slack && a.player.y-height(a)<d.y-2+slack)) return true
      credits+=cavern?2:1
      g.events.push('pickup')
      return false
    })
    return credits
  }

  draw(ctx:CanvasRenderingContext2D,offset:number) {
    const r=1+Math.round(4*Math.abs(Math.cos(this.spin)))
    for(const d of this.drops) {
      const x=Math.round(d.x-offset), y=Math.round(d.y)-12
      ctx.fillStyle='#843e10'
      ctx.fillRect(x-r,y+2,2*r,6)
      ctx.fillRect(x-r+1,y,2*r-2,10)
      ctx.fillStyle='#ffcb28'
      ctx.fillRect(x-r+1,y+1,2*r-2,8)
      ctx.fillStyle='#fff7ad'
      ctx.fillRect(x-1,y+2,2,5)
    }
  }
}
