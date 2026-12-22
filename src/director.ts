import type { Mode } from './difficulty.ts'
import type { Game } from './game.ts'
import { enemy, type Enemy } from './levels.ts'

type View = [left:number,right:number]
// every: average ticks between arrivals. pack: most at once. alive: most on the field. long/short: most per mission.
export const pressure: Record<Mode,{every:number,pack:number,alive:number,long:number,short:number}> = {
  Historia:{every:560,pack:1,alive:2,long:16,short:6},
  Arcade:{every:330,pack:2,alive:5,long:38,short:14},
  Pesadilla:{every:200,pack:3,alive:8,long:70,short:26},
}
type Recipe = {where:'air'|'ledge'|'ground', kind:Enemy['kind'], special?:number, hp:number, low:number, high:number}
// Weights while the team walks below, and while it stands on a platform.
const recipes:Recipe[]=[
  {where:'air',kind:'drone',hp:2,low:2,high:3},
  {where:'air',kind:'drone',special:18,hp:2,low:3,high:5},
  {where:'air',kind:'drone',special:19,hp:2,low:2,high:5},
  {where:'ledge',kind:'soldier',special:20,hp:3,low:3,high:3},
  {where:'ledge',kind:'soldier',hp:3,low:1,high:3},
  {where:'ground',kind:'soldier',special:21,hp:4,low:3,high:2},
  {where:'ground',kind:'alien',hp:3,low:3,high:1},
  {where:'ground',kind:'zombie',hp:2,low:2,high:0},
  {where:'ground',kind:'soldier',special:11,hp:2,low:2,high:0},
  {where:'ground',kind:'soldier',special:13,hp:2,low:2,high:0},
]
const warning=48

const blocked=(g:Game,x:number)=>g.acid.some(a=>x>a.x-14 && x<a.x+a.w+14) ||
  !g.solids.some(s=>s.kind==='solid' && s.y===180 && x>=s.x+12 && x<=s.x+s.w-12) ||
  g.solids.some(s=>s.kind==='solid' && s.y<180 && s.y+s.h>156 && x>=s.x-12 && x<=s.x+s.w+12)

// Same patrols, different corners: every run starts from other positions.
export function scatter(g:Game,rng:()=>number) {
  for(const e of g.enemies) {
    if(e.kind==='beast' || e.kind==='cyborg' || e.kind==='turret' || e.home<(g.stage===1?960:300)) continue
    const x=e.home+Math.round((rng()*2-1)*46)
    // home stays put: saved posts recognize each patrol by it.
    if(e.kind==='drone' || (e.y===180 && !blocked(g,x))) e.x=Math.max(20,Math.min(g.width-20,x))
  }
}

export type Place = 'sector'|'operation'|'cave'
export class Director {
  private wait:number
  private left:number
  private last:Recipe|undefined
  private arrivals:{enemy:Enemy,ticks:number}[]=[]
  private rng:()=>number
  private rules:typeof pressure[Mode]

  constructor(mode:Mode,place:Place,rng:()=>number) {
    this.rng=rng
    const base=pressure[mode]
    // Caverns are infested: faster arrivals and more bodies at once.
    this.rules=place==='cave'?{...base,every:base.every*.6,alive:base.alive+3,short:Math.round(base.short*1.6)}:base
    this.left=place==='sector'?this.rules.long:this.rules.short
    this.wait=this.pause()
  }
  get remaining() { return this.left }
  private pause() { return Math.round(this.rules.every*(.45+this.rng()*1.1)) }

  tick(g:Game,views:View[]) {
    if(g.ending || g.secret || g.bossActive) { this.arrivals=[]; return }
    this.arrivals=this.arrivals.filter(a=>{
      if(--a.ticks) return true
      g.enemies.push(a.enemy)
      return false
    })
    const team=g.partner?[g.player,g.partner.player]:[g.player]
    const lead=Math.max(...team.map(p=>p.x))
    if(this.left<=0 || lead<(g.stage===1 && !g.interior && !g.operation?760:180) || lead>g.width-520) return
    if(--this.wait>0) return
    this.wait=this.pause()
    const alive=g.enemies.filter(e=>e.wild && e.hp>0 && team.some(p=>Math.abs(p.x-e.x)<440)).length+this.arrivals.length
    const count=Math.min(this.left,this.rules.alive-alive,1+Math.floor(this.rng()*this.rules.pack))
    const high=team.some(p=>p.grounded && p.y<156)
    let came=0
    for(let i=0;i<count;i++) if(this.send(g,views,team,high)) came++
    this.left-=came
    if(came) g.events.push('ambush')
    // Nothing fitted here: try again soon, a few steps further on.
    else if(count>0) this.wait=40
  }

  private send(g:Game,views:View[],team:Game['player'][],high:boolean):boolean {
    const weight=(r:Recipe)=>r===this.last?0:high?r.high:r.low
    let roll=this.rng()*recipes.reduce((n,r)=>n+weight(r),0)
    const recipe=recipes.find(r=>(roll-=weight(r))<0) ?? recipes[0]
    const p=team[Math.floor(this.rng()*team.length)]
    const outside=(x:number)=>x>16 && x<g.width-16 && views.every(([l,r])=>x<l-14 || x>r+14)
    let x=0, y=180, ticks=1
    if(recipe.where==='ledge') {
      // Seen arrivals are announced on the spot and never next to anyone.
      const ledges=g.solids.filter(s=>(s.kind==='oneway' || s.kind==='solid') && s.y>=44 && s.y<=150 && s.w>=60 && s.x+s.w>p.x-170 && s.x<p.x+330)
      const spots=ledges.map(s=>({x:s.x+16+this.rng()*(s.w-32),y:s.y}))
        .filter(o=>team.every(q=>Math.abs(q.x-o.x)>96) && !g.enemies.some(e=>Math.abs(e.x-o.x)<30 && Math.abs(e.y-o.y)<10) &&
          !this.arrivals.some(a=>Math.abs(a.enemy.x-o.x)<30))
      if(!spots.length) return false
      ;({x,y}=spots[Math.floor(this.rng()*spots.length)])
      ticks=warning
    } else {
      const ahead=this.rng()<.6, edges=ahead?Math.max(...views.map(v=>v[1])):Math.min(...views.map(v=>v[0]))
      const options=Array.from({length:7},(_,i)=>edges+(ahead?1:-1)*(18+i*14+this.rng()*10)).filter(outside)
        .filter(o=>recipe.where==='air' || !blocked(g,o))
      if(!options.length) return false
      x=options[0]
      if(recipe.where==='air') y=recipe.special?50+this.rng()*24:84+this.rng()*30
    }
    const foe=enemy(recipe.kind,x,y)
    foe.hp=Math.ceil(recipe.hp*({Historia:.5,Arcade:1,Pesadilla:1.5}[g.mode]))
    if(recipe.special) foe.special=recipe.special
    foe.wild=true
    foe.ax=Math.sign(p.x-x)||1
    foe.cooldown=30
    this.last=recipe
    this.arrivals.push({enemy:foe,ticks})
    return true
  }

  draw(c:CanvasRenderingContext2D,offset:number) {
    for(const {enemy:e,ticks} of this.arrivals) {
      if(ticks<2) continue
      const x=Math.round(e.x-offset), y=Math.round(e.y), grow=1-ticks/warning
      c.fillStyle='#ff5470'; c.globalAlpha=.35+.35*grow
      c.fillRect(x-Math.round(9*grow)-2,y-26,Math.round(18*grow)+4,26)
      c.globalAlpha=1
      c.fillStyle=ticks%16<8?'#fff':'#ffbd42'
      c.fillRect(x-1,y-42,3,8); c.fillRect(x-1,y-32,3,3)
    }
  }
}
