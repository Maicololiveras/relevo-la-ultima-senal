import type { Game } from './game.ts'
import { clearGround } from './hordes.ts'
import { light } from './scenery.ts'

export type Cave = {x:number,id:number}

// Two mouths per sector and one per operation, on open ground and away from the final arena.
export function placeCaves(g:Game):Cave[] {
  if(!g.stage || g.interior || g.secret) return []
  const last=(g.enemies.find(e=>e.kind==='beast' || e.kind==='cyborg')?.home ?? g.width)-420
  const spots=g.operation ? [[.5,g.operation]] : [[.3,g.stage*2-1],[.7,g.stage*2]]
  return spots.map(([part,id])=>{
    const want=Math.round((g.stage===1 && !g.operation?Math.max(980,g.width*part):g.width*part)/8)*8
    // Patrols may walk over a mouth; walls, stations and other mouths may not.
    const scene={...g,enemies:[]}
    for(let d=0;d<1600;d+=8) for(const x of [want+d,want-d]) {
      if(x>220 && x<last && clearGround(scene,x,0) && clearGround(scene,x-14,0) && clearGround(scene,x+14,0) &&
        g.solids.some(s=>s.kind==='solid' && s.y===180 && x>=s.x+30 && x<=s.x+s.w-30)) return {x,id}
    }
    return {x:want,id}
  })
}
export function caveAt(caves:Cave[],p:Game['player']):Cave|undefined {
  return p.grounded && p.y===180 && !p.roll ? caves.find(c=>Math.abs(c.x-p.x)<17) : undefined
}

export function drawCave(c:CanvasRenderingContext2D,{x}:Cave,tick:number,done:boolean) {
  c.save(); c.translate(x,180)
  const glow=done?'#82ffbf':'#c07bff'
  // Broken rock around a black throat.
  c.fillStyle='#0a0818'
  for(const [dx,h] of [[-26,16],[-22,28],[-16,38],[-8,44],[0,46],[8,43],[16,36],[21,26],[25,14]]) c.fillRect(dx-5,-h,11,h)
  c.fillStyle='#4a3b63'
  for(const [dx,h] of [[-26,16],[-22,28],[-16,38],[-8,44],[0,46],[8,43],[16,36],[21,26],[25,14]]) { c.fillRect(dx-5,-h,10,3); c.fillRect(dx-(dx<0?5:-3),-h,3,9) }
  c.fillStyle='#02020a'; c.fillRect(-15,-30,30,30); c.fillRect(-10,-36,20,8)
  light(c,0,-13,26+3*Math.sin(tick/15),glow)
  // Something looks back from inside.
  if(!done && tick%190>24) for(const [ex,ey] of [[-7,-20],[5,-12],[-3,-7]]) { c.fillStyle='#ff5470'; c.fillRect(ex,ey,2,2); c.fillRect(ex+5,ey,2,2) }
  c.fillStyle=glow
  const bob=Math.round(Math.sin(tick/11)*2)
  for(let i=0;i<4;i++) c.fillRect(-4+i,-58+i+bob,8-i*2,1)
  c.restore()
}

let gloom:HTMLCanvasElement|undefined
// Caverns only show what the team's lamps reach.
export function drawGloom(c:CanvasRenderingContext2D,g:Game,offset:number) {
  gloom??=Object.assign(document.createElement('canvas'),{width:384,height:216})
  const s=gloom.getContext('2d')!
  s.globalCompositeOperation='source-over'
  s.clearRect(0,0,384,216)
  s.fillStyle='rgba(4,2,16,.74)'; s.fillRect(0,0,384,216)
  s.globalCompositeOperation='destination-out'
  const hole=(x:number,y:number,r:number)=>{
    if(x<-r || x>384+r) return
    const ring=s.createRadialGradient(x,y,r*.3,x,y,r)
    ring.addColorStop(0,'#000'); ring.addColorStop(1,'#0000')
    s.fillStyle=ring; s.fillRect(x-r,y-r,r*2,r*2)
  }
  for(const p of g.partner?[g.player,g.partner.player]:[g.player]) { hole(p.x-offset,p.y-14,118); hole(p.x-offset+p.facing*60,p.y-16,92) }
  // Every attack gives itself away.
  for(const shot of g.shots.slice(-24)) hole(shot.x-offset,shot.y,24)
  for(const e of g.enemies) if(e.charge || e.kind==='beast' || e.kind==='cyborg') hole(e.x-offset,e.y-16,e.kind==='beast'||e.kind==='cyborg'?110:32)
  for(const o of g.items) if(o.kind==='checkpoint' || o.kind==='exit' || o.kind==='rescue') hole(o.x-offset,o.y-6,38)
  c.drawImage(gloom,0,0)
}
