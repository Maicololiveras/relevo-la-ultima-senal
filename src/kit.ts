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
