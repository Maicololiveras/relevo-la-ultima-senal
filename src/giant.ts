import { create, type Actor, type Game, type Hero } from './game.ts'
import { modes, setDifficulty } from './difficulty.ts'
import { enemy, platform, type Enemy } from './levels.ts'
import { height } from './physics.ts'
import { hurt } from './weapons.ts'

type Mode=keyof typeof modes
type Giant=Enemy & {maxHp?:number,phase?:number}
export const giantName='El Sol Hueco'

export function giantMission(hero:Hero,partner:Hero|undefined,mode:Mode):Game {
  const g=create(hero,partner)
  const core:Giant=enemy('cyborg',276)
  core.hp=288
  g.stage=10
  g.scene=giantName
  g.width=384
  g.solids=[platform(0,180,g.width)]
  g.items=[]
  g.reinforcements=[]
  g.enemies=[core]
  setDifficulty(g,mode)
  core.maxHp=core.hp
  core.phase=1
  return g
}

// Lock the impact columns when the warning starts. Leave room between them to sidestep.
function columns(e:Giant) {
  return e.phase===3?[e.ax-52,e.ax,e.ax+52]:e.phase===2?[e.ax]:[]
}

export function giantTick(g:Game,e:Giant,actors:Actor[]) {
  for(const a of actors) {
    const p=a.player
    if(Math.abs(p.x-e.x)<14 && p.y>e.y-24 && p.y-height(a)<e.y) hurt(g,a)
  }
  const fraction=e.hp/e.maxHp!
  const phase=fraction<=1/3?3:fraction<=2/3?2:1
  if(e.phase!==phase) {
    e.phase=phase
    e.charge=e.cooldown=0
    g.events.push('mutation')
  }
  if(e.cooldown) { e.cooldown--; return }
  if(!e.charge) {
    e.ay=e.ay===6?18:6
    e.ax=actors[e.ay===6?0:actors.length-1].player.x
    e.charge=52-phase*6
  }
  g.hint=e.ay===6?'¡Saltá la onda!':'¡Agachate!'
  if(--e.charge) return
  for(const side of [-1,1]) {
    g.shots.push({x:e.x,y:e.y-e.ay,vx:side*(3+phase),vy:0,hostile:true,weapon:2,life:100})
  }
  for(const x of columns(e)) {
    g.shots.push({x,y:0,vx:0,vy:5,hostile:true,weapon:0,life:40})
  }
  e.cooldown=54-phase*8
}

// Half of the suspended sun mask, from its centre seam to the last wing tip.
const mask=[
  '.......#..........#',
  '#.....#*#........#*#',
  '*#...#*+#.......#*+#',
  '*####*++#......#*++#',
  '+***++=-#.....#*++-#',
  '+++++=-#.....#*++-#',
  '=====--######*++=-#',
  '--+++++++***+++=-#',
  '##--======+++==-#...#',
  '!!##----=====--#..##*#',
  '**!!###########.##*++#',
  '!!!!!!##---#####*++=-#',
  '####!!!##+--##*++==-#',
  '+++#####+*+-#*+==-##',
  '==+++++++*+-#==-##..##',
  '--======++--###..###*#',
  '!##----===-#..###*++-#',
  '*!!####---####*++==-#',
  '+**!!#######++==--##',
  '===++**++=--#####',
  '#---==++=--#...#*#',
  '!###---=--#...#*+#',
  '*!!###---#...#*+=#',
  '++*!!####...#*+=-#',
  '==++**+#...#*+=-#',
  '--==++-#..#*+-##',
  '##---##..#*-##',
  '!!###....###',
]

export function drawGiant(c:CanvasRenderingContext2D,g:Game,e:Giant) {
  const phase=e.phase!, tick=g.tick
  const light=['','#58fff3','#ffb12f','#ff427b'][phase]
  const ink='#100a25', hot='#fffbdc'
  const palette:Record<string,string>={'#':ink,'-':'#2e1c58','=':'#5c3898','+':'#ab70df','*':'#ffe4a0','!':light}
  function rect(color:string,x:number,y:number,w:number,h:number) {
    c.fillStyle=color
    c.fillRect(Math.round(x),Math.round(y),w,h)
  }
  c.save()
  // The orbital chamber spans exactly one viewport. Keep the floor and hero silhouettes clear.
  rect('#100a25dd',0,0,g.width,180)
  for(let i=0;i<64;i++) {
    rect(i%5?'#604487':light,(i*137)%384,179-(i*37+(tick>>2))%180,2,2+i%4)
  }
  for(let i=0;i<32;i++) {
    const a=i*Math.PI/16+tick/120
    const x=e.x+92*Math.cos(a), y=85+76*Math.sin(a)
    rect('#8c316b',x-4,y-4,9,9)
    rect(i%4?light:hot,x-2,y-2,5,5)
  }
  for(let x=0;x<g.width;x+=16) rect(light,x,180,12,2)
  const top=26+Math.round(Math.sin(tick/18)*3)
  rect(ink,e.x-16,top+96,32,58)
  rect(light,e.x-3,top+96,6,44)
  for(const [row,line] of mask.entries()) {
    for(let col=0;col<line.length;col++) {
      const color=palette[line[col]]
      if(!color) continue
      for(const side of [-1,1]) rect(color,e.x+side*(col*4+2)-2,top+row*4,4,4)
    }
  }
  if(e.charge) {
    const flash=e.charge<=12 && tick%6<3?hot:'#ff4a64'
    for(let x=0;x<g.width;x+=10) rect(flash,x,e.y-e.ay-1,6,2)
    for(const x of columns(e)) {
      for(let y=0;y<180;y+=8) rect(flash,x-1,y,3,4)
      rect(flash,x-7,176,15,4)
    }
  }
  // Match the weapon collision box exactly: ±9 around x, bottom 24 pixels.
  rect(ink,e.x-13,e.y-28,27,28)
  rect('#ff365a',e.x-9,e.y-24,19,24)
  rect(hot,e.x-6,e.y-21,13,18)
  rect(light,e.x-3,e.y-18,7,12)
  rect(ink,12,36,144,31)
  c.font='bold 10px monospace'
  c.textAlign='left'
  c.fillStyle=hot
  c.fillText(`${giantName} · FASE ${phase}`,17,48)
  rect('#482456',17,54,134,6)
  rect(light,17,54,Math.ceil(134*e.hp/e.maxHp!),6)
  for(const x of [61,106]) rect(ink,x,54,2,6)
  c.restore()
}
