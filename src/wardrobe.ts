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
const stats = ['armor', 'power', 'skill'] as const;
type Stat = typeof stats[number];

export class Wardrobe {
  private missions = new Map<string, number>();
  private ranks = { armor: 0, power: 0, skill: 0 };
  private weapons = new Set<number>();
  private weapon = 0;
  private rescues = new Set<string>();
  private owned = new Set<Hero>();
  private looks = {
    Brasa: { outfit: 0, alternate: false }, Tiza: { outfit: 0, alternate: false },
    Muro: { outfit: 0, alternate: false }, Maix: { outfit: 0, alternate: false },
  };
  private cache = new Map<Hero, { original: CanvasImageSource, canvas: HTMLCanvasElement }>();
  private refresh?: () => void;

  constructor() {
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? 'null');
      if (!Array.isArray(saved?.rescues)) return;
      for (const id of saved.rescues) if (typeof id === 'string' && id) this.rescues.add(id);
      for (const [id, amount] of Object.entries(saved.missions ?? {})) {
        if (typeof amount === 'number') this.recordMission(id, amount);
      }
      for (const hero of heroes) {
        if (this.credits && Array.isArray(saved.owned) && saved.owned.includes(hero)) this.owned.add(hero);
        const look = saved.looks?.[hero];
        if (look?.outfit === 1 || (look?.outfit === 2 && this.owned.has(hero))) this.looks[hero].outfit = look.outfit;
        this.looks[hero].alternate = look?.alternate === true;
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
      if (this.weapons.has(saved.weapon)) this.weapon = saved.weapon;
    } catch { /* Storage may be unavailable or corrupt. */ }
  }

  private get earnings() {
    let total = this.rescues.size;
    for (const amount of this.missions.values()) total += amount;
    return total;
  }

  get credits() {
    const { armor, power, skill } = this.ranks;
    return this.earnings - this.owned.size - (armor + power + skill) * rankCost - this.weapons.size * weaponCost;
  }

  private recordMission(id: string, amount: number) {
    if (typeof id !== 'string' || !id.trim() || this.missions.has(id) || !Number.isSafeInteger(amount)
      || amount <= 0 || !Number.isSafeInteger(this.earnings + amount)) return false;
    this.missions.set(id, amount);
    return true;
  }

  reward(id: string, amount: number) {
    if (!this.recordMission(id, amount)) return 0;
    this.save();
    return amount;
  }

  get loadout() { return { ...this.ranks, weapon: this.weapon }; }

  upgrade(stat: Stat) {
    if (!stats.includes(stat) || this.ranks[stat] >= maxRank || this.credits < rankCost) return;
    this.ranks[stat]++;
    this.save();
  }

  ownsWeapon(id: number) { return id === 0 || this.weapons.has(id); }

  selectWeapon(id: number) {
    if (id === this.weapon) return;
    if (!this.ownsWeapon(id)) {
      if ((id !== 1 && id !== 2) || this.credits < weaponCost) return;
      this.weapons.add(id);
    }
    this.weapon = id;
    this.save();
  }

  appearance(hero: Hero) { return { ...this.looks[hero] }; }

  private save() {
    try {
      localStorage.setItem(key, JSON.stringify({
        rescues: [...this.rescues], owned: [...this.owned], looks: this.looks,
        missions: Object.fromEntries(this.missions), ranks: this.ranks, weapons: [...this.weapons], weapon: this.weapon,
      }));
    } catch { /* Keep playing with session-only changes. */ }
    this.refresh?.();
  }

  earn(id: string) {
    if (!id || this.rescues.has(id)) return;
    this.rescues.add(id);
    this.save();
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
    const locked = () => selected === 2 && !this.owned.has(hero);
    const refresh = this.refresh = () => {
      outfit.textContent = `Ropa: ${clothes[selected]} ›`;
      cut.textContent = `${hero === 'Maix' ? 'Casco' : 'Pelo'}: ${hair[hero][Number(look.alternate)]} ›`;
      action.disabled = selected === look.outfit || (locked() && !this.credits);
      action.textContent = locked() ? 'Comprar · 1' : selected === look.outfit ? 'En uso' : 'Equipar';
      status.textContent = ` Créditos: ${this.credits}` + (locked() && !this.credits ? ' · Rescata a alguien' : '');
    };
    const apply = () => {
      this.cache.delete(hero);
      this.save();
      onChange();
    };
    outfit.onclick = () => { selected = (selected + 1) % clothes.length; refresh(); };
    cut.onclick = () => { look.alternate = !look.alternate; apply(); };
    action.onclick = () => {
      if (selected === look.outfit) return;
      if (locked()) {
        if (!this.credits) return;
        this.owned.add(hero);
      }
      look.outfit = selected;
      apply();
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
