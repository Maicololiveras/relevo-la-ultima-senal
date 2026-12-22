import { create, type Game, type Hero } from './game.ts'
import { campaignLevel, enemy, stageNames } from './levels.ts'
import { modes, setDifficulty } from './difficulty.ts'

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
    if(x<next || game.items.some(i=>Math.abs(i.x-x)<36) ||
      game.enemies.some(e=>Math.abs(e.home-x)<45) ||
      game.solids.some(s=>s.kind==='solid' && s.y<180 && s.y+s.h>156 && x>=s.x-10 && x<=s.x+s.w+10)) continue
    const elite=wave===5 || wave===13
    const foe=enemy('soldier',x)
    foe.special=elite ? 15+(stage+wave)%3 : 11+(stage+wave)%4
    foe.hp=elite?9:2
    game.enemies.push(foe)
    next=x+(elite?270:wave%2?210:78)
    wave++
  }
  setDifficulty(game,mode)
  return game
}

const key=(mode:Mode)=>`relevo.campaign.${mode}`
export function save(storage:Pick<Storage,'setItem'>,mode:Mode,state:Progress) {
  storage.setItem(key(mode),JSON.stringify(state))
}
export function load(storage:Pick<Storage,'getItem'>,mode:Mode):Progress {
  try {
    const {stage,score,saved,signal}=JSON.parse(storage.getItem(key(mode)) || 'null')
    if(Number.isInteger(stage) && stage>=1 && stage<=stageNames.length &&
      Number.isSafeInteger(score) && score>=0 && Number.isInteger(saved) && saved>=0 &&
      saved<=2*(stage-1) && typeof signal==='boolean') return {stage,score,saved,signal}
  } catch { /* Disabled storage or malformed local data. */ }
  return progress()
}
