import { create, type Game, type Hero } from './game.ts'
import { campaignLevel, enemy, stageNames } from './levels.ts'
import { modes, setDifficulty } from './difficulty.ts'

import {addHorde,clearGround,swarm} from './hordes.ts'

type Mode = keyof typeof modes
export type Progress = {stage:number,score:number,saved:number,signal:boolean}

// A save describes a fresh mission, never a partially mutated world.
export function progress(g?:Game):Progress {
  if (!g) return {stage:1,score:0,saved:0,signal:false}
  return {stage:Math.min(stageNames.length,g.stage+1), score:g.score, saved:g.saved, signal:g.signal || g.secret}
}

export function mission(state:Progress,hero:Hero,partner:Hero|undefined,mode:Mode) {
  const game=create(hero,partner)
  Object.assign(game,campaignLevel(state.stage),state)
  const troops=game.enemies.filter(e=>e.kind==='soldier' || e.kind==='zombie' || e.kind==='alien')
  for(let i=0;i<troops.length;i+=3) {
    const e=troops[i]
    e.kind='soldier'; e.special=state.stage; e.hp=3
  }
  // March in pairs through the open intervals between existing patrols.
  const stage=game.stage
  const boss=game.enemies.find(e=>e.kind==='cyborg' || e.kind==='beast')!
  if(stage===10) boss.hp=90
  let next=stage===1?940:320, wave=0
  for(let x=next;x<boss.home-320;x+=16) {
    if(x<next || !clearGround(game,x,45)) continue
    const elite=wave===5 || wave===13
    const foe=enemy('soldier',x)
    foe.special=elite ? 15+(stage+wave)%3 : 11+(stage+wave)%4
    foe.hp=elite?9:2
    game.enemies.push(foe)
    next=x+(elite?270:wave%2?210:78)
    wave++
  }
  const interval={Historia:180,Arcade:112,Pesadilla:72}
  addHorde(game,stage===1?940:320,boss.home-320,interval[mode])
  swarm(game,stage===1?980:420,boss.home-320,{Historia:900,Arcade:270,Pesadilla:118},mode)
  setDifficulty(game,mode)
  return game
}

// More rescues or a restored signal, without giving up either.
export const better=(a:Progress,b:Progress)=>
  a.saved>=b.saved && a.signal>=b.signal && (a.saved>b.saved || a.signal>b.signal)

// A replay that catches up returns to the saved campaign, unless it rescued more
// civilians or restored the signal without giving up either. `held` is what the
// player would resume: the post inside that sector, if any.
export function rejoin(run:Progress,saved:Progress,held=saved):{entry:Progress,replay:boolean,store:boolean} {
  if(run.stage<saved.stage) return {entry:run,replay:true,store:false}
  if(run.stage>saved.stage || better(run,held)) return {entry:run,replay:false,store:true}
  return {entry:saved,replay:false,store:false}
}

// This tab's copy covers a disk that refused the write or can no longer be read;
// otherwise the disk wins, since another tab may have written it. A pending copy
// never outranks a better run at the same sector.
export function newest(copy:{entry:Progress,persistent:boolean}|undefined,disk:Progress):Progress {
  if(!copy || copy.entry.stage<disk.stage) return disk
  if(copy.entry.stage>disk.stage) return copy.entry
  return copy.persistent || better(disk,copy.entry) ? disk : copy.entry
}

const key=(mode:Mode)=>`relevo.campaign.${mode}`
export function save(storage:Pick<Storage,'setItem'>,mode:Mode,state:Progress) {
  storage.setItem(key(mode),JSON.stringify(state))
}
export function load(storage:Pick<Storage,'getItem'>,mode:Mode):Progress {
  try { return parse(JSON.parse(storage.getItem(key(mode)) || 'null')) ?? progress() }
  catch { return progress() /* Disabled storage or malformed local data. */ }
}
export function parse(state:Progress|null|undefined):Progress|undefined {
  if(state) {
    const {stage,score,saved,signal}=state
    if(Number.isInteger(stage) && stage>=1 && stage<=stageNames.length &&
      Number.isSafeInteger(score) && score>=0 && Number.isInteger(saved) && saved>=0 &&
      saved<=2*(stage-1) && typeof signal==='boolean') return {stage,score,saved,signal}
  }
}
