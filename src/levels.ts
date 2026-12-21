import type { Game, Hero } from './game.ts'

export type Solid = {breakable?:boolean, x:number, y:number, w:number, h:number, kind:'solid'|'moving'|'oneway'|'bridge'}
export type Item = {x:number, y:number, kind:'speed'|'shield'|'life'|'on'|'off'|'checkpoint'|'exit'|'rescue'|'secret', active:boolean}
const health = {alien:3, zombie:2, soldier:4, drone:2, turret:6, cyborg:12, beast:15, sentinel:9}
export type Enemy = {x:number, y:number, kind:keyof typeof health, hp:number, home:number, charge:number, attack:number, cooldown:number, ax:number, ay:number}

function enemy(kind:Enemy['kind'], x:number, y=180):Enemy {
  return {kind,x,y,hp:health[kind],home:x,charge:0,attack:0,cooldown:0,ax:-1,ay:0}
}
function reinforcements(rear:number,sky:number) {
  return [
    {at:rear,warning:30,enemy:enemy('alien',0)},
    {at:sky,warning:30,enemy:enemy('drone',0,10)}
  ]
}
function item(kind:Item['kind'], x:number, y=170):Item {
  return {kind,x,y,active:kind==='speed' || kind==='shield' || kind==='life' || kind==='off'}
}
function platform(x:number,y:number,w:number,kind:Solid['kind']='solid'):Solid {
  return {x,y,w,h:kind==='solid'?36:7,kind}
}
function crate(x:number):Solid {
  return {kind:'solid',x,y:160,w:20,h:20,breakable:true}
}

export function relay(g:Game,on:boolean,hero:Hero=g.hero) {
  if(Boolean(g.bridge)===on) return
  g.bridge=on?(hero==='Tiza'?540:360):0
  g.solids=g.solids.filter(s=>s.kind!=='bridge')
  if(on) g.solids.push(platform(492,180,228,'bridge'))
  for(const o of g.items) {
    if(o.kind==='on') o.active=on
    if(o.kind==='off') o.active=!on
  }
  g.events.push('relay')
}

export function level(secret=false) {
  if (secret) return {
    secret, scene:'02 · Nido de acero', width:704, reinforcements:reinforcements(185,300),
    solids:[platform(0,180,704),crate(152),platform(145,134,108,'oneway'),platform(435,136,130,'oneway')],
    items:[item('shield',191,123),item('exit',656)],
    enemies:[enemy('alien',186),enemy('beast',418),enemy('drone',562,99)]
  }
  return {
    secret, scene:'01 · Andén infectado', width:1840, reinforcements:reinforcements(865,1190),
    solids:[platform(0,180,492),crate(160),platform(720,180,1120),platform(165,130,84,'moving'),
      platform(290,108,70),platform(769,132,164,'oneway'),platform(836,82,64),platform(1040,132,180,'oneway'),
      platform(1510,132,128,'oneway')],
    items:[item('speed',198,120),item('life',324,98),item('checkpoint',371),item('on',424),
      item('checkpoint',754),item('off',810,122),item('life',868,125),item('shield',931),item('rescue',1100,122),
      item('rescue',1170,122),item('checkpoint',1450),item('secret',1570,122),item('exit',1790)],
    enemies:[enemy('zombie',186),enemy('alien',337),enemy('turret',868),enemy('soldier',992),
      enemy('drone',1130,87),enemy('cyborg',1410),enemy('sentinel',1690)]
  }
}
