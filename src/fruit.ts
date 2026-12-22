import type { Game } from './game.ts'
import type { Enemy } from './levels.ts'
import { height } from './physics.ts'

const fruits = [
  {name:'Ráfaga',color:'#ff4864',shade:'#a7225a',rows:['...ll.','..l...','.rrsr.','rwrrrs','rrrrrs','.rrss.','..ss..']},
  {name:'Turbo',color:'#ffdc42',shade:'#fa8135',rows:['..l.l.','...l..','..rr..','..wr..','.rwrr.','rrrrrs','.ssss.']},
  {name:'Escudo',color:'#62e6ff',shade:'#7561ec',rows:['.l..l.','..ll..','.rrrr.','rwrrrs','rrsrss','.rrss.','..rs..']}
]
type Drop = {slot:number,x:number,y:number,floor:number}

export class FruitPowers {
  private unlocked=new Set<number>()
  private selected=0
  private next=6
  private shieldTick=0
  private living:Enemy[]=[]
  private room=''
  private drops:Drop[]=[]
  private bob=0

  get label():string {
    if(!this.selected) return 'Frutas —'
    return `${[...this.unlocked].sort().join('')} · ${fruits[this.selected-6].name}`
  }

  get slots():number[] { return [...this.unlocked].sort() }
  get current():number { return this.selected }
  get name():string { return this.selected ? fruits[this.selected-6].name : '' }

  before(g:Game,slot:number) {
    if(g.ending) return
    this.room=g.scene
    // Projectiles mutate hp before filtering the enemy list. Keep the live references.
    this.living=g.enemies.filter(e=>e.hp>0)
    if(this.unlocked.has(slot)) this.selected=slot
    // move() ticks timers before applying them: two ticks grants just this step.
    for(const p of g.partner?[g.player,g.partner.player]:[g.player]) {
      if(this.selected===6 && p.shoot>1 && g.tick%3===0) p.shoot--
      if(this.selected===7) p.speed=Math.max(p.speed,2)
      if(this.selected===8 && this.shieldTick<45) p.shield=Math.max(p.shield,2)
    }
    if(this.selected===8) this.shieldTick=(this.shieldTick+1)%300
  }

  after(g:Game) {
    if(this.room!==g.scene) { this.drops=[]; return }
    if(g.ending || g.events.includes('death')) return
    for(const e of this.living) {
      if(e.hp>0) continue
      // Use permanent surfaces so a retreating bridge cannot strand a reward.
      let distance=Infinity, x=e.x, floor=e.y
      for(const s of g.solids) {
        if(s.y<e.y || (s.kind!=='solid' && s.kind!=='oneway')) continue
        const center=Math.max(s.x+6,Math.min(e.x,s.x+s.w-6))
        const dx=Math.abs(center-e.x)
        if(dx<distance || (dx===distance && s.y<floor)) {
          distance=dx; x=center; floor=s.y
        }
      }
      this.drops.push({slot:this.next,x,y:e.y,floor})
      this.next=this.next===8?6:this.next+1
    }
    this.bob=Math.round(1-Math.cos(g.tick/6))
    const actors=g.partner?[g,g.partner]:[g]
    this.drops=this.drops.filter(d=>{
      d.y=Math.min(d.y+3,d.floor)
      const bottom=d.y-this.bob
      const overlaps=actors.some(actor=>Math.abs(actor.player.x-d.x)<12 &&
        actor.player.y>bottom-14 && actor.player.y-height(actor)<bottom)
      if(!overlaps) return true
      this.unlocked.add(d.slot)
      if(!this.selected) this.selected=d.slot
      g.events.push('pickup')
      return false
    })
  }

  draw(ctx:CanvasRenderingContext2D,cameraX:number) {
    for(const d of this.drops) {
      const fruit=fruits[d.slot-6]
      const colors:Record<string,string>={l:'#78f581',r:fruit.color,s:fruit.shade,w:'#fffde3'}
      const x=Math.round(d.x-cameraX)-6, y=Math.round(d.y)-this.bob-14
      fruit.rows.forEach((row,j)=>{
        for(let i=0;i<row.length;i++) {
          if(row[i]==='.') continue
          ctx.fillStyle=colors[row[i]]
          ctx.fillRect(x+i*2,y+j*2,2,2)
        }
      })
    }
  }
}
