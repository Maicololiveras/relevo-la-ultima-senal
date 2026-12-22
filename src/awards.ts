const badges = new Map([
  ['break', 'Demolición · Rompé una caja de suministros'],
  ['secret', 'Bajo el andén · Entrá en el nido'],
  ['Rescate', 'Nadie atrás · Evacuá a los 20 civiles'],
  ['Cuarentena', 'Protocolo gris · Sellá el andén'],
  ['Señal restaurada', 'Antídoto · Silenciá el nido'],
  ['konami', 'Frecuencia pirata · Encontrá el código clásico'],
]);

export class Awards {
  private unlocked = new Set<string>();
  constructor() {
    try {
      const data = JSON.parse(localStorage.getItem('relevo.awards') ?? '[]');
      if (Array.isArray(data)) this.unlocked = new Set(data.filter(key => badges.has(key)));
    } catch { /* Session only. */ }
  }
  get count() { return this.unlocked.size; }
  record(key: string) {
    if (!badges.has(key) || this.unlocked.has(key)) return false;
    this.unlocked.add(key);
    try { localStorage.setItem('relevo.awards', JSON.stringify([...this.unlocked])); } catch { /* Session only. */ }
    return true;
  }
  show(list: HTMLElement) {
    list.replaceChildren();
    for (const [key, label] of badges) {
      const line = document.createElement('li');
      line.textContent = (this.unlocked.has(key) ? '★ ' : '☆ ') + label;
      list.append(line);
    }
  }
}

// A tiny rescue cat rides the signal when the classic code is entered.
export function radioCat(ctx: CanvasRenderingContext2D, x: number, y: number, tick: number) {
  const colors = ['#161227', '#ffad42', '#ffedac', '#60fcd6'];
  const rows = [' 1     1 ', ' 11   11 ', ' 1111111 ', ' 1011101 ', ' 1220221 ', '  33333  ', '  11211  ', '  11211  '];
  ctx.save();
  ctx.translate(Math.round(x - 18), Math.round(y - 39 + Math.sin(tick / 9) * 2));
  ctx.fillStyle = '#ffad42';
  ctx.fillRect(-1, tick % 24 < 12 ? 4 : 6, 2, 4);
  ctx.fillRect(0, 7, 4, 1);
  rows.forEach((row, j) => [...row].forEach((cell, i) => {
    if (cell !== ' ') { ctx.fillStyle = colors[Number(cell)]; ctx.fillRect(i, j, 1, 1); }
  }));
  ctx.restore();
}
