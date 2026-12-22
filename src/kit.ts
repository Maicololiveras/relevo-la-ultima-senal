export type Kit = {
  ranks:number[], colors:number[], clothing:number, armor:number,
  clothTint:number, armorTint:number, mobility:number, protection:number
}

export function boosted(base:number,rank=0) {
  return base + base * rank / 20
}
export function shieldTicks(rank=0) {
  return Math.round(boosted(90,rank))
}
export function variant(weapon:number,mod:number) {
  return weapon===0 && mod===1 ? 5 : weapon===2 && mod===2 ? 6 : weapon
}

// Each piece has one perk of its own, on top of its rank. Clothing and armor use their piece index.
export const perks:Record<string,string>={
  clothing0:'Reaparecés con 0,5 s más de protección',
  clothing1:'Escudo y velocidad duran 1 s más',
  clothing2:'Atrae las monedas cercanas',
  armor0:'Corrés un 5 % más rápido',
  armor1:'Absorbe 1 golpe por misión',
  armor2:'Absorbe 2 golpes por misión'
}
export const maxPlates=5 // Three general ranks plus Titán.
type Worn=Pick<Kit,'clothing'|'armor'>|undefined
export function lightRank(armor?:number) { return armor===0 ? 1 : 0 }
export function plates(armor:number) { return armor }
export function respawnBonus(kit:Worn) { return kit?.clothing===0 ? 30 : 0 }
export function powerBonus(kit:Worn) { return kit?.clothing===1 ? 60 : 0 }
export function coinReach(kit:Worn) { return kit?.clothing===2 ? 30 : 11 }
