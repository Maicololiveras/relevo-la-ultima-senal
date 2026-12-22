import type { Actor, Game } from './game.ts'
import { enemy, type Enemy } from './levels.ts'
import { giantName, giantTick, drawGiant } from './giant.ts'
import { drawColossus } from './colossus.ts'
import { height } from './physics.ts'
import { hurt } from './weapons.ts'

type Boss = Enemy & { maxHp?:number, phase?:number, volleys?:number }
type Round = [tick:number, speed:number, height:number, rise?:number|'aim']
// Sprites are mirrored from the centre out. # outline, + armour, * light, ! core.
const roster: {name:string, shell:string, light:string, sprite:string[], warning:number,
  rush:number, rounds:Round[]}[] = [
  {name:'Revisor Cero',shell:'#5272a8',light:'#a4ff69',warning:42,rush:0.6,
    sprite:['####','#***#','+++++#','######','#!*!#','++++#','###+###','!#+*++#','+#++#+#','#####!#','.#++#','.###','.#+#','.####'],
    rounds:[[0,2.5,12,'aim']]},
  {name:'Demolemuros',shell:'#ac5c43',light:'#ffc35b',warning:40,rush:2.6,
    sprite:['..##','###+#','++#+#','!!###.##','++#++#*#','###++#+#','**#+##+#','++##+++#','###+**+#','++#+++##','###.##','.#+#','.#++#','.####'],
    rounds:[[0,2.8,5],[14,2.8,5]]},
  {name:'Suero Omega',shell:'#4178a0',light:'#50ffe4',warning:36,rush:-0.8,
    sprite:['###','+++#','####','**++#','!*++#','!!*+#','**++###','####++#','++#+#*#','!!++#+#','#####!#','#+#..##','#+#','#++#'],
    rounds:[[0,3,12,'aim'],[0,3,12,1.15],[0,3,12,0.55]]},
  {name:'Flor de Furia',shell:'#46905a',light:'#ff9ac1',warning:38,rush:2,
    sprite:['..#..#','.#*##*#','##***#','**!**##','!!#***#','###**#','++###..#','#+#..#+#','++##++#','+#++##','++##','+#++#','#+##+#','#++.#+#'],
    rounds:[[0,2.9,19],[12,3,6],[24,3,19]]},
  {name:'Ariete Diesel',shell:'#95643a',light:'#ffe460',warning:42,rush:3.2,
    sprite:['....##','....#+#','#####+#','***##+#','++#++##','#######','!!#+++#','+++#**#','#######','+#+#+++#','#######','++#+++#','*#*#*#','######'],
    rounds:[[0,4.2,7],[7,4.2,7],[14,4.2,7]]},
  {name:'Abisal',shell:'#4e54ab',light:'#64edff',warning:34,rush:-1.5,
    sprite:['###','**+#','*+++#','++++#.#','!!!#+*#','###+##','+*++#','#######','#+#+++#','#+#.#*#','#+###+#','.#++#+#','.#*#.+#','##..##'],
    rounds:[[0,2.2,5],[0,2.2,21],[18,3.5,12,'aim']]},
  {name:'Forja Siete',shell:'#846482',light:'#ff9043',warning:32,rush:1.4,
    sprite:['...###','##.#*#','++##+#','!!##+##','+++#+*#','###+###','**#+#++#','!!#+#**#','**#+#++#','#####++#','#+#..##','#+##','.#+#','.####'],
    rounds:[[0,3.5,5],[6,3.5,10],[12,3.5,15],[18,3.5,20],[24,3.5,25]]},
  {name:'Eclipse',shell:'#7254c0',light:'#ffc2ff',warning:40,rush:-2,
    sprite:['####','...##','####..#','**++##*#','!**+#*#','!!*+##','**++#','#######','#+#++*#','++###+#','###..#','#+#','#+#','####'],
    rounds:[[0,5.5,12,'aim'],[16,5.5,12,'aim'],[16,3,6]]},
  {name:'Madre Enjambre',shell:'#987134',light:'#dfff59',warning:32,rush:2.9,
    sprite:['.#..#','#+##+#','+*++#.#','!!+#.*#','####**#','**#**#','++###','**#+###','++##++#','**#+#.#','####+#','#+#.#+#','.#..#.#','.#..#'],
    rounds:[[0,3.5,9],[0,3.5,9,0.65],[0,3.5,9,1.3],[20,4,18],[20,4,18,1]]},
  {name:'Voz del Vacío',shell:'#9c396d',light:'#fff4c2',warning:36,rush:1.8,
    sprite:['#..#..#','*#.#.#*#','*##*##+','++**++#','######','!!*++#','#######','**++#*#','!!*##+#','**++###','###+#*#','+#+#..#','*#++#','#.###'],
    rounds:[[0,3,6],[18,3,6]]}
]
export const bossNames=roster.map(b=>b.name)
const duration=30
const transformed:Round[][]=[
  [[0,3,12,'aim'],[16,3,6]],
  [[0,3,5],[10,3,5],[20,3,5]],
  [[0,3,12,1.3],[0,3,12,0.6],[14,3.4,12,'aim']],
  [[0,3,6],[10,3,18],[20,3,6]],
  [[0,4.2,7],[6,4.2,7],[12,4.2,7],[18,4.2,7]],
  [[0,3,12,'aim'],[16,2.6,5],[16,2.6,34]],
  [[0,3.7,29],[5,3.7,23],[10,3.7,17],[15,3.7,11],[20,3.7,5]],
  [[0,4,6],[8,5,12,'aim'],[22,5,12,'aim']],
  [[0,3.6,8],[0,3.6,8,0.8],[14,3.6,8],[14,3.6,8,0.8],[22,4,12,'aim']],
  [[0,3.5,6],[0,3.5,12,1.2],[18,4,12,'aim']]
]
// Two low pulses and a rising fan: jump over the pulses or duck under the fan.
const giant:Round[]=[[0,4,6],[0,4,25,1.5],[0,4,25,2.3],[12,4,6],[12,4,25,1.5],[24,4.5,12,'aim']]

function phaseFor(stage:number,e:Boss) {
  const hp=e.hp/(e.maxHp??e.hp)
  if(stage===10) return hp<=1/3?3:hp<=2/3?2:1
  return hp<=0.5?2:1
}

function summon(g:Game,e:Boss,actors:Actor[]) {
  let special=15
  for(let offset=80;offset<=320;offset+=40) for(const side of [-1,1]) {
    const x=e.x+side*offset
    if(x<16 || x>g.width-16 || actors.some(a=>Math.abs(a.player.x-x)<56)) continue
    if(g.solids.some(s=>s.y<180 && s.y+s.h>156 && x>=s.x-14 && x<=s.x+s.w+14)) continue
    const add=enemy('soldier',x)
    add.special=special++; add.hp=e.maxHp===135?8:5
    g.enemies.push(add)
    if(special>16) return
  }
}

export function bossTick(g:Game,e:Boss,actors:Actor[]):void {
  if(g.scene===giantName) return giantTick(g,e,actors)
  const boss=roster[g.stage-1]
  e.maxHp??=e.hp
  e.phase??=1
  // Advance at most once per tick, even if a burst crosses both thresholds.
  if(e.phase<phaseFor(g.stage,e)) {
    e.phase++
    g.events.push('mutation')
    if(e.phase===3 && g.bossActive) summon(g,e,actors)
    // Never splice a new attack into an old volley or its last warning frames.
    e.charge=0
    if(e.attack) { e.attack=0; e.cooldown=48 }
  }
  let distance=Infinity, dx=0, dy=0
  for(const a of actors) {
    const p=a.player, x=p.x-e.x, y=p.y-height(a)/2-(e.y-12)
    const d=Math.hypot(x,y)
    if(d<distance) { distance=d; dx=x; dy=y }
    if(Math.abs(x)<14 && p.y>e.y-24 && p.y-height(a)<e.y) hurt(g,a)
  }
  if(distance>224 && !e.attack && !e.cooldown) {
    e.charge=0
    return
  }
  if(e.cooldown) {
    e.x+=(e.home-e.x)/e.cooldown
    e.cooldown--
    return
  }
  if(!e.attack) {
    // Stop tracking for the last twelve frames so players can dodge the locked shot.
    if(!e.charge || e.charge>12) {
      e.ax=Math.sign(dx) || 1
      e.ay=dy/Math.max(1,distance)
    }
    if(!e.charge) { e.charge=boss.warning; return }
    if(--e.charge) return
    e.attack=duration
    e.volleys=(e.volleys??0)+1
  } else if(!--e.attack) {
    e.cooldown=48
    return
  }
  e.x+=e.ax*boss.rush
  const surprise=g.mode==='Pesadilla' && e.volleys!%2===0
  const rounds=e.phase===3?giant:e.phase===2 || surprise?transformed[g.stage-1]:boss.rounds
  for(const [tick,speed,h,rise=0] of rounds) {
    if(tick!==duration-e.attack) continue
    const vy=rise==='aim'?speed*e.ay:-rise
    const vx=e.ax*Math.sqrt(Math.max(0,speed*speed-vy*vy))
    g.shots.push({x:e.x,y:e.y-h,vx,vy,weapon:0,hostile:true,life:120})
  }
}

export function drawBoss(c:CanvasRenderingContext2D,g:Game & {previewSmall?:boolean},e:Boss):void {
  if(g.scene===giantName) return drawGiant(c,g,e)
  const boss=roster[(g.stage||1)-1]
  if(g.stage && !g.previewSmall) {
    drawColossus(c,g,e)
    const phase=phaseFor(g.stage,e)
    const top=g.stage===10?[0,96,124,156][phase]:128
    c.save()
    c.translate(Math.round(e.x),Math.round(e.y)-top)
    c.fillStyle='#100d22'
    c.fillRect(-58,0,116,18)
    c.fillStyle=boss.light
    c.textAlign='center'
    c.font='bold 8px monospace'
    c.fillText(`${boss.name} · FASE ${phase}`,0,9)
    c.fillStyle='#ff4964'
    c.fillRect(-56,11,Math.ceil(112*e.hp/(e.maxHp??e.hp)),3)
    if(e.charge) {
      c.fillStyle=e.charge<=12?'#fff':'#ffbd42'
      c.fillRect(-56,15,Math.ceil(112*(1-e.charge/boss.warning)),2)
    }
    c.restore()
    return
  }
  c.save()
  c.translate(Math.round(e.x),Math.round(e.y))
  const flash=e.charge && e.charge%8<4
  const colors:Record<string,string>={'#':'#100d22','+':boss.shell,'*':boss.light,'!':flash?'#fff':'#ff405b'}
  for(const [row,line] of boss.sprite.entries()) {
    for(let x=0;x<line.length;x++) {
      if(line[x]==='.') continue
      c.fillStyle=colors[line[x]]
      const y=(row-boss.sprite.length)*2
      c.fillRect(x*2-1,y,2,2)
      if(x) c.fillRect(-x*2-1,y,2,2)
    }
  }
  c.fillStyle='#100d22'
  c.fillRect(-42,-48,84,16)
  c.fillStyle=boss.light
  c.textAlign='center'
  c.font='bold 8px monospace'
  c.fillText(boss.name,0,-40)
  c.fillStyle='#ff4964'
  c.fillRect(-40,-38,Math.ceil(80*e.hp/(e.maxHp??e.hp)),3)
  if(e.charge) {
    c.fillStyle=flash?'#fff':'#ffbd42'
    c.fillRect(-40,-34,Math.ceil(80*(1-e.charge/boss.warning)),2)
    c.fillRect(e.ax*19-1,-23,3,8)
    c.fillRect(e.ax*19-1,-13,3,3)
  }
  c.restore()
}
