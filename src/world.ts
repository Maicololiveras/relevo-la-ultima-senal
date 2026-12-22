import type { Progress } from './campaign.ts'
import {available} from './routes.ts'

// Chart coordinates are shared by the coast, supply lines and touch targets.
export const bases = [[80,452],[240,420],[400,466],[560,410],[720,450],
  [720,150],[560,110],[400,166],[240,120],[80,152]]
export const routes = bases.map(([x,y]) => [[x,y], [x-48,y-86], [x+48,y+86]])

export const nodes=routes.flatMap((points,i)=>points.map(([x,z],branch)=>({
  x,z,stage:i+1,id:branch ? 2*i+branch : 0
})))
export type Site=typeof nodes[number]

export function canEnter(site:Site,stage:number) {
  return site.id ? available(site.id,stage) : site.stage===stage
}

// Side trips and the finale must not overwrite a saved mission entry.
export function settle(entry:Progress,site:Site,saved:number):Progress {
  if(site.id || site.stage===10 || !canEnter(site,entry.stage)) return entry
  return {...entry,stage:entry.stage+1,saved:entry.saved+saved}
}
