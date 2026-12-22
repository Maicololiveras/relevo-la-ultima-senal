import {create,type Game,type Hero} from './game.ts'
import {crate,enemy,item,platform,reinforcements} from './levels.ts'
import {modes,setDifficulty} from './difficulty.ts'
import {swarm} from './hordes.ts'

type Mode=keyof typeof modes
type Room='stairs'|'lift'|'bunker'|'nest'|'vault'|'gallery'|'barricade'|'shaft'
// Breaks mark the rooms followed by an open pit. The two rail routes start
// with the longer, switch-operated crossing used by the sector's relay.
const routes:{name:string,rooms:Room[],breaks:number[]}[]=[
  {name:'Taller de agujas',rooms:['barricade','lift','gallery','bunker'],breaks:[2]},
  {name:'Cocheras de rescate',rooms:['stairs','nest','barricade','lift','stairs'],breaks:[3,4]},
  {name:'Azoteas del mercado',rooms:['stairs','gallery','lift','stairs'],breaks:[1,2,3]},
  {name:'Refugio del metro',rooms:['bunker','barricade','vault','bunker','nest'],breaks:[3]},
  {name:'Cámara de cultivos',rooms:['nest','vault','nest','shaft'],breaks:[2,3]},
  {name:'Archivo criogénico',rooms:['gallery','lift','bunker','vault','gallery'],breaks:[1,4]},
  {name:'Dosel en cuarentena',rooms:['lift','stairs','nest','gallery','lift'],breaks:[1,3,4]},
  {name:'Gruta de esporas',rooms:['nest','shaft','vault','nest'],breaks:[1,2]},
  {name:'Furgón de municiones',rooms:['barricade','bunker','barricade','gallery','vault'],breaks:[2,4]},
  {name:'Techos del expreso',rooms:['gallery','stairs','lift','gallery'],breaks:[1,2,3]},
  {name:'Esclusas de presión',rooms:['shaft','bunker','lift','shaft','bunker'],breaks:[1,3]},
  {name:'Muelle de salvamento',rooms:['stairs','lift','gallery','stairs','nest'],breaks:[2,3,4]},
  {name:'Prensa hidráulica',rooms:['bunker','shaft','barricade','shaft'],breaks:[2]},
  {name:'Cadena de montaje',rooms:['lift','barricade','lift','vault','barricade'],breaks:[1,4]},
  {name:'Anillos de tránsito',rooms:['shaft','lift','stairs','shaft','gallery'],breaks:[1,2,4]},
  {name:'Hangar de interceptores',rooms:['gallery','vault','bunker','gallery','lift'],breaks:[2,3]},
  {name:'Incubadora profunda',rooms:['vault','nest','shaft','nest','vault'],breaks:[1,3]},
  {name:'Puentes de quitina',rooms:['nest','stairs','gallery','nest','shaft'],breaks:[1,2,3,4]},
  {name:'Bóveda de frecuencias',rooms:['vault','gallery','shaft','bunker','barricade','lift'],breaks:[2,4]},
  {name:'Torre de retransmisión',rooms:['shaft','stairs','lift','gallery','vault','shaft'],breaks:[1,3,5]}
]
export const interiorNames=routes.map(r=>r.name)

function room(g:Game,x:number,kind:Room) {
  switch(kind) {
    case 'stairs':
      g.solids.push(platform(x+72,136,108,'oneway'),platform(x+204,92,112,'oneway'))
      g.items.push(item('rescue',x+260,82))
      g.enemies.push(enemy('zombie',x+178),enemy('soldier',x+308))
      break
    case 'lift':
      g.solids.push(platform(x+104,132,88,'moving'),platform(x+248,88,80,'oneway'))
      g.items.push(item('life',x+288,78))
      g.enemies.push(enemy('alien',x+184),enemy('drone',x+324,96))
      break
    case 'bunker':
      g.solids.push(platform(x+84,120,208),crate(x+310))
      g.items.push(item('shield',x+170,110))
      g.enemies.push(enemy('zombie',x+212),enemy('sentinel',x+352))
      break
    case 'nest':
      g.solids.push(platform(x+76,128,80,'oneway'),platform(x+236,128,88,'oneway'))
      g.items.push(item('rescue',x+112,118))
      g.enemies.push(enemy('alien',x+160),enemy('zombie',x+218),enemy('alien',x+310))
      break
    case 'vault':
      g.solids.push(crate(x+126),platform(x+164,120,124,'oneway'),crate(x+316))
      g.items.push(item('life',x+226,110))
      g.enemies.push({...enemy('soldier',x+242),special:15+g.stage%3,hp:9},enemy('alien',x+362))
      break
    case 'gallery':
      g.solids.push(platform(x+88,136,240,'oneway'))
      g.items.push(item('speed',x+122,126))
      g.enemies.push(enemy('soldier',x+286,136),enemy('drone',x+180,84),enemy('zombie',x+348))
      break
    case 'barricade':
      g.solids.push(crate(x+104),crate(x+200),crate(x+288))
      g.enemies.push(enemy('zombie',x+160),{...enemy('soldier',x+344),special:g.stage})
      break
    case 'shaft':
      g.solids.push(platform(x+78,84,92,'oneway'),platform(x+224,136,92,'moving'))
      g.items.push(item('shield',x+124,74))
      g.enemies.push(enemy('drone',x+182,94),enemy('sentinel',x+332))
      break
  }
}

export function interior(id:number,hero:Hero,partner:Hero|undefined,mode:Mode,rng:()=>number=()=>0):Game {
  const g=create(hero,partner), route=routes[id-1]
  g.interior=id
  g.stage=Math.ceil(id/2)
  g.scene=`Interior ${id} · ${route.name}`
  g.solids=[]; g.items=[]; g.enemies=[]
  let start=0,x=0
  for(const [i,kind] of route.rooms.entries()) {
    if(i===2) {
      // Landing space for the longer jumps in low gravity.
      g.items.push(item('checkpoint',x+110))
      x+=152
    }
    room(g,x,kind)
    // The bunker roof leaves too little clearance to jump underneath.
    if(i===0) g.acid.push({x:x+244,y:kind==='bunker'?120:180,w:32})
    x+=400
    if(i===0 && g.stage===1) {
      g.items.push(item('on',424))
      g.solids.push(platform(0,180,492))
      start=x=720
    } else if(route.breaks.includes(i+1)) {
      g.solids.push(platform(start,180,x-start))
      x+=48
      start=x
    }
  }
  g.width=x+540
  g.solids.push(platform(start,180,g.width-start),platform(x+110,132,100,'oneway'))
  g.items.push(item('checkpoint',x+56),item('shield',x+160,122),item('exit',g.width-48))
  g.enemies.push(enemy(id%2?'beast':'cyborg',x+354))
  const [rear,sky]=reinforcements(800,x-400)
  const kinds=['zombie','alien','soldier'] as const
  const ambush=(at:number)=>({...rear,at,enemy:enemy(kinds[Math.floor(rng()*kinds.length)],0)})
  g.reinforcements=[ambush(240),rear,ambush(x-680),sky]
  // Leave the guardian's arena clear, and more room where low gravity slows every landing.
  swarm(g,220,x-40,{Historia:300,Arcade:128,Pesadilla:78},mode,true)
  setDifficulty(g,mode)
  return g
}
