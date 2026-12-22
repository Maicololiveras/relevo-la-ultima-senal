import { hero as drawHero } from './animation.ts'
import { mission, progress } from './campaign.ts'
import type { Game, Hero } from './game.ts'
import { between, cast, ease, follow, hop, kind, pulse, setCrew, silhouette, streaks, walk, type Look, type Scene } from './intros.ts'
import { item, platform } from './levels.ts'
import { spawn } from './physics.ts'
import { opening, reply } from './replies.ts'
import { light } from './scenery.ts'

type Canvas = CanvasRenderingContext2D
type Team = Pick<Game,'hero'|'partner'|'gear'>
export type Act = Scene & {line?:string, speaker?:Hero}
export type Finale = 'Cuarentena' | 'Rescate' | 'Señal restaurada' | 'Sol extinguido'
const agents:Hero[]=['Brasa','Tiza','Muro','Maix']

function set(stage:number,team:Team):Game {
  const g=mission({...progress(),stage},team.hero,team.partner?.hero,'Arcade')
  g.gear=team.gear
  g.enemies=[]; g.reinforcements=[]; g.items=[]; g.acid=[]
  g.solids=[platform(0,180,g.width)]
  return g
}
function direct(g:Game,act:(t:number)=>Look) {
  return (t:number) => {
    g.tick++
    for(const p of g.partner?[g.player,g.partner.player]:[g.player]) Object.assign(p,{y:180,vy:0,grounded:true})
    g.bursts=g.bursts.filter(b=>g.tick-b.tick<36)
    return act(t)
  }
}
const base={light:'#ffce85',place:'left',lines:[] as string[],title:''}

// A lit carriage: seats inside, a city at peace rolling past the windows.
function carriage(c:Canvas,t:number,roll:number,knock:number,asleep:()=>void,friends:(i:number)=>void) {
  const sky=c.createLinearGradient(0,30,0,120)
  sky.addColorStop(0,'#6d4a86'); sky.addColorStop(1,'#ffb46c')
  c.fillStyle=sky; c.fillRect(0,0,384,216)
  c.fillStyle='#fff0c0'; c.fillRect(250,52,30,30)
  for(let i=0;i<12;i++) {
    const x=((i*53-roll*(1+i%2*.5))%636+636)%636-120, h=26+i*17%44
    c.fillStyle=i%2?'#59406b':'#473459'; c.fillRect(Math.round(x),122-h,38,h+10)
    c.fillStyle='#ffd58a'; for(let j=0;j<h-8;j+=9) c.fillRect(Math.round(x)+6+j%2*14,126-h+j,4,4)
  }
  for(let i=0;i<3;i++) friends(i)
  c.fillStyle='#35243f'; c.fillRect(0,0,384,34); c.fillRect(0,116,384,100)
  for(let i=0;i<5;i++) c.fillRect(-8+i*96,30,20,90)
  c.fillStyle='#5a3d5c'; c.fillRect(0,30,384,3); c.fillRect(0,116,384,4)
  for(let i=0;i<4;i++) {
    const x=12+i*96
    c.strokeStyle='#8a627a'; c.lineWidth=2; c.strokeRect(x+1,35,74,80)
    if(knock && i) { c.globalAlpha=knock; c.strokeStyle='#fff3cf'
      c.beginPath(); c.arc(x+38,84,4+(1-knock)*20,0,Math.PI*2); c.stroke(); c.globalAlpha=1 }
    c.fillStyle='#24182f'; c.fillRect(x+8,142,60,38)
    c.fillStyle='#a5434f'; c.fillRect(x+10,136,56,24); c.fillStyle='#c85d62'; c.fillRect(x+10,136,56,4)
  }
  c.fillStyle='#1b1226'; c.fillRect(0,180,384,36)
  c.fillStyle='#4a324e'; for(let x=-(t%1);x<384;x+=24) c.fillRect(x,188,14,2)
  for(let i=0;i<4;i++) light(c,50+i*96,22,46,'#ffcf8a')
  asleep()
}

function train(c:Canvas,x:number,lit=true,riders?:(i:number,x:number)=>void) {
  const at=Math.round(x)
  c.fillStyle='#1a2340'; c.fillRect(at,112,560,64)
  c.fillStyle='#31406b'; c.fillRect(at,112,560,6); c.fillStyle='#ff8d5c'; c.fillRect(at,162,560,4)
  for(let i=0;i<9;i++) {
    const w=at+14+i*61
    c.fillStyle=lit?'#ffe2a0':'#27324f'; c.fillRect(w,124,44,28)
    if(riders) { c.save(); c.beginPath(); c.rect(w,124,44,28); c.clip(); riders(i,w+22); c.restore() }
  }
  c.fillStyle='#0c1122'; for(let i=0;i<10;i++) c.fillRect(at+22+i*56,174,20,7)
  if(lit) light(c,at+562,150,56,'#fff0b8')
}
function door(c:Canvas,x:number,open:number) {
  c.fillStyle='#0b1020'; c.fillRect(x-30,92,60,88)
  if(open) { c.fillStyle='#fff6d8'; c.fillRect(x-Math.round(24*open),98,Math.round(48*open),82); light(c,x,140,50+90*open,'#fff0c4') }
  c.fillStyle='#46567c'
  const half=Math.round(24*(1-open))
  c.fillRect(x-24,98,half,82); c.fillRect(x+24-half,98,half,82)
  c.fillStyle='#6f82ad'; if(half>4) { c.fillRect(x-22,102,half-4,3); c.fillRect(x+26-half,102,half-4,3); c.fillRect(x-22,140,half-4,3); c.fillRect(x+26-half,140,half-4,3) }
}
function knocks(c:Canvas,t:number,times:number[],x:number,y:number,color:string) {
  for(const at of times) {
    const k=pulse(t,at,30); if(!k) continue
    c.globalAlpha=k; c.strokeStyle=color; c.lineWidth=2
    c.beginPath(); c.arc(x,y,6+(1-k)*34,0,Math.PI*2); c.stroke(); c.globalAlpha=1
  }
}

// The dream, the last battle, the jump back and the platform where it all starts again.
export function createOpening(team:Team):Act[] {
  setCrew()
  const dream=set(1,team), sleeper=spawn(240)
  Object.assign(sleeper,{y:160,crouch:true,ax:1,ay:1})
  const times=[210,240,270]
  const first:Act={...base,g:dream,title:'El tren de las seis',length:372,line:opening[0],speaker:'Maix',tick(t) {
    dream.tick++
    const roll=t<170?t*2.4:408-14*Math.max(0,1-(t-170)/12), knock=Math.max(...times.map(k=>pulse(t,k,22)))
    if(t>300) sleeper.crouch=false
    return {x:0,shake:knock*2,tint:t>330?`rgba(200,20,40,${(.5*between(t,330,372)).toFixed(3)})`:undefined,
      paint:c=>carriage(c,t,roll,knock,()=>drawHero(c,{...dream,hero:'Maix',player:sleeper}),i=>{
        const p=spawn(146+i*96); p.y=t>200?108-Math.round(18*(ease((t-200)/16)-1)):400; p.facing=-1; p.ax=-1; p.ay=knock?-1:0
        c.save(); c.beginPath(); c.rect(108+i*96,34,76,82); c.clip(); c.translate(0,14); drawHero(c,{...dream,hero:agents[i],player:p}); c.restore()
      })}
  }}

  const war=set(10,team), boss=mission({...progress(),stage:10},'Maix',undefined,'Arcade').enemies.find(e=>e.kind==='beast'||e.kind==='cyborg')!
  Object.assign(boss,{x:286,maxHp:90,hp:20})
  Object.assign(war,{hero:'Maix',partner:undefined})
  const squad=agents.slice(0,3).map((hero,i)=>({hero,player:spawn(118+i*30)}))
  const second:Act={...base,g:war,title:'El último escuadrón',light:'#ff675c',place:'low',length:372,line:opening[2],speaker:'Maix',tick:direct(war,t=>{
    if(t===0) setCrew(squad)
    const p=war.player
    p.x=48; p.crouch=t<200; p.wounded=true
    squad.forEach(({player:q},i)=>{ q.ay=-.35; q.shoot=(t+i*7)%14<4?6:0; q.y=180; q.x=118+i*30-Math.max(0,t-250)*.12 })
    war.shots=squad.flatMap(({player:q},i)=>[0,1,2].map(n=>{ const age=(t+i*7+n*18)%54; return {x:q.x+16+age*3,y:166-age*1.1,vx:3,vy:-1.1,weapon:i===1?2:0,hostile:false,hero:agents[i],life:9} }))
    if(t%26===0) war.bursts.push({x:240+t*37%90,y:90+t*23%50,tick:war.tick,kind:'metal'})
    const step=Math.max(...[60,150,240,330].map(k=>pulse(t,k,16)))
    boss.charge=t%60<30?12:0
    return {x:0,dark:.3,lamps:[[120,160,130]],tint:'#ff1f3a22',shake:step*5,
      before:c=>silhouette(c,{...war,tick:t} as Game,boss,0,'#0a0412'),
      over:c=>{ for(const x of [-13,13]) light(c,286+x,97,10+step*12,'#ff4a5c') }}
  })}

  // One glimpse per sector, from the last one back to the first.
  const past:Game[]=[]
  const third:Act={...base,g:war,title:'Relevo',light:'#88fff4',place:'center',length:330,line:opening[3],speaker:'Maix',tick(t) {
    if(t===0) setCrew()
    const stage=Math.max(1,10-Math.floor(t/30))
    const g=past[stage]??=Object.assign(set(stage,team),{hero:'Maix' as Hero,partner:undefined,tick:9000})
    g.tick--
    Object.assign(g.player,{x:192-(t%30)*2.4,vx:-2.4,facing:1,ax:1})
    return {x:0,world:g,tint:'#1fd6d033',shake:t%30<3?2:0,flash:pulse(t,300,30)*.5,
      over:c=>{
        c.strokeStyle='#88fff4'
        for(let i=0;i<4;i++) { const r=((i*56-t*2)%224+224)%224; c.globalAlpha=.5*(1-r/224); c.lineWidth=2; c.beginPath(); c.arc(192,120,r,0,Math.PI*2); c.stroke() }
        c.globalAlpha=1; c.fillStyle='#03101a99'; for(let y=t%4;y<216;y+=4) c.fillRect(0,y,384,1)
        c.textAlign='center'; c.font='bold 16px monospace'; c.fillStyle='#dbffff'
        c.fillText(`◀◀ ${(5*(1-Math.min(1,t/300))).toFixed(1)} AÑOS`,192,104)
      }}
  }}

  const dawn=set(1,team)
  dawn.items=[item('rescue',330,170)]
  const mob=[0,1,2,3].map(i=>i%2?kind(dawn,'alien',420+i*26):cast(dawn,i?1:0,420+i*26))
  const last:Act={...base,g:dawn,title:'Andén infectado',light:'#9dff7e',length:440,line:reply(team.hero,1),speaker:team.hero,
    lines:['Cinco años antes. El tren llega a tiempo.','Esta vez volvemos todos.'],tick:direct(dawn,t=>{
    if(t===0) setCrew()
    const x=t<110 ? -640+560*ease(t/110) : -80+Math.max(0,t-190)**2*.02
    const out=t>120
    walk(dawn.player,t,130,230,out?120:-60,186); if(!out) dawn.player.x=-60
    follow(dawn,28)
    mob.forEach((e,i)=>{ e.x=420+i*26-Math.max(0,t-230)*.4 })
    return {x:0,shake:t<110?1.4*(1-t/110):0,dark:.18,before:c=>{ if(x<390) train(c,x) }}
  })}
  return [first,second,third,last]
}
// The player's own awakening plays after the dream.
export const awakening={after:0,file:'artifacts/trailer/visor.mp4',line:opening[1]}

export function createFinale(ending:Finale,team:Team):Scene {
  setCrew()
  const g=set(ending==='Rescate'?2:ending==='Señal restaurada'?2:ending==='Sol extinguido'?8:1,team), p=g.player
  const common={...base,g,length:600}
  if(ending==='Cuarentena') return {...common,title:'Cuarentena',light:'#ffb56b',lines:['Sellé el andén. Del otro lado, alguien da tres golpes.','Me siento junto a la puerta y le contesto.','Voy a quedarme hasta que amanezca.'],
    tick:direct(g,t=>{
      walk(p,t,0,150,-10,196); follow(g,26)
      if(t>=170) { p.crouch=true; if(g.partner) g.partner.player.crouch=true }
      const sun=ease(between(t,360,600))
      return {x:0,dark:.72-.5*sun,lamps:[[p.x,160,60]],tint:`rgba(255,150,60,${(.2*sun).toFixed(3)})`,
        before:c=>door(c,240,0),over:c=>{ knocks(c,t,[60,90,120],240,130,'#ff8894'); knocks(c,t,[260,290,320],214,160,'#82ffbf') }}
    })}
  if(ending==='Rescate') return {...common,title:'Rescate',light:'#ffd58a',place:'right',lines:['El tren sale con todos a bordo.','El enjambre todavía nos sigue.','Esta vez, mis amigos me guardaron un asiento.'],
    tick:direct(g,t=>{
      p.x=-90
      if(g.partner) g.partner.player.x=-90
      const swarm=g.enemies.length?g.enemies:[0,1,2,3,4].map(i=>kind(g,'drone',0,70+i*13))
      swarm.forEach((e,i)=>{ e.ax=1; e.x=-20-i*34+between(t,180,480)*150-between(t,480,600)*260; e.y=62+i*12+6*Math.sin(t/14+i) })
      const x=-560+between(t,0,240)*420+Math.max(0,t-240)*.18
      return {x:Math.min(t*3,g.width-400),shake:t%40<2?1:0,
        over:c=>{ train(c,x+60,true,(i,wx)=>{
          const who=agents[(i>>1)%4]
          if(i%2) { const q=spawn(wx); q.y=166; drawHero(c,{...g,hero:who,player:q}) }
          else { c.fillStyle='#5a3a4c'; c.fillRect(wx-6,138,12,14); c.fillStyle='#e9a577'; c.fillRect(wx-5,129,10,9); c.fillStyle=i%4?'#3b2434':'#c9d3dd'; c.fillRect(wx-6,126,12,4) }
        }); streaks(c,t,'#ffe4b055',9) }}
    })}
  if(ending==='Señal restaurada') {
    g.items=[70,250,292,334].map(x=>({...item('rescue',x,170),active:true}))
    const fall=[0,1,2,3,4].map(i=>kind(g,'drone',70+i*66,60+i%2*18))
    return {...common,title:'Señal restaurada',light:'#82ffbf',place:'center',lines:['El nido calla. Doy tres golpes.','Desde cada barrio me responden cientos de manos.','Apago el Relevo. Por primera vez quiero saber qué pasa mañana.'],
      tick:direct(g,t=>{
        walk(p,t,0,110,-10,170); follow(g,28)
        fall.forEach((e,i)=>{ const k=between(t,150+i*16,190+i*16); e.y=60+i%2*18+116*k*k
          if(t===190+i*16) { g.bursts.push({x:e.x,y:172,tick:g.tick,kind:'metal'}); g.enemies=g.enemies.filter(o=>o!==e) } })
        const lit=Math.floor(between(t,230,430)*16)
        return {x:0,dark:.55-.45*ease(between(t,230,470)),lamps:[[p.x,160,60]],
          over:c=>{ knocks(c,t,[120,140,160],p.x+8,150,'#82ffbf')
            for(let i=0;i<lit;i++) light(c,20+i*97%360,74+i*41%70,20,'#ffe9a0') }}
      })}
  }
  const others=agents.filter(h=>h!==g.hero && h!==g.partner?.hero).map(hero=>({hero,player:spawn(0)}))
  return {...common,title:'El otro lado',light:'#fff0c4',place:'column',lines:['Por fin se queda en silencio la radio.','Doy tres golpes en la puerta. Sin radio, sin eco.','Desde el otro lado, alguien contesta.'],
    tick:direct(g,t=>{
      if(t===0) setCrew(others)
      const enter=t>470
      if(!enter) walk(p,t,0,150,-10,222); else walk(p,t,470,540,222,262)
      follow(g,28)
      others.forEach((a,i)=>{ if(!enter) walk(a.player,t,50+i*24,210+i*20,-20,(g.partner?166:192)-i*28); else walk(a.player,t,480+i*10,560+i*10,(g.partner?166:192)-i*28,262) })
      const open=ease(between(t,400,470))
      return {x:0,dark:.45*(1-open),lamps:[[230,150,90]],flash:between(t,540,600)*.5,
        before:c=>door(c,262,open),over:c=>{ knocks(c,t,[190,220,250],244,146,'#82ffbf'); knocks(c,t,[330,355,380],262,130,'#fff0c4') }}
    })}
}

// The menu shows the sector where the story stopped, with the chosen team on patrol.
export function createPatrol(stage:number,team:Team):Scene {
  setCrew()
  const g=set(stage,team), p=g.player
  const foe=kind(g,'zombie',0), drone=kind(g,'drone',0,70)
  let at=0
  return {...base,g,length:Infinity,tick:direct(g,()=>{
    at+=1.5
    if(at>g.width-700) at=0
    p.x=at+150; p.vx=1.5; p.facing=p.ax=1
    const turn=g.tick%420
    hop(p,turn,60,50,40)
    if(turn>250 && turn<310) { hop(p,turn,250,76,60); p.spin=turn>268 && turn<292?292-turn:0 } else p.spin=0
    follow(g,34)
    const near=turn-300
    foe.x=at+(near>0 && near<100 ? 400-near*1.7 : 900); foe.ax=-1
    if(near===100) g.bursts.push({x:at+230,y:164,tick:g.tick,kind:'bone'})
    p.shoot=near>40 && near<100 && near%12<5?4:0
    g.shots=near>40 && near<100 ? [{x:p.x+18+(near%12)*6,y:169,vx:6,vy:0,weapon:0,hostile:false,hero:g.hero,life:9}] : []
    drone.x=at+460-(g.tick*1.1%620); drone.y=64+8*Math.sin(g.tick/20); drone.ax=-1
    return {x:at}
  })}
}
