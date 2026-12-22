import type {Game} from './game.ts'
import {enemy} from './levels.ts'
import type {Mode} from './difficulty.ts'

export function clearGround(g:Game,x:number,spacing:number) {
  return !g.items.some(i=>Math.abs(i.x-x)<36) &&
    !g.enemies.some(e=>Math.abs(e.home-x)<spacing) &&
    !g.solids.some(s=>s.kind==='solid' && s.y<180 && s.y+s.h>156 && x>=s.x-10 && x<=s.x+s.w+10)
}

// Fill gaps in existing patrols without adding more ranged fire or elite targets.
export function addHorde(g:Game,start:number,end:number,interval:number) {
  for(let x=start;x<end;) {
    if(clearGround(g,x,32)) {
      g.enemies.push(enemy('zombie',x))
      x+=interval
    } else x+=8
  }
}

// A second wave by difficulty. Always appended last, so saved posts keep pointing at the same enemies.
const mix=[['zombie',0],['alien',0],['soldier',11],['zombie',0],['drone',0],['soldier',13],['alien',0],['soldier',0]] as const
const nest=[['zombie',0],['soldier',11],['drone',18],['alien',0],['soldier',14],['zombie',0],['soldier',21],['drone',19],
  ['soldier',12],['alien',0],['soldier',15],['zombie',0],['soldier',13]] as const
export function swarm(g:Game,start:number,end:number,interval:Record<Mode,number>,mode:Mode,cave=false) {
  const gap=interval[mode], pool=cave?nest:mix
  let n=0
  for(let x=start;x<end;) {
    const floor=g.solids.some(s=>s.kind==='solid' && s.y===180 && x>=s.x+16 && x<=s.x+s.w-16)
    if(floor && !g.acid.some(a=>x>a.x-24 && x<a.x+a.w+24) && clearGround(g,x,20)) {
      const [kind,special]=pool[(n+g.stage)%pool.length]
      const foe=enemy(kind,x,kind==='drone'?special?60:92:180)
      if(special) { foe.special=cave?special:special+(n>>3)%2; foe.hp=special===15?6:special===21?4:2 }
      g.enemies.push(foe)
      n++; x+=gap
    } else x+=8
  }
}
