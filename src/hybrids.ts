import type { Game, Actor } from './game.ts'
import type { Enemy } from './levels.ts'

type Canvas = CanvasRenderingContext2D
const ink='#18152d', bone='#fff1c5', steel='#829db5', rust='#f46b39', acid='#c2fa56', plasma='#ff58ad'
const palette:Record<string,string> = {
  '#':ink, b:bone, t:'#bc876f', s:steel, m:'#3a4966', w:'#ddfcff',
  r:rust, y:'#ffcb54', g:'#629765', a:acid, p:plasma, v:'#83387e', d:'#532452'
}

function stamp(c:Canvas,x:number,y:number,rows:string[],light:string) {
  for(let j=0;j<rows.length;j++) {
    const row=rows[j]
    for(let i=0;i<row.length;) {
      const key=row[i], start=i++
      while(row[i]===key) i++
      if(key==='.') continue
      c.fillStyle=key==='*'?light:palette[key]
      c.fillRect(x+start,y+j,i-start,1)
    }
  }
}

const skull = [
  '...........######',
  '.......####bbbbbb#',
  '......#tttbbbbbbbb#',
  '..#...#btbbbt#####b#',
  '.#b####btbbt##***###',
  '..#tbbt#ttbt#**##b#',
  '...##tb###tbbbbb#tb#',
  '.##bb##r####t#b#b##',
  '#tt##bb#rrr##.###',
  '.##b#ttbb##r##ttbb#',
  '..#tb##ttbb#r#####',
  '...##bb##tt##r#',
  '...#t##bb###.##',
  '..#bb#.##tb#',
  '..#t#######',
  '...#tbbt#',
  '....####'
]
const furnace = [
  '...###.......##',
  '..#ws#....###aa###',
  '..#mm#...#gaggggga#',
  '.######.#ggg#aggggg#',
  '#swwss###ggg####g###',
  '#sm#mms##ag#**##g#*#',
  '#sm#**m#gggg##dtgg#',
  '#sm#**m#mmggg#b#b##',
  '#sm#**m#ssm#gdrrd#',
  '#sm#**#wwssm##ttb#',
  '#sm#mm#smmss#g###',
  '##mss#sm##ms#ggg#',
  '.####mms**ms#aggg#',
  '..#gg#sm##ms#gg#g#',
  '..#ag##ssss#mg#.##',
  '..#gggm####ms#',
  '...#mmssmsms#',
  '....########'
]
const shell = [
  '....##..##..##',
  '...#ws##ys##ys###',
  '..#ssm#yrm#yrm#ws##',
  '.#sm#m#rm#rm#ssmms#',
  '#mm#*#mm#mm#m#****#',
  '#sm###ss#ss#m######',
  '.##mm#mm#mm#sm#bb#',
  '...###########.#t#',
  '................#'
]
const host = [
  '......##....##',
  '.....#b#..##b#',
  '..####t###bb#####',
  '.#vv#bb#v#t#ppvvv##',
  '#vp#tb#pp#b#vppppvv#',
  '#p#tb#vp#tb#d######v#',
  '#v#b#vd#bb#d#**w**#d#',
  '.#tb#d#tb#vd#****#d#',
  '.#tb#d#b#ppvd####v#',
  '..#t#v#b#vvv#bbbt#',
  '...##d#t#dd#bt#tb#',
  '.....##t###bt#.#b#',
  '.......#..###...#'
]

function sprite(kind:number,c:Canvas,e:Enemy,time:number) {
  c.save()
  c.scale(e.ax<0?-1:1,1)
  const frame=Math.floor(time/(e.attack?3:6)), step=frame%2, warn=e.charge>0
  const light=warn ? (e.charge%8<4?'#fffbd7':'#ff3744') : [rust,acid,'#41ecff',plasma][kind]
  function box(color:string,x:number,y:number,w:number,h:number) {
    c.fillStyle=color
    c.fillRect(x,y,w,h)
  }
  if(kind===0) {
    const stride=warn?0:(step?1:-1)*(e.attack?5:3)
    for(const side of [-1,1]) {
      const x=-4+side*(3+stride), foot=-4+side*(3-stride)
      box(ink,Math.min(x,foot)-1,-5,Math.abs(x-foot)+4,4)
      box(bone,Math.min(x,foot),-4,Math.abs(x-foot)+2,2)
      box(ink,foot-1,-2,6,2); box(bone,foot,-2,4,1)
      box(ink,Math.min(x,-4)-1,-9,Math.abs(x+4)+4,3)
      box(bone,Math.min(x,-4),-8,Math.abs(x+4)+2,1)
      box(ink,x-1,-8,4,5); box(bone,x,-8,2,4)
    }
    c.translate(warn?-2:0,warn?3:step)
    for(let i=0;i<4;i++) box(light,-9-i*2,-19+i+step*(i%2),4,2)
    stamp(c,-10,-24,skull,light)
    box(ink,0,-13,4,6); box(bone,1,-13,2,5)
    box(ink,2,-10,9,4); box(bone,3,-9,7,2); box(bone,9,-12,2,4)
  } else if(kind===1) {
    for(const x of [-6,2]) {
      const lift=warn?0:(x<0?step:1-step)
      box(ink,x,-8,6,8-lift); box(x<0?steel:'#629765',x+1,-7,3,4)
      box(steel,x+1,-3-lift,5,2)
    }
    c.translate(0,warn?2:step)
    for(let i=0;i<3;i++) box(i?steel:light,-9+(frame+i)%3,-25-i*2,3-i,2)
    stamp(c,-11,-23,furnace,light)
    const arm=warn?-5:e.attack?3:0
    box(ink,4,-12+arm,8,10); box(steel,5,-11+arm,6,5)
    for(let i=0;i<3;i++) box(light,5+i*2,-6+arm,1,3)
  } else if(kind===2) {
    for(let i=0;i<6;i++) {
      const x=-11+i*4, lift=(i+step)%2
      box(ink,x,-6,3,6-lift); box(steel,x,-5,2,3); box(rust,x+1,-2-lift,3,1)
    }
    const curl=warn?3:e.attack?-3:step
    const tail=[[-10,-11],[-14,-14],[-15,-18],[-13,-21-curl],[-9,-23-curl],[-5,-23-curl],[-1,-22-curl]]
    for(const [x,y] of tail) {
      box(ink,x,y,6,6); box(steel,x+1,y+1,4,3); box(rust,x+2,y+2,2,2)
    }
    stamp(c,3,-22-curl,['####','#yyrr#','#r***#','.##*#','...#'],light)
    stamp(c,-10,-13+step,shell,light)
    const gap=warn?3:step
    for(const side of [-1,1]) {
      const y=-7+side*(2+gap)
      box(ink,8,y-1,8,4); box(rust,9,y,6,2); box(bone,15,y-side,2,2)
    }
  } else {
    for(let i=0;i<5;i++) {
      const x=-9+i*4, wave=(frame+i)%3
      box(ink,x,-8,3,7); box(plasma,x+1,-6,1,5)
      box(bone,x+wave-2,-2,3,2)
      box(plasma,-12-i*2,-9+(frame+i)%4,3,2)
    }
    if(warn) {
      for(let i=0;i<5;i++) box(light,-8+i*4,-17-(i+frame)%4,2,4)
    }
    stamp(c,-10,warn?-13:e.attack?-18:-16+step,host,light)
  }
  c.restore()
}

function hybrid(kind:number,name:string,range:number,walk:number,warning:number,duration:number,
                speed:(remaining:number)=>number) {
  return {
    name,
    draw(c:Canvas,e:Enemy,time:number) { sprite(kind,c,e,time) },
    tick(_g:Game,e:Enemy,_target:Actor,distance:number) {
      e.y=180
      const dir=e.ax<0?-1:1
      if(e.attack) {
        // The engine keeps the launch heading even if the player jumps past.
        e.x+=dir*speed(e.attack)
        if(!--e.attack) e.cooldown=60
      } else if(e.cooldown) {
        e.cooldown--
      } else if(e.charge) {
        if(!--e.charge) e.attack=duration
      } else if(distance<=range) {
        e.charge=warning
      } else {
        e.x+=dir*walk
      }
    }
  }
}

export const hybrids = [
  hybrid(0,'Galgo de médula',88,1.1,32,22,()=>4),
  hybrid(1,'Infectado de caldera',68,0.38,42,35,t=>t>26 || t<=12 ? 3 : 0),
  hybrid(2,'Alacrán de pistón',70,0.72,38,32,t=>t>16 ? 4 : -2),
  hybrid(3,'Parásito del osario',72,0.9,36,24,t=>1+(24-t)/6)
]
