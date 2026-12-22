import type { Game, Actor } from './game.ts'
import type { Enemy } from './levels.ts'

type Canvas = CanvasRenderingContext2D
const ink='#191329', ivory='#fff1c6', ochre='#bc7958', iron='#48516b', silver='#a6c0ce'
const rot='#689455', bile='#c8f95c', meat='#a13559', violet='#733db1', teal='#50f9dd'

function box(c:Canvas,color:string,x:number,y:number,w:number,h:number) {
  c.fillStyle=color
  c.fillRect(x,y,w,h)
}

function light(e:Enemy,color:string) {
  return e.charge ? (e.charge%8<4?'#fffbc5':'#ff3a36') : color
}

function ossuary(c:Canvas,e:Enemy,time:number) {
  c.save()
  c.scale(e.ax<0?-1:1,1)
  const frame=Math.floor(time/(e.attack?2:6)), fire=light(e,'#ff853a')
  // A tread of interlocking vertebrae under a ribbed siege engine.
  box(c,ink,-20,-11,40,9)
  box(c,ink,-17,-2,34,2)
  for(let i=0;i<9;i++) {
    const x=i*4-18
    box(c,iron,x,-9,3,8)
    box(c,silver,x,-9,3,2)
    box(c,ochre,x+frame%2,-3,2,2)
  }
  for(const x of [-13,-5,4,13]) {
    box(c,ink,x-3,-8,7,6)
    box(c,ochre,x-2,-7,5,4)
    box(c,ink,x-1,-6,1,2)
    box(c,ink,x+1,-6,1,2)
  }
  c.translate(0,e.charge?2:frame%2)
  for(let i=0;i<4;i++) {
    const x=-19+i*5, y=-25-i*3
    box(c,ink,x,y,5,-9-y)
    box(c,iron,x+1,y+1,3,12)
    box(c,silver,x+1,y+1,1,9)
    box(c,fire,x+1,y-2-(frame+i)%4,2,3)
  }
  box(c,ink,-18,-22,34,13)
  for(let i=0;i<3;i++) {
    box(c,ochre,-17,-21+i*4,31,3)
    box(c,ivory,-16,-21+i*4,29,1)
  }
  // The ram's lower jaw opens before launch.
  const gape=e.charge?5:frame%2
  box(c,ink,10,-17+gape,12,5)
  box(c,ochre,12,-16+gape,9,3)
  for(const x of [14,17,20]) box(c,ivory,x,-18+gape,1,4)
  box(c,ink,5,-30,13,13)
  box(c,ink,12,-24,11,7)
  box(c,ivory,7,-29,10,9)
  box(c,ivory,13,-23,9,5)
  box(c,ink,11,-26,6,4)
  box(c,fire,13,-25,3,2)
  box(c,ink,20,-21,2,2)
  box(c,ink,-9,-24,18,17)
  box(c,ochre,-7,-23,14,15)
  box(c,ivory,-6,-22,12,12)
  box(c,ink,-5,-19,10,6)
  box(c,fire,-4,-18,8,4)
  box(c,ivory,-2,-18,4,2)
  for(let x=-4;x<=4;x+=4) box(c,ink,x,-11,1,3)
  c.restore()
}

function puppeteer(c:Canvas,e:Enemy,time:number) {
  c.save()
  c.scale(e.ax<0?-1:1,1)
  const beat=Math.floor(time/(e.attack?3:7))%2, glow=light(e,bile)
  for(const side of [-1,1]) {
    c.save()
    c.scale(side,1)
    const pull=e.charge?5:(side<0?beat:1-beat)*3
    // Long crooked wrists, two strings and a dangling cadaver on each hand.
    box(c,ink,4,-29,10,7)
    box(c,rot,6,-27,7,3)
    box(c,ink,10,-36-pull,5,12+pull)
    box(c,rot,11,-34-pull,3,9+pull)
    box(c,ink,11,-37-pull,14,5)
    box(c,bile,12,-36-pull,11,2)
    for(const x of [16,20,23]) {
      box(c,rot,x,-35-pull,2,5)
      box(c,ivory,x,-30-pull,1,2)
    }
    const y=-17-pull
    box(c,glow,16,-28-pull,1,14)
    box(c,glow,23,-28-pull,1,18)
    box(c,ink,14,y,8,8)
    box(c,rot,15,y+1,6,5)
    box(c,meat,15,y+1,3,2)
    box(c,glow,19,y+3,2,2)
    box(c,ink,16,y+7,8,4)
    box(c,meat,17,y+7,5,3)
    box(c,rot,15+beat,y+10,2,5)
    box(c,rot,20,y+10,2,3+beat)
    box(c,ink,2,-10,5,10)
    box(c,rot,3,-8,3,7)
    box(c,ivory,4,-2,5,2)
    c.restore()
  }
  c.translate(0,e.charge?-2:beat)
  box(c,ink,-8,-35,16,15)
  box(c,rot,-7,-32,14,10)
  for(let i=0;i<4;i++) {
    box(c,meat,-7+i*4,-35+i%2,3,6)
    box(c,'#ff8492',-7+i*4,-35+i%2,2,2)
  }
  box(c,ink,-5,-28,11,4)
  box(c,glow,-4,-27,3,2)
  box(c,glow,2,-27,4,2)
  box(c,ink,-10,-23,20,16)
  box(c,rot,-9,-22,18,13)
  box(c,meat,-6,-22,12,13)
  box(c,ink,-5,-21,10,10)
  for(const x of [-6,-3,1,4]) {
    box(c,ivory,x,-22,2,4)
    box(c,ivory,x,-13,2,3)
  }
  box(c,glow,-3,-17,6,4)
  box(c,ivory,-2,-17,2,2)
  c.restore()
}

function priest(c:Canvas,e:Enemy,time:number) {
  c.save()
  c.scale(e.ax<0?-1:1,1)
  const frame=Math.floor(time/(e.attack||e.charge?2:5)), glow=light(e,teal)
  // Broken halo with alternating hooked teeth.
  for(let i=0;i<16;i++) {
    const a=(i+frame/2)*Math.PI/8
    const x=Math.round(14*Math.cos(a)), y=Math.round(14*Math.sin(a))-25
    box(c,ink,x-3,y-3,7,7)
    box(c,iron,x-2,y-2,5,5)
    box(c,glow,x-1,y-1,3,3)
    box(c,silver,Math.round(18*Math.cos(a))-2,Math.round(18*Math.sin(a))-27,4,4)
  }
  for(const side of [-1,1]) {
    c.save()
    c.scale(side,1)
    const lift=e.charge?6:frame%3
    box(c,ink,6,-19,8,6)
    box(c,violet,7,-18,6,4)
    box(c,ink,11,-16,5,11)
    box(c,glow,12,-15,2,9)
    for(let i=0;i<4;i++) {
      box(c,ink,14+i*2,-9-i*2-lift,5,6)
      box(c,silver,15+i*2,-8-i*2-lift,3,4)
      box(c,glow,15+i*2,-8-i*2-lift,1,2)
    }
    box(c,ivory,22,-20-lift,2,7)
    c.restore()
  }
  for(let i=0;i<5;i++) {
    const x=i*4-9, curl=(frame+i)%3
    box(c,ink,x,-11,4,11-curl)
    box(c,violet,x+1,-10,2,9-curl)
    box(c,glow,x+curl,-3-curl,2,2)
  }
  c.translate(0,frame%2)
  for(let i=0;i<5;i++) {
    box(c,ink,-2-i*2,-37+i*4,4+i*4,6)
    box(c,violet,-1-i*2,-36+i*4,2+i*4,5)
    box(c,ivory,-1,-36+i*4,2,5)
  }
  box(c,ink,-9,-23,18,15)
  box(c,violet,-8,-22,16,13)
  box(c,ink,-7,-20,14,9)
  box(c,glow,-6,-18,12,5)
  box(c,glow,-3,-19,6,7)
  box(c,ink,-1,-19,3,7)
  box(c,ivory,1,-18,2,2)
  c.restore()
}

function elite(name:string,draw:typeof ossuary,range:number,warning:number,duration:number,
               speed:(remaining:number)=>number) {
  return {
    name,draw,
    tick(_g:Game,e:Enemy,_target:Actor,distance:number) {
      e.y=180
      const dir=e.ax<0?-1:1
      if(e.attack) {
        // The engine locks the heading for the whole strike, including recoil.
        e.x+=dir*speed(e.attack)
        if(!--e.attack) e.cooldown=60
      } else if(e.cooldown) {
        e.cooldown--
      } else if(e.charge) {
        if(!--e.charge) e.attack=duration
      } else if(distance<=range) {
        e.charge=warning
      } else {
        e.x+=dir*0.5
      }
    }
  }
}

export const elites = [
  elite('Tanque del osario',ossuary,108,54,33,t=>t>21?2:4),
  elite('Titiritero de cadáveres',puppeteer,72,48,33,t=>t>21?-1:4),
  elite('Sacerdote de la sierra',priest,96,60,36,t=>t>12?4:-2)
]
