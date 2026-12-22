import type { Actor, Game } from './game.ts'
import { height } from './physics.ts'
import type { Enemy } from './levels.ts'

type Canvas = CanvasRenderingContext2D
// Specials 18 to 21: two flyers that attack from above and two shooters that keep their distance.
export const firstSkirmisher=18

function stamp(c:Canvas,rows:string[],colors:string[],x:number,y:number) {
  rows.forEach((row,j)=>{
    for(let i=0;i<row.length;i++) {
      if(row[i]==='.') continue
      c.fillStyle=colors[Number(row[i])]
      c.fillRect(x+i*2,y+j*2,2,2)
    }
  })
}
const face=(c:Canvas,e:Enemy)=>c.scale(e.ax<0?-1:1,1)
const reach=(e:Enemy,to:number,by:number)=>{ e.x+=Math.max(-by,Math.min(by,to-e.x)) }

const wasp={
  name:'Avispa de ácido',
  // Parks above the target and lets a drop fall straight down.
  tick(g:Game,e:Enemy,target:Actor) {
    const hover=58+7*Math.sin((g.tick+e.home)/19)
    e.y+=Math.max(-1.6,Math.min(1.6,hover-e.y))
    if(e.cooldown) e.cooldown--
    if(e.charge) {
      if(--e.charge) return
      g.shots.push({x:e.x,y:e.y-2,vx:0,vy:.7,fall:.09,weapon:0,hostile:true,life:120})
      e.cooldown=95
    } else {
      reach(e,target.player.x,e.cooldown>50?.4:1.25)
      if(!e.cooldown && Math.abs(target.player.x-e.x)<22) e.charge=28
    }
  },
  draw(c:Canvas,e:Enemy,time:number) {
    c.save(); face(c,e)
    c.fillStyle='#c5f6ff99'
    const up=Math.floor(time/3)%2
    c.fillRect(-9,up?-27:-21,8,up?10:5); c.fillRect(1,up?-25:-20,7,up?8:4)
    stamp(c,['...11111....','..1223221.11','.12112112121','.12233223341','.12112112141','..122322111.','...1111.....'],
      ['','#1a1430','#c98b18','#ffe066','#ff4a4a'],-13,-18)
    const drop=e.charge?2+Math.floor((28-e.charge)/7):2
    c.fillStyle=e.charge && e.charge%8<4?'#fff':'#a8ff3e'; c.fillRect(-4,-4,drop*2,drop*2)
    c.restore()
  }
}

const bat={
  name:'Murciélago de chatarra',
  // Marks a heading, swoops through it and climbs back.
  tick(g:Game,e:Enemy,target:Actor,distance:number) {
    const roost=66+5*Math.sin((g.tick+e.home)/23)
    if(e.attack) {
      const k=1-(e.attack-1)/44
      e.x+=(e.ax<0?-1:1)*3.1
      e.y=66+(172-66)*Math.sin(Math.PI*k)
      if(!--e.attack) e.cooldown=85
      return
    }
    e.y+=Math.max(-2,Math.min(2,roost-e.y))
    if(e.cooldown) e.cooldown--
    if(e.charge) { if(!--e.charge) e.attack=44; return }
    const dx=target.player.x-e.x
    if(!e.cooldown && Math.abs(dx)<118 && Math.abs(dx)>34 && distance<190) e.charge=30
    else if(Math.abs(dx)>70) reach(e,target.player.x,1.5)
  },
  draw(c:Canvas,e:Enemy,time:number) {
    c.save(); face(c,e)
    const flap=e.attack?2:Math.floor(time/5)%3
    c.fillStyle='#120f26'
    for(const side of [-1,1]) for(let i=0;i<4;i++) c.fillRect(side<0?-8-i*5:3+i*5,-15+[-2,0,3][flap]*(i+1)/2-1,6,9-i)
    c.fillStyle='#6b5a8e'
    for(const side of [-1,1]) for(let i=0;i<4;i++) c.fillRect(side<0?-7-i*5:4+i*5,-14+[-2,0,3][flap]*(i+1)/2-1,4,3)
    stamp(c,['1...1','12121','12221','13231','.121.','..1..'],['','#120f26','#8f7bb8',e.charge && e.charge%8<4?'#fff':'#ff4668'],-5,-20)
    if(e.charge) { c.fillStyle='#ffbd42'; c.fillRect(-1,-30,3,6); c.fillRect(-1,-23,3,2) }
    c.restore()
  }
}

const sniper={
  name:'Francotirador óseo',
  // A long sight line follows the target, freezes, and only then fires.
  tick(g:Game,e:Enemy,target:Actor,distance:number) {
    if(e.cooldown) { e.cooldown--; return }
    if(e.charge) {
      if(e.charge>14) {
        const dx=target.player.x-e.x, dy=target.player.y-height(target)/2-(e.y-14), n=Math.hypot(dx,dy)||1
        e.ax=dx/n; e.ay=dy/n
      }
      if(--e.charge) return
      g.shots.push({x:e.x,y:e.y-14,vx:8*e.ax,vy:8*e.ay,weapon:2,hostile:true,life:36})
      e.cooldown=125
    } else if(distance<=236) e.charge=58
  },
  draw(c:Canvas,e:Enemy) {
    if(e.charge) {
      c.fillStyle=e.charge<=14?'#fff':'#ff5470'
      c.globalAlpha=e.charge<=14?.9:.55
      for(let i=16;i<236;i+=e.charge<=14?3:7) c.fillRect(Math.round(e.ax*i),Math.round(-14+e.ay*i),2,1)
      c.globalAlpha=1
    }
    c.save(); face(c,e)
    stamp(c,['..1111...','.122221..','.121421..','.122221..','..1331...','.155551..','15555551.','15511551.','.1331331.','.1331.131','.11..111.'],
      ['','#171029','#f3e5c4','#cdbb95',e.charge?'#ff3150':'#7dffd0','#3f4a7a'],-9,-22)
    c.restore()
    c.save(); c.translate(0,-13); c.rotate(Math.atan2(e.ay,e.ax)); if(e.ax<0) c.scale(1,-1)
    c.fillStyle='#171029'; c.fillRect(-4,-2,26,5); c.fillStyle='#8fa3c9'; c.fillRect(-2,-1,22,2); c.fillStyle='#59ffdc'; c.fillRect(4,-4,6,2)
    c.restore()
  }
}

const lob=.12, flight=62
const mortar={
  name:'Mortero andante',
  // The shell is aimed at where the target stands now: keep moving.
  tick(g:Game,e:Enemy,target:Actor,distance:number) {
    e.y=180
    const dx=target.player.x-e.x, dir=dx<0?-1:1
    if(e.cooldown) { e.cooldown--; if(distance<84) e.x-=dir*.55; return }
    if(e.charge) {
      if(--e.charge) return
      const dy=target.player.y-9-(e.y-22)
      g.shots.push({x:e.x,y:e.y-22,vx:dx/flight,vy:dy/flight-lob*(flight+1)/2,fall:lob,weapon:0,hostile:true,life:120})
      e.cooldown=115
    } else if(distance<=224 && distance>=56) e.charge=44
    else e.x+=dir*(distance<56?-.7:.4)
  },
  draw(c:Canvas,e:Enemy,time:number) {
    c.save(); face(c,e)
    const step=!e.charge && Math.floor(time/9)%2
    c.fillStyle='#120f26'; for(const x of [-12,-5,3,10]) c.fillRect(x,-7+(step && x%2?1:0),4,7)
    stamp(c,['..1111111..','.122222221.','12333332221','12322222241','.111111111.'],['','#120f26','#8a4b3c','#d98452',e.charge && e.charge%8<4?'#fff':'#ffcf4a'],-12,-15)
    c.translate(-1,-13); c.rotate(-.95)
    c.fillStyle='#120f26'; c.fillRect(-2,-5,18,10); c.fillStyle='#667aa8'; c.fillRect(0,-3,14,6); c.fillStyle='#a9bbe0'; c.fillRect(0,-3,14,2)
    if(e.charge) { c.fillStyle='#ff8a3c'; c.fillRect(15,-3,2+Math.floor((44-e.charge)/9),6) }
    c.restore()
  }
}
export const skirmishers=[wasp,bat,sniper,mortar]
