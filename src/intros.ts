import { mission, progress } from './campaign.ts'
import type { Game, Hero } from './game.ts'
import { drawColossus } from './colossus.ts'
import { enemy, platform, type Enemy } from './levels.ts'
import { spawn } from './physics.ts'
import { light } from './scenery.ts'

type Canvas = CanvasRenderingContext2D
type Actor = Game['player']
// Where the camera looks and what covers the lens on this tick.
export type Look = {x:number, zoom?:number, focus?:[number,number], shake?:number, flash?:number, tint?:string,
  dark?:number, lamps?:[x:number,y:number,r:number][], world?:Game, paint?:(c:Canvas)=>void, before?:(c:Canvas)=>void, over?:(c:Canvas)=>void}
export type Scene = {g:Game, title:string, light:string, place:string, lines:string[], length:number, still?:boolean, tick:(t:number)=>Look}
type Stage = {title:string, light:string, place:'left'|'right'|'low'|'center'|'column', lines:[string,string],
  play:(g:Game,boss:Enemy)=>(t:number)=>Look}

export const length=504 // 8.4 s: two lines of story and the agent's answer.
const beat=length/3
export const clamp=(n:number)=>Math.max(0,Math.min(1,n))
export const ease=(n:number)=>{ const v=clamp(n); return v*v*(3-2*v) }
export const between=(t:number,a:number,b:number)=>clamp((t-a)/(b-a))
export const pulse=(t:number,at:number,span=14)=>t<at ? 0 : clamp(1-(t-at)/span)

export function cast(g:Game,special:number,x:number,y=180):Enemy {
  const e=enemy('soldier',x,y)
  if(special) e.special=special
  e.ax=-1; g.enemies.push(e)
  return e
}
export function kind(g:Game,type:Enemy['kind'],x:number,y=180) {
  const e=enemy(type,x,y); e.ax=-1; g.enemies.push(e); return e
}
export function walk(p:Actor,t:number,start:number,end:number,from:number,to:number) {
  const moving=t>start && t<end
  p.x=from+(to-from)*between(t,start,end)
  p.vx=moving ? (to-from)/(end-start) : 0
  if(moving) { p.facing=to>from?1:-1; p.ax=p.facing }
}
export function hop(p:Actor,t:number,at:number,high=46,span=44) {
  const k=(t-at)/span
  if(k<=0 || k>=1) return
  p.y=180-high*4*k*(1-k); p.vy=k<.5?-3:3; p.grounded=false
}
export function follow(g:Game,gap=30,lag=1) {
  const mate=g.partner?.player, p=g.player
  if(!mate) return
  Object.assign(mate,{x:p.x-gap,vx:p.vx,facing:p.facing,ax:p.ax,crouch:p.crouch})
  if(lag) Object.assign(mate,{y:p.y,vy:p.vy,grounded:p.grounded})
}

// Bosses stay a secret: only their outline and glare are shown.
let mold:HTMLCanvasElement|undefined
export function silhouette(c:Canvas,g:Game,boss:Enemy,camera:number,color:string,alpha=1) {
  mold??=Object.assign(document.createElement('canvas'),{width:384,height:216})
  const m=mold.getContext('2d')!
  m.setTransform(1,0,0,1,0,0); m.globalCompositeOperation='source-over'; m.clearRect(0,0,384,216)
  m.save(); m.translate(-camera,0); drawColossus(m,g,boss); m.restore()
  m.globalCompositeOperation='source-in'; m.fillStyle=color; m.fillRect(0,0,384,216)
  c.save(); c.globalAlpha=alpha; c.drawImage(mold,0,0); c.restore()
}
export function streaks(c:Canvas,t:number,color:string,speed:number) {
  c.fillStyle=color
  for(let i=0;i<16;i++) {
    const x=((i*97-t*speed*(1+i%3*.4))%460+460)%460-40
    c.fillRect(Math.round(x),14+i*37%168,26+i%4*14,1)
  }
}
function bubbles(c:Canvas,t:number) {
  c.fillStyle='#a6efff99'
  for(let i=0;i<26;i++) {
    const r=1+i%3
    c.fillRect(Math.round(i*61%384+4*Math.sin((t+i*20)/18)),Math.round(216-(t*(.5+i%4*.25)+i*43)%230),r,r)
  }
}

const stages:Stage[]=[
  { // The lights of an empty avenue turn green one after another, towards a waiting horde.
    title:'Ciudad en ruinas',light:'#ffbb65',place:'left',
    lines:['Tres golpes en la radio. Los semáforos contestan.','Una sola torre sigue en pie. En la antena se lee «Omega».'],
    play(g) {
      const horde=[0,1,2,3,4,5,6].map(i=>kind(g,i%3===1?'alien':'zombie',610+i*27))
      cast(g,2,590)
      const lamps=[190,262,334,406,478,550]
      return t=>{
        walk(g.player,t,0,130,-20,120); follow(g)
        horde.forEach((e,i)=>{ if(t>beat*1.6) e.x=610+i*27-(t-beat*1.6)*(.42+i%2*.1) })
        if(t>beat*2.1) g.player.ay=0
        const x=t<beat*2 ? 330*ease(between(t,130,300)) : 0
        const lit=(i:number)=>t>100+i*30
        return {x,zoom:t>=beat*2?2:1,focus:[150,150],
          over:c=>lamps.forEach((lx,i)=>{
            const sx=Math.round(lx-x)
            c.fillStyle='#0b1020'; c.fillRect(sx-1,96,3,84); c.fillRect(sx-5,78,11,24)
            c.fillStyle=lit(i)?'#2a1a22':'#ff4a4a'; c.fillRect(sx-2,81,5,5)
            c.fillStyle=lit(i)?'#74ff9c':'#18301f'; c.fillRect(sx-2,93,5,5)
            if(lit(i)) light(c,sx,95,30,'#74ff9c')
          })}
      }
    }
  },
  { // A lamp in the dark finds them one by one, until the power returns.
    title:'Laboratorio Omega',light:'#6fffe3',place:'right',
    lines:['Omega guardaba una semilla en una cámara de vacío.','El vidrio se abrió desde adentro. Las raíces llegan a la selva.'],
    play(g,boss) {
      const pack=[[176,180],[208,180],[240,180],[272,180]].map(([x,y],i)=>i%2?kind(g,'alien',x,y):cast(g,3,x,y))
      boss.x=336
      return t=>{
        const on=t>=beat*2
        walk(g.player,t,0,150,-16,84); follow(g,26)
        g.player.crouch=on; follow(g,26)
        pack.forEach((e,i)=>{ e.charge=on?20:0; e.x+=on?-.12-.03*i:0 })
        const aim=150+130*Math.abs(Math.sin(Math.max(0,t-90)/74))
        return {x:0,dark:on?.25:.86,lamps:on?[]:[[g.player.x,162,44],[Math.max(g.player.x+44,aim),152,62]],
          flash:pulse(t,beat*2,20)*.4,tint:on?'#17ffd018':undefined,
          before:c=>{ if(on) silhouette(c,g,boss,0,'#04141c',.9) },
          over:c=>{ if(on) for(const side of [-10,10]) light(c,336+side,136,10,'#6fffe3') }}
      }
    }
  },
  { // Three knocks from below; then everything alive runs from the train.
    title:'Selva contaminada',light:'#d4ff70',place:'low',
    lines:['Las raíces golpean tres veces bajo nuestros pies.','No es un latido. Es un tren que cruza la selva sin frenar.'],
    play(g) {
      const run=Array.from({length:10},(_,i)=>i%3===2?cast(g,4,-60):kind(g,i%2?'alien':'zombie',-60))
      const knocks=[50,86,122]
      return t=>{
        const p=g.player
        walk(p,t,0,40,130,150)
        const hit=Math.max(...knocks.map(k=>pulse(t,k,22)))
        p.crouch=hit>0 || t>beat*2+40; follow(g,34)
        run.forEach((e,i)=>{ e.ax=1; e.x=-60-i*31+Math.max(0,t-beat)*(2.5+i%3*.25); if(e.kind==='alien') e.y=180-14*Math.abs(Math.sin((t+i*9)/9)) })
        const train=between(t,beat*2,length)
        if(train>0) { p.facing=-1; p.ax=-1 }
        return {x:20,shake:hit*4+train*3,tint:hit>.4?'#d4ff7020':undefined,
          over:c=>{ if(train>0) { light(c,-20+train*40,150,60+train*190,'#ffe9a0'); light(c,-10+train*40,150,30+train*70,'#ffffff') } }}
      }
    }
  },
  { // A chase at full speed over the wagons.
    title:'Convoy blindado',light:'#ff9b5c',place:'right',
    lines:['El convoy lleva semillas de Omega en vagones sellados.','La vía termina en el mar. Del último vagón sale un cable.'],
    play(g) {
      const drones=[0,1,2].map(i=>kind(g,'drone',-80-i*40,90+i*14))
      const hunter=cast(g,5,-200)
      return t=>{
        const p=g.player
        walk(p,t,-1,length+1,60,60+3*length)
        for(const at of [60,190,330,430]) hop(p,t,at)
        follow(g,38,0)
        const mate=g.partner?.player
        if(mate) { mate.y=180; mate.grounded=true; for(const at of [72,202,342,442]) hop(mate,t,at) }
        const near=ease(between(t,60,beat*1.4))
        drones.forEach((e,i)=>{ e.ax=1; e.x=p.x-210+near*80-i*30; e.y=88+i*15+8*Math.sin(t/12+i) })
        hunter.ax=1; hunter.x=p.x-230+between(t,beat*2,length)*110
        g.shots=drones.flatMap((e,i)=>{ const age=(t+i*23)%70; return t>beat && age<40 ? [{x:e.x+age*7,y:e.y+age*1.6,vx:3,vy:.7,weapon:0,hostile:true}] : [] })
        return {x:p.x-190+24*Math.sin(t/60),shake:t%46<3?2:0,over:c=>streaks(c,t,'#ffe4b066',11)}
      }
    }
  },
  { // A slow descent; each sonar ring uncovers what waits below.
    title:'Base submarina',light:'#60dfff',place:'center',
    lines:['Seguimos el cable hasta una cúpula sin aire.','En el sonar, cien corazones de metal laten al mismo tiempo.'],
    play(g) {
      const crowd=Array.from({length:9},(_,i)=>cast(g,[6,11,12,6,14,12][i%6],30+i*42))
      const hidden=[...crowd], rings=[beat,beat*1.5,beat*2]
      return t=>{
        const p=g.player, fall=ease(between(t,0,beat))
        p.x=192; p.y=-10+190*fall; p.grounded=fall===1; p.vy=1; follow(g,-26)
        const reach=Math.max(0,...rings.map(at=>t>at && t<at+90 ? (t-at)*3 : 0))
        const all=t>beat*2+70
        g.enemies=hidden.filter(e=>Math.abs(e.x-192)>24 && (all || (reach && Math.abs(Math.abs(e.x-192)-reach)<62)))
        for(const e of g.enemies) e.ax=Math.sign(192-e.x)
        return {x:0,tint:'#0b4a8a55',dark:all?.12:.62,lamps:[[p.x,p.y-14,52]],
          over:c=>{
            bubbles(c,t)
            for(const at of rings) if(t>at && t<at+90) {
              c.strokeStyle='#60dfff'; c.globalAlpha=1-(t-at)/90; c.lineWidth=2
              c.beginPath(); c.arc(192,166,(t-at)*3,0,Math.PI*2); c.stroke(); c.globalAlpha=1
            }
          }}
      }
    }
  },
  { // Hidden beside an assembly line that suddenly stops and looks.
    title:'Fábrica de cíborgs',light:'#ff795e',place:'column',
    lines:['Cada corazón lleva una semilla. Cada semilla, una orden.','Leemos la orden antes del ensamblaje: «Abran el cielo».'],
    play(g) {
      const line=Array.from({length:12},(_,i)=>cast(g,i%4===3?16:i%2?7:12,0))
      return t=>{
        const p=g.player, stop=beat*2, moved=Math.min(t,stop)
        p.x=70; p.crouch=true; follow(g,24)
        const caught=t>stop+24
        line.forEach((e,i)=>{ e.x=150+((i*46-moved*.9)%552+552)%552; e.ax=caught?-1:1; e.charge=caught?20:0 })
        g.enemies=line.filter(e=>e.x>135)
        const siren=t>stop ? .5+.5*Math.sin((t-stop)/9) : 0
        return {x:0,zoom:1+.12*ease(between(t,stop,length)),focus:[90,170],
          tint:siren?`rgba(255,30,30,${(.22*siren).toFixed(3)})`:undefined,dark:t>stop?.2:.38,lamps:[[70,170,34]],
          over:c=>{ c.fillStyle='#171126'; c.fillRect(0,182,384,7); c.fillStyle='#ff9043'
            for(let x=-((moved*.9)%16);x<384;x+=16) c.fillRect(Math.round(x),184,8,2) }}
      }
    }
  },
  { // Atmospheric entry, a hard landing, and the fleet overhead.
    title:'Invasión orbital',light:'#93ccff',place:'low',
    lines:['Se abren las compuertas. La flota ya está sobre la ciudad.','Todas las naves salen de una misma grieta en la Luna.'],
    play(g) {
      const fleet=Array.from({length:9},(_,i)=>kind(g,'drone',0,0))
      const crash=104
      return t=>{
        const p=g.player, fall=between(t,20,crash)
        p.x=96+34*fall; p.y=-60+240*fall**2; p.vy=4; p.grounded=t>=crash; p.crouch=t>=crash && t<crash+58
        follow(g,30)
        const pass=between(t,beat*.95,length)
        fleet.forEach((e,i)=>{ const row=Math.ceil(i/2), side=i%2?1:-1; e.x=460-pass*330+row*24; e.y=74-pass*8+side*row*8 })
        const camera=70*ease(between(t,beat,beat*1.5))-70*ease(between(t,beat*2,beat*2.4))
        return {x:Math.max(0,camera),shake:pulse(t,crash,26)*7,flash:pulse(t,crash,18)*.5,
          over:c=>{
            if(t<crash && t>20) { const y=p.y-14; light(c,p.x,y,44,'#ff8a3c'); c.fillStyle='#ffd08a'
              for(let i=0;i<9;i++) c.fillRect(Math.round(p.x-12-i*4),Math.round(y-10-i*12),3,8) }
            const dust=t-crash
            if(dust>0 && dust<46) { c.fillStyle=`rgba(210,220,255,${((1-dust/46)*.7).toFixed(3)})`
              for(let i=0;i<14;i++) { const side=i%2?1:-1; c.fillRect(Math.round(130+side*(6+dust*(.7+i*.11))),Math.round(177-Math.sin(dust/46*Math.PI)*(4+i)),4,3) } }
          }}
      }
    }
  },
  { // Three copies repeat every move. One of them is late.
    title:'Colmena alienígena',light:'#ff95de',place:'center',
    lines:['Dentro de la grieta, miles de bocas ensayan nuestras voces.','Una se equivoca. Pide ayuda con mi voz antes de que yo hable.'],
    play(g) {
      const spots=[196,258,320], brood=spots.map(x=>kind(g,'alien',x)), reveal=beat*2
      const copies=spots.map(()=>spawn(0))
      const pose=(t:number)=>({crouch:(t>100 && t<140) || (t>215 && t<255),up:t>150 && t<200})
      return t=>{
        const p=g.player
        walk(p,t,0,80,-10,78)
        Object.assign(p,{crouch:pose(t).crouch,ay:pose(t).up?-1:0}); follow(g,26)
        const fake=t<reveal
        copies.forEach((q,i)=>{
          const late=i===1 && t>200 ? -34 : 0, at=pose(t+late)
          Object.assign(q,{x:spots[i]+(t<80?(80-t)*1.1:0),vx:t<80?-1.1:0,facing:-1,ax:-1,ay:at.up?-1:0,crouch:at.crouch})
        })
        g.enemies=fake?[]:brood
        if(Math.floor(t)===reveal) g.bursts=spots.map(x=>({x,y:164,tick:g.tick,kind:'mutation' as const}))
        brood.forEach((e,i)=>{ e.charge=12; e.x=spots[i]-Math.max(0,t-reveal-40)*.25 })
        clones=fake?copies:[]
        return {x:0,tint:fake?'#7e175722':'#ff2f8a22',shake:pulse(t,reveal,20)*4,dark:.18,zoom:1+.06*ease(between(t,140,300)),focus:[210,150]}
      }
    }
  },
  { // The whole team gathers and the last voice stands up in front of them.
    title:'La última señal',light:'#ffe3a4',place:'column',
    lines:['Por fin entiendo los tres golpes. Es mi llamada desde el andén.','La colmena espera que la repita. Esta vez, rompé el ciclo.'],
    play(g,boss) {
      const team=(['Brasa','Tiza','Muro','Maix'] as Hero[]).filter(h=>h!==g.hero && h!==g.partner?.hero)
      const friends=team.map(hero=>({hero,player:spawn(0)}))
      // Its last form, the tallest one.
      boss.x=296; Object.assign(boss,{maxHp:90,hp:20})
      const knocks=[beat*2+20,beat*2+50,beat*2+80]
      return t=>{
        walk(g.player,t,0,150,-14,128); follow(g,30)
        friends.forEach((a,i)=>walk(a.player,t,60+i*50,230+i*40,-20,(g.partner?68:98)-i*30))
        clones=[]; extras=friends
        const rise=ease(between(t,beat,beat*2)), hit=Math.max(...knocks.map(k=>pulse(t,k,20)))
        boss.y=350-170*rise
        return {x:0,dark:.5-.2*hit,lamps:[[g.player.x-20,160,80]],shake:hit*3+(rise>0&&rise<1?1.2:0),
          before:c=>{ light(c,296,100,130*rise+1,'#ff4a5c'); silhouette(c,g,boss,0,'#0a0412') },
          over:c=>{ if(rise===1) for(const x of [-13,13]) light(c,296+x,97,9+hit*14,'#fff0a0') }}
      }
    }
  }
]

// Extra agents on screen: the hive's copies and, at the end, the whole team.
let clones:Actor[]=[]
let extras:{hero:Hero,player:Actor}[]=[]
export const crew=()=>({clones,extras})
export function setCrew(next:{hero:Hero,player:Actor}[]=[]) { clones=[]; extras=next }

export function createScene(game:Pick<Game,'stage'|'hero'|'partner'|'gear'>):Scene {
  const {title,light:color,place,lines,play}=stages[game.stage-2]
  const g=mission({...progress(),stage:game.stage},game.hero,game.partner?.hero,'Arcade')
  const boss=g.enemies.find(e=>e.kind==='beast' || e.kind==='cyborg')!
  g.gear=game.gear
  g.enemies=[]; g.reinforcements=[]; g.items=[]; g.acid=[]
  g.solids=[platform(0,180,g.width)]
  clones=[]; extras=[]
  const act=play(g,boss)
  return {g,title,light:color,place,lines,length,tick(t) {
    g.tick++
    for(const p of g.partner?[g.player,g.partner.player]:[g.player]) Object.assign(p,{y:180,vy:0,grounded:true})
    g.bursts=g.bursts.filter(b=>g.tick-b.tick<36)
    return act(t)
  }}
}

// Operations open on their goal, then on the team that has to reach it.
export function createReveal(game:Game):Scene {
  const variant=game.operation%4, goals=game.operation%2
    ? game.items.filter(i=>i.kind==='rescue') : game.enemies.filter(e=>e.special && e.special>=15 && e.special<=17)
  const g:Game={...game,player:spawn(36),partner:game.partner&&{...game.partner,player:spawn(56)},shots:[],bursts:[],damageNumbers:[],tick:0,hint:''}
  const [near,far]=[goals[0].x,goals.at(-1)!.x]
  clones=[]; extras=[]
  return {g,title:'',light:'#82ffbf',place:'left',lines:[],length:Infinity,tick(t) {
    g.tick++
    const p=g.player
    Object.assign(p,{y:180,vy:0,grounded:true})
    const home=ease(between(t,210,300)), hold=t<100?far:near
    const goal=t<100 ? far : t<130 ? far+(near-far)*ease((t-100)/30) : near
    const target=Math.max(0,goal-192)*(1-home)
    if(variant<2) walk(p,t,240,320,-24,60)
    else { p.x=60; const fall=between(t,250,310); p.y=-40+220*fall**2; p.grounded=fall===1; p.vy=3 }
    if(g.partner) Object.assign(g.partner.player,{x:p.x+26,y:p.y,vx:p.vx,vy:p.vy,grounded:p.grounded})
    const spot=home<1 ? hold : p.x
    return {x:target,shake:variant>1?pulse(t,310,18)*4:0,
      dark:variant%2 && home<1 ? .7 : .3,lamps:[[spot,(home<1?(goals[0] as {y:number}).y:166),variant%2?64:90]]}
  }}
}
