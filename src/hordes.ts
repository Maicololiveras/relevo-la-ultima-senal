import type {Game} from './game.ts'
import {enemy} from './levels.ts'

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
