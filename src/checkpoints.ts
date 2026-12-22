import {mission, save as saveCampaign, type Progress} from './campaign.ts'
import type {modes} from './difficulty.ts'
import type {Game, Hero} from './game.ts'
import {stageNames, type Item} from './levels.ts'
import {operation} from './operations.ts'
import {spawn} from './physics.ts'
import {interior as createInterior} from './interiors.ts'
import {maxRank} from './wardrobe.ts'

type Mode=keyof typeof modes
type Snapshot=Progress & {
  mode:Mode, operation:number, entry:Progress, checkpoint:number, hero:Hero, partner?:Hero,
  interior:number, armor:number, lives:number, collected:number[], killed:number[], dispatched:number,
  waiting?:number[] // Dispatched waves whose enemy was still alive.
}
const heroes:Hero[]=['Brasa','Tiza','Muro','Maix']
const key=(mode:Mode,id:number,interior:number)=>`relevo.checkpoint.${mode}.${id}`+(interior?`.interior.${interior}`:'')
const count=(n:number,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n) && n>=0 && n<=max
const same=(a:Progress,b:Progress)=>a.stage===b.stage && a.score===b.score && a.saved===b.saved && a.signal===b.signal
const pickup=(i:Item)=>i.kind==='life' || i.kind==='speed' || i.kind==='shield'
// Firefox reports the second name.
const outOfSpace=(error:unknown)=>
  ['QuotaExceededError','NS_ERROR_DOM_QUOTA_REACHED'].includes((error as {name?:string}|undefined)?.name ?? '')
const indices=(list:number[],length:number)=>Array.isArray(list) && list.length<=length &&
  list.every((n,i)=>count(n,length-1) && (!i || n>list[i-1]))

function world(id:number,interior:number,entry:Progress,hero:Hero,partner:Hero|undefined,mode:Mode) {
  if(!count(id,stageNames.length*2) || !count(interior,stageNames.length*2) || (id && interior)) return
  if(interior) return createInterior(interior,hero,partner,mode)
  if(id) return operation(id,hero,partner,mode)
  // Never pass a stored object to mission: it assigns the entry onto the world.
  const {stage,score,saved,signal}=entry
  return mission({stage,score,saved,signal},hero,partner,mode)
}

function valid(s:Snapshot,mode:Mode,id:number,interior:number,base?:Game) {
  if(!s || s.mode!==mode || s.operation!==id || s.interior!==interior || !count(s.armor,maxRank) ||
    !heroes.includes(s.hero) || (s.partner!==undefined && !heroes.includes(s.partner)) || !s.entry) return false
  const {stage,score,saved,signal}=s.entry
  if(!count(stage,stageNames.length) || !stage || !count(score) || !count(saved,2*(stage-1)) || typeof signal!=='boolean') return false
  base ??= world(id,interior,s.entry,s.hero,s.partner,mode)
  if(!base || s.stage!==base.stage || !count(s.score) || s.score<base.score || s.signal!==base.signal ||
    !indices(s.collected,base.items.length) || !indices(s.killed,base.enemies.length) ||
    !count(s.dispatched,base.reinforcements.length) ||
    (s.waiting!==undefined && !indices(s.waiting,s.dispatched))) return false
  let rescues=base.saved, lives=base.lives, reached=false
  for(const index of s.collected) {
    const item=base.items[index]
    if(item.kind==='checkpoint') reached ||= item.x===s.checkpoint
    else if(item.kind==='rescue') rescues++
    else if(item.kind==='life') lives++
    else if(!pickup(item)) return false
  }
  return reached && rescues===s.saved && count(s.lives,lives) && s.lives>0
}

export function createCheckpoints(storage:Pick<Storage,'getItem'|'setItem'|'removeItem'>|undefined) {
  // Last known copies: used when the disk refused the write or stops being readable.
  // Null masks a stale record if removeItem was denied.
  const session=new Map<string,{snapshot:Snapshot,persistent:boolean}|null>()
  function read(mode:Mode,id:number,interior:number) {
    const slot=key(mode,id,interior)
    const copy=session.get(slot)
    if(copy===null) return
    if(copy && !copy.persistent) return copy
    let raw:string|null
    try { raw=storage?.getItem(slot) ?? null } catch {
      return copy && {snapshot:copy.snapshot,persistent:false}
    }
    try {
      const s:Snapshot=JSON.parse(raw ?? 'null')
      if(valid(s,mode,id,interior)) return {snapshot:s,persistent:true}
    } catch { /* Malformed JSON. */ }
  }
  function save(g:Game,mode:Mode,entry:Progress,interior=0):boolean {
    const {stage,operation:id,checkpoint,hero,score,saved,signal,lives}=g
    if(g.secret || g.ending || !g.items.some(i=>i.kind==='checkpoint' && i.active && i.x===checkpoint)) return false
    const prior=read(mode,id,interior)?.snapshot
    if(prior && (prior.stage>stage || (prior.stage===stage && (id || interior || same(prior.entry,entry)) && prior.checkpoint>checkpoint))) return false
    const partner=g.partner?.hero
    const base=world(id,interior,entry,hero,partner,mode)
    if(!base || base.stage!==stage) return false
    // Patrols move but retain their home. Ambushes are appended at runtime and
    // consume the front of the queue; reissue only those still alive.
    const killed=base.enemies.flatMap((e,i)=>g.enemies.some(live=>live.wave===undefined && live.home===e.home &&
      live.kind===e.kind && live.special===e.special) ? [] : [i])
    const collected=g.items.flatMap((item,i)=>
      (pickup(item) ? !item.active : (item.kind==='rescue' || item.kind==='checkpoint') && item.active) ? [i] : [])
    const total=base.reinforcements.length
    const requeued=g.reinforcements.filter(r=>r.enemy.wave!==undefined).map(r=>r.enemy)
    const waiting=[...requeued,...g.enemies.filter(e=>e.hp>0)]
      .flatMap(e=>e.wave===undefined ? [] : [total-e.wave]).sort((a,b)=>a-b)
    const s:Snapshot={stage,operation:id,interior,mode,checkpoint,hero,partner,score,saved,signal,lives,
      armor:g.gear.armor,entry:{...entry},collected,killed,waiting,
      dispatched:total-(g.reinforcements.length-requeued.length)}
    if(!valid(s,mode,id,interior,base)) return false
    const slot=key(mode,id,interior)
    let persistent=false
    if(storage) try {
      storage.setItem(slot,JSON.stringify(s))
      persistent=true
    } catch { /* Session only. */ }
    session.set(slot,{snapshot:s,persistent})
    return true
  }
  function restore(g:Game,mode:Mode,entry:Progress,interior=0):boolean {
    const s=read(mode,g.operation,interior)?.snapshot
    if(!s || g.stage!==s.stage || g.secret || (!g.operation && !interior && !same(s.entry,entry))) return false
    // The caller has built a fresh scene with the current team and gear.
    for(const i of s.collected) g.items[i].active=!pickup(g.items[i])
    g.enemies=g.enemies.filter((_,i)=>!s.killed.includes(i))
    const total=g.reinforcements.length
    const survivors=(s.waiting??[]).map(i=>g.reinforcements[i])
    survivors.forEach((r,k)=>{ r.enemy.wave=total-s.waiting![k] })
    g.reinforcements=[...survivors,...g.reinforcements.slice(s.dispatched)]
    g.score=s.score; g.saved=s.saved; g.signal=s.signal; g.lives=s.lives; g.checkpoint=s.checkpoint
    g.gear.armor=Math.min(g.gear.armor,s.armor)
    g.player={...spawn(s.checkpoint),invuln:90}
    if(g.partner) {
      const x=s.checkpoint-20
      const clear=g.solids.some(p=>p.kind==='solid' && p.y===180 && x-6>=p.x && x+6<=p.x+p.w) &&
        !g.solids.some(p=>p.kind==='solid' && p.y<180 && p.y+p.h>158 && x+6>p.x && x-6<p.x+p.w)
      g.partner.player={...spawn(clear?x:s.checkpoint),invuln:90}
    }
    return true
  }
  function clear(mode:Mode,id:number,interior=0) {
    const slot=key(mode,id,interior)
    session.set(slot,null)
    try { storage?.removeItem(slot); session.delete(slot) } catch { /* Session only. */ }
  }
  function isPersistent(mode:Mode,id:number,interior=0):boolean {
    return read(mode,id,interior)?.persistent ?? false
  }
  function latest(mode:Mode,id:number,interior=0) {
    const s=read(mode,id,interior)?.snapshot
    if(!s) return undefined
    const {stage,checkpoint,hero,partner}=s
    return partner ? {stage,checkpoint,hero,partner} : {stage,checkpoint,hero}
  }
  // Store the next sector, then drop the finished one's post. Returns whether it reached the disk.
  function advance(mode:Mode,entry:Progress):boolean {
    if(!storage) return false
    try { saveCampaign(storage,mode,entry) } catch(error) {
      if(!outOfSpace(error)) return false
      // The post may be what fills the quota: trade it for the sector, or put it back.
      // Another tab could take the freed space, so this tab keeps a copy as well.
      const slot=key(mode,0,0), held=read(mode,0,0)?.snapshot
      let post:string|null=null
      try {
        post=storage.getItem(slot)
        if(post===null) return false
        storage.removeItem(slot)
        saveCampaign(storage,mode,entry)
      } catch {
        try { if(post!==null) storage.setItem(slot,post) } catch {
          if(held) session.set(slot,{snapshot:held,persistent:false})
        }
        return false
      }
    }
    clear(mode,0)
    return true
  }
  // Progress at the post that continues this exact campaign entry, if there is one.
  function resumable(mode:Mode,entry:Progress):Progress|undefined {
    const s=read(mode,0,0)?.snapshot
    return s && same(s.entry,entry) ? {stage:s.stage,score:s.score,saved:s.saved,signal:s.signal} : undefined
  }
  const canResume=(mode:Mode,entry:Progress)=>!!resumable(mode,entry)
  return {save,restore,clear,advance,latest,resumable,canResume,isPersistent}
}
