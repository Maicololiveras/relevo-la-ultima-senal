import {create, type Game, type Hero} from './game.ts'
import {crate, enemy, item, platform, reinforcements} from './levels.ts'
import {modes, setDifficulty} from './difficulty.ts'

import {addHorde,swarm} from './hordes.ts'

// First and second encounter, then catwalk heights. Each row pairs rescue and assault routes.
const routes=[
  [480,1120,136,124], [650,1480,128,144],
  [560,1280,124,140], [760,1420,144,120],
  [700,1240,132,132], [540,1500,120,136],
  [520,1380,144,128], [820,1560,136,124],
  [640,1200,128,144], [600,1620,124,124],
  [460,1320,140,136], [720,1360,144,132],
  [740,1420,124,136], [560,1580,128,144],
  [580,1400,108,96],  [840,1700,100,112],
  [680,1340,136,124], [620,1540,136,136],
  [600,1460,124,128], [780,1740,120,144]
]

export function operation(id:number,hero:Hero,partner:Hero|undefined,mode:keyof typeof modes):Game {
  const g=create(hero,partner)
  const sector=Math.ceil(id/2), rescue=id%2===1
  const [first,second,low,high]=routes[id-1]
  g.operation=id
  g.stage=sector
  g.scene=`Operación ${id}`
  g.width=second+400
  g.solids=[platform(0,180,g.width)]
  g.items=[item('exit',g.width-48)]
  g.enemies=[enemy('zombie',196),{...enemy('soldier',first-160),special:sector,hp:3}]
  g.reinforcements=rescue?[]:reinforcements(first+110,second-240)
  for(const [index,x] of [first,second].entries()) {
    const y=index===0?low:high
    g.items.push(item('checkpoint',x-220))
    g.solids.push(platform(x-72,y,144,'oneway'))
    if(rescue) {
      g.items.push(item('rescue',x,y-10))
      g.enemies.push(enemy(index===0?'alien':'soldier',x+140))
    } else {
      g.items.push(item(index===0?'shield':'life',x,y-10))
      g.enemies.push({...enemy('soldier',x),special:15+(sector+index)%3,hp:9})
    }
    g.solids.push(crate(x+206))
    g.enemies.push({...enemy('soldier',x+284),special:11+(sector+index)%4,hp:2})
  }
  addHorde(g,260,g.width-100,180)
  if(mode!=='Historia') {
    const [rear,sky]=reinforcements(first-100,second-400)
    g.reinforcements.push(rear)
    if(mode==='Pesadilla') g.reinforcements.push(sky)
    g.reinforcements.sort((a,b)=>a.at-b.at)
  }
  swarm(g,300,g.width-120,{Historia:640,Arcade:210,Pesadilla:88},mode)
  setDifficulty(g,mode)
  return g
}

export {objectiveMet} from './game.ts'
