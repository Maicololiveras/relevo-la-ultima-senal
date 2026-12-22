const clothes = ['Base', 'Océano', 'Aurora'];
const hair = {
  Maix: ['Nocturno', 'Antena'],
  Brasa: ['Coleta', 'Flequillo'], Tiza: ['Corto', 'Ondas'], Muro: ['Rizos', 'Cresta'],
};
type Hero = keyof typeof hair;
const heroes = Object.keys(hair) as Hero[];
const key = 'relevo.wardrobe';

// Shadow, fabric and highlight from the original 48px poses. Keep skin, tools and visors intact.
const fabric = {
  Brasa: [0xa44a25, 0xffc83c, 0xfff38a],
  Tiza: [0x543299, 0x9555ef, 0xd7a2ff],
  Muro: [0xa33829, 0xf96b26, 0xffb64a],
};
const palettes = [[], [0x204280, 0x168dd9, 0x81faff], [0x8b2767, 0xff4996, 0xffed94]];

// Crown coordinates in animation order. Frame 14 is lying on its side.
const crowns = {
  Brasa: [[23,16],[24,16],[23,15],[26,15],[25,16],[26,19],[24,11],[22,12],
          [27,21],[24,21],[26,21],[21,17],[24,15],[21,17],[35,33],[28,13]],
  Tiza:  [[23,15],[24,15],[23,14],[26,14],[25,15],[26,18],[24,10],[22,11],
          [27,20],[24,20],[26,20],[21,16],[25,14],[21,16],[35,32],[23,18]],
  Muro:  [[23,13],[24,13],[23,12],[26,13],[25,13],[26,16],[24,9],[22,10],
          [27,18],[24,18],[26,18],[21,14],[24,13],[21,14],[37,32],[22,17]],
};
const cuts = {
  Brasa: ['   #####  ', ' ##+++**# ', '#++**++++#', '##++#++#+#', ' #+# #+# #', '  #   #   '],
  Tiza:  ['  ##  ##  ', ' #++##++# ', '#+**++**+#', '#++#++#++#', ' ## ## ## '],
  Muro:  ['    # #   ', '  #+#+#   ', ' #+*+*+#  ', ' #+++++#  ', '  #####   '],
};
const curls = [' ## ##    ', '#++#*+#   ', '#*+++#    ', ' ## #     '];

function tint(data: Uint8ClampedArray, offset: number, rgb: number) {
  data[offset] = rgb >> 16;
  data[offset + 1] = (rgb >> 8) & 255;
  data[offset + 2] = rgb & 255;
}

function style(data: Uint8ClampedArray, hero: Hero, outfit: number, alternate: boolean) {
  if (outfit) {
    for (let i = 0; i < data.length; i += 4) {
      const shade = fabric[hero === 'Maix' ? 'Tiza' : hero].indexOf(data[i] << 16 | data[i + 1] << 8 | data[i + 2]);
      if (shade >= 0) tint(data, i, palettes[outfit][shade]);
    }
  }
  if (!alternate && hero !== 'Muro') return;
  if (hero === 'Maix') {
    // Radio mast on the helmet; the downed pose is rotated.
    crowns.Tiza.forEach(([x,y], frame) => {
      for (let i=0; i<7; i++) {
        const px = frame % 4 * 48 + x + (frame === 14 ? i - 1 : -5);
        const py = (frame >> 2) * 48 + y + (frame === 14 ? -5 : 1 - i);
        const offset = (py * 192 + px) * 4;
        tint(data, offset, i === 6 ? 0x82ffbf : 0x467393);
        data[offset + 3] = 255;
      }
    });
    return;
  }
  const stamp = alternate ? cuts[hero] : curls;
  const colors = hero === 'Muro' ? [0x100f23, 0x98b8d4, 0xedffff]
    : hero === 'Tiza' ? [0x301548, 0xc859ff, 0xffbcfa] : [0x621838, 0xff5141, 0xffba52];
  crowns[hero].forEach(([x, y], frame) => {
    stamp.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const shade = '#+*'.indexOf(row[i]);
        if (shade < 0) continue;
        const dx = i - (alternate ? 2 : 4), dy = j - 1;
        const px = frame % 4 * 48 + x + (frame === 14 ? -dy : dx);
        const py = (frame >> 2) * 48 + y + (frame === 14 ? dx : dy);
        const offset = (py * 192 + px) * 4;
        if (data[offset + 3]) tint(data, offset, colors[shade]);
      }
    });
  });
}

export const rankCost = 3, weaponCost = 6, maxRank = 3;
type Slot = 'weapon' | 'clothing' | 'armor';
type Action = 'buy' | 'upgrade' | 'equip' | 'color';
type Piece = { id: string, slot: Slot, name: string, price: number };
const guns = ['Pulso', 'Abanico', 'Láser', 'Llama', 'Cohete', 'Pulso gemelo', 'Láser pesado'];
const special = ['weapon0', 'weapon5', 'weapon6']; // Legacy Forge loadout indices.
export const pieces: Piece[] = [
  ...guns.map((name, i) => ({ id: `weapon${i}`, slot: 'weapon' as const, name, price: i < 5 ? 0 : weaponCost })),
  ...clothes.map((name, i) => ({ id: `clothing${i}`, slot: 'clothing' as const, name, price: i === 2 ? 1 : 0 })),
  { id: 'armor0', slot: 'armor', name: 'Ligera', price: 0 },
  { id: 'armor1', slot: 'armor', name: 'Blindada', price: 3 },
  { id: 'armor2', slot: 'armor', name: 'Titán', price: 6 },
];
const pieceMaxRank = 4;
function validColor(color: unknown): color is number {
  return typeof color === 'number' && Number.isInteger(color) && color >= 0 && color <= 5;
}

const stats = ['armor', 'power', 'skill'] as const;
type Stat = typeof stats[number];

export class Wardrobe {
  private missions = new Map<string, number>();
  private coins = 0;
  private ranks = { armor: 0, power: 0, skill: 0 };
  private weapons = new Set<number>();
  private selected = { weapon: 'weapon0', clothing: 'clothing0', armor: 'armor0' };
  private purchases = new Set<string>();
  private pieceRanks = new Map<string, number>();
  private colors = new Map<string, number>();
  private rescues = new Set<string>();
  private owned = new Set<Hero>();
  private looks = {
    Brasa: { outfit: 0, alternate: false }, Tiza: { outfit: 0, alternate: false },
    Muro: { outfit: 0, alternate: false }, Maix: { outfit: 0, alternate: false },
  };
  private cache = new Map<Hero, { original: CanvasImageSource, canvas: HTMLCanvasElement }>();
  private refresh?: () => void;
  private last: string | null = null; // The record this tab last read or wrote.
  private pending: (() => unknown)[] = []; // Changes storage has not accepted yet.

  constructor() { this.sync(); }

  // Adopt what another tab saved, then repeat this tab's unsaved changes on top.
  // Returns whether storage could be read: writing blind could erase its credits.
  private sync(): boolean {
    let raw: string | null;
    try { raw = localStorage.getItem(key) ?? null; } catch { return false; }
    if (raw === null || raw === this.last) return true;
    try {
      const saved = JSON.parse(raw);
      if (!Array.isArray(saved?.rescues)) return true;
      this.last = raw;
      this.load(saved);
      for (const change of this.pending) change();
    } catch { /* Corrupt: the next save replaces it. */ }
    return true;
  }

  // Changes re-check credits and ownership, so they can be repeated safely.
  private commit<T>(change: () => T): T {
    const readable = this.sync();
    const result = change();
    if (result) {
      this.pending.push(change);
      if (readable) this.save();
      this.refresh?.();
    }
    return result;
  }

  private load(saved: any) {
    for (const store of [this.missions, this.weapons, this.purchases, this.pieceRanks, this.colors,
      this.rescues, this.owned, this.cache]) store.clear();
    this.coins = 0;
    this.ranks = { armor: 0, power: 0, skill: 0 };
    this.selected = { weapon: 'weapon0', clothing: 'clothing0', armor: 'armor0' };
    for (const hero of heroes) Object.assign(this.looks[hero], { outfit: 0, alternate: false });
    try {
      for (const id of saved.rescues) if (typeof id === 'string' && id) this.rescues.add(id);
      for (const [id, amount] of Object.entries(saved.missions ?? {})) {
        if (typeof amount === 'number') this.recordMission(id, amount);
      }
      if (this.canEarn(saved.coins)) this.coins = saved.coins;
      for (const hero of heroes) {
        if (this.credits && Array.isArray(saved.owned) && saved.owned.includes(hero)) this.owned.add(hero);

      }
      for (const stat of stats) {
        const rank = saved.ranks?.[stat];
        if (Number.isInteger(rank) && rank > 0 && rank <= maxRank && this.credits >= rank * rankCost) {
          this.ranks[stat] = rank;
        }
      }
      for (const id of [1, 2]) {
        if (Array.isArray(saved.weapons) && saved.weapons.includes(id) && this.credits >= weaponCost) this.weapons.add(id);
      }
      if (this.weapons.has(saved.weapon)) this.selected.weapon = special[saved.weapon];
      for (const { id, slot, price } of pieces) {
        if (slot !== 'weapon' && price && Array.isArray(saved.purchases) && saved.purchases.includes(id)
          && this.credits >= price) this.purchases.add(id);
        if (!this.owns(id)) continue;
        if (saved.selected?.[slot] === id) this.selected[slot] = id;
        const level = saved.pieceRanks?.[id];
        if (Number.isInteger(level) && level > 0 && level <= pieceMaxRank && this.credits >= level) {
          this.pieceRanks.set(id, level);
        }
        const color = saved.colors?.[id];
        if (validColor(color)) this.colors.set(id, color);
      }
      for (const hero of heroes) {
        const look = saved.looks?.[hero];
        if (look?.outfit === 1 || (look?.outfit === 2 && (this.owned.has(hero) || this.purchases.has('clothing2')))) {
          this.looks[hero].outfit = look.outfit;
        }
        this.looks[hero].alternate = look?.alternate === true;
      }
    } catch { /* Storage may be unavailable or corrupt. */ }
  }

  private get earnings() {
    let total = this.rescues.size + this.coins;
    for (const amount of this.missions.values()) total += amount;
    return total;
  }

  get credits() {
    const { armor, power, skill } = this.ranks;
    let balance = this.earnings - this.owned.size - (armor + power + skill) * rankCost - this.weapons.size * weaponCost;
    for (const { id, price } of pieces) if (this.purchases.has(id)) balance -= price;
    for (const level of this.pieceRanks.values()) balance -= level;
    return balance;
  }

  private canEarn(amount: number) {
    return Number.isSafeInteger(amount) && amount > 0 && Number.isSafeInteger(this.earnings + amount);
  }

  collectCoins(amount: number) {
    this.commit(() => {
      if (!this.canEarn(amount)) return false;
      this.coins += amount;
      return true;
    });
  }

  private recordMission(id: string, amount: number) {
    if (typeof id !== 'string' || !id.trim() || this.missions.has(id) || !this.canEarn(amount)) return false;
    this.missions.set(id, amount);
    return true;
  }

  reward(id: string, amount: number) {
    return this.commit(() => this.recordMission(id, amount)) ? amount : 0;
  }

  get loadout() { return { ...this.ranks, weapon: Math.max(0, special.indexOf(this.selected.weapon)) }; }

  equipped(slot: Slot) { return this.selected[slot]; }
  rank(id: string) { return this.pieceRanks.get(id) ?? 0; }
  tint(id: string) { return this.colors.get(id) ?? 0; }

  owns(id: string) {
    const piece = pieces.find(p => p.id === id);
    if (!piece) return false;
    if (!piece.price) return true;
    if (piece.slot === 'weapon') return this.ownsWeapon(special.indexOf(id));
    return this.purchases.has(id) || (id === 'clothing2' && this.owned.size > 0);
  }

  private purchase(piece: Piece) {
    if (this.owns(piece.id) || this.credits < piece.price) return false;
    if (piece.slot === 'weapon') this.weapons.add(special.indexOf(piece.id));
    else this.purchases.add(piece.id);
    return true;
  }

  customize(id: string, action: Action, color?: number) {
    return this.commit(() => this.apply(id, action, color));
  }

  private apply(id: string, action: Action, color?: number) {
    const piece = pieces.find(p => p.id === id);
    if (!piece) return false;
    if (action === 'buy') {
      if (!this.purchase(piece)) return false;
    } else if (!this.owns(id)) return false;
    else if (action === 'equip') this.selected[piece.slot] = id;
    else if (action === 'upgrade') {
      if (this.rank(id) >= pieceMaxRank || this.credits < 1) return false;
      this.pieceRanks.set(id, this.rank(id) + 1);
    } else if (action === 'color' && validColor(color)) this.colors.set(id, color);
    else return false;
    return true;
  }

  upgrade(stat: Stat) {
    this.commit(() => {
      if (!stats.includes(stat) || this.ranks[stat] >= maxRank || this.credits < rankCost) return false;
      this.ranks[stat]++;
      return true;
    });
  }

  ownsWeapon(id: number) { return id === 0 || this.weapons.has(id); }

  selectWeapon(id: number) {
    this.commit(() => {
      if (!Number.isInteger(id) || !special[id] || this.selected.weapon === special[id]) return false;
      const piece = pieces.find(p => p.id === special[id])!;
      if (!this.ownsWeapon(id) && !this.purchase(piece)) return false;
      return this.apply(piece.id, 'equip');
    });
  }

  appearance(hero: Hero) { return { ...this.looks[hero] }; }

  private save() {
    try {
      const raw = JSON.stringify({
        rescues: [...this.rescues], coins: this.coins, owned: [...this.owned], looks: this.looks,
        missions: Object.fromEntries(this.missions), ranks: this.ranks, weapons: [...this.weapons], weapon: this.loadout.weapon,
        selected: this.selected, purchases: [...this.purchases],
        pieceRanks: Object.fromEntries(this.pieceRanks), colors: Object.fromEntries(this.colors),
      });
      localStorage.setItem(key, raw);
      this.last = raw;
      this.pending = [];
    } catch { /* Keep playing with session-only changes. */ }
  }

  earn(id: string) {
    this.commit(() => {
      if (!id || this.rescues.has(id) || !this.canEarn(1)) return false;
      this.rescues.add(id);
      return true;
    });
  }

  mount(container: HTMLElement, hero: Hero, onChange: () => void) {
    const doc = container.ownerDocument;
    const look = this.looks[hero];
    let selected = look.outfit;
    const options = doc.createElement('div');
    const checkout = doc.createElement('div');
    const outfit = doc.createElement('button');
    const cut = doc.createElement('button');
    const action = doc.createElement('button');
    outfit.type = cut.type = action.type = 'button';
    const status = doc.createElement('span');
    status.role = 'status';
    options.append(outfit, cut);
    checkout.append(action, status);
    container.replaceChildren(options, checkout);
    const locked = () => selected === 2 && !this.owned.has(hero) && !this.purchases.has('clothing2');
    const refresh = this.refresh = () => {
      outfit.textContent = `Ropa: ${clothes[selected]} ›`;
      cut.textContent = `${hero === 'Maix' ? 'Casco' : 'Pelo'}: ${hair[hero][Number(look.alternate)]} ›`;
      action.disabled = selected === look.outfit || (locked() && !this.credits);
      action.textContent = locked() ? 'Comprar · 1' : selected === look.outfit ? 'En uso' : 'Equipar';
      status.textContent = ` Créditos: ${this.credits}` + (locked() && !this.credits ? ' · Rescata a alguien' : '');
    };
    const apply = (change: () => boolean) => {
      if (!this.commit(change)) return refresh();
      this.cache.delete(hero);
      onChange();
    };
    outfit.onclick = () => { selected = (selected + 1) % clothes.length; refresh(); };
    cut.onclick = () => {
      const alternate = !look.alternate;
      apply(() => { look.alternate = alternate; return true; });
    };
    action.onclick = () => {
      const wanted = selected;
      apply(() => {
        if (wanted === look.outfit) return false;
        if (wanted === 2 && !this.owned.has(hero) && !this.purchases.has('clothing2')) {
          if (!this.credits) return false;
          this.owned.add(hero);
        }
        look.outfit = wanted;
        return true;
      });
    };
    refresh();
  }

  sheet(hero: Hero, original: CanvasImageSource): HTMLCanvasElement {
    const cached = this.cache.get(hero);
    if (cached?.original === original) return cached.canvas;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 192;
    const c = canvas.getContext('2d')!;
    c.drawImage(original, 0, 0);
    const pixels = c.getImageData(0, 0, 192, 192);
    const look = this.looks[hero];
    style(pixels.data, hero, look.outfit, look.alternate);
    c.putImageData(pixels, 0, 0);
    this.cache.set(hero, { original, canvas });
    return canvas;
  }
}

export function equipped(w: Wardrobe, slot: Slot) { return w.equipped(slot); }
export function rank(w: Wardrobe, id: string) { return w.rank(id); }
export function owns(w: Wardrobe, id: string) { return w.owns(id); }
function pieceTint(w: Wardrobe, id: string) { return w.tint(id); }
export { pieceTint as tint };
export function customize(w: Wardrobe, id: string, action: Action, color?: number) {
  return w.customize(id, action, color);
}
