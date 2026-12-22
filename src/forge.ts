import { maxRank, rankCost, weaponCost, type Wardrobe } from './wardrobe.ts';

export function reward(wardrobe: Wardrobe, key: string, amount: number): number {
  return wardrobe.reward(key, amount);
}

export function loadout(wardrobe: Wardrobe): { armor: number, power: number, skill: number, weapon: number } {
  return wardrobe.loadout;
}

export function openForge(wardrobe: Wardrobe): void {
  const dialog = document.createElement('dialog');
  dialog.className = 'forge';
  dialog.setAttribute('aria-labelledby', 'forge-title');
  dialog.innerHTML = `
    <header><h2 id="forge-title">Forja</h2><button type="button">Cerrar</button></header>
    <p>Ganás créditos al rescatar civiles y completar cada misión por primera vez. El vestuario usa el mismo saldo.</p>
    <div role="status"></div>
    <h3>Mejoras permanentes</h3><section></section>
    <h3>Armas especiales</h3>
    <p>La compra equipa el arma. Volvé al arsenal básico gratis para quitarla.</p>
    <section></section>`;
  const close = dialog.querySelector('button')!;
  close.onclick = () => dialog.close();
  dialog.onclose = () => dialog.remove();
  const status = dialog.querySelector('[role=status]')!;
  const [upgrades, arsenal] = dialog.querySelectorAll('section');
  const updates: (() => void)[] = [];
  function refresh(message = '') {
    status.textContent = `${message}Créditos: ${wardrobe.credits}`;
    for (const update of updates) update();
  }
  function card(section: HTMLElement, name: string) {
    const button = document.createElement('button');
    button.type = 'button';
    const label = document.createElement('strong');
    label.textContent = name;
    const action = document.createElement('span');
    button.append(label, action);
    section.append(button);
    return { button, action };
  }
  const names = { armor: 'Armadura', power: 'Potencia', skill: 'Habilidad' };
  for (const stat of ['armor', 'power', 'skill'] as const) {
    const { button, action } = card(upgrades, names[stat]);
    updates.push(() => {
      const rank = loadout(wardrobe)[stat];
      const cost = rank === maxRank ? 'Máximo' : `Mejorar · ${rankCost}`;
      action.textContent = `${rank}/${maxRank} · ${cost}`;
      button.disabled = rank === maxRank || wardrobe.credits < rankCost;
    });
    button.onclick = () => {
      wardrobe.upgrade(stat);
      refresh(`${names[stat]}: rango ${loadout(wardrobe)[stat]}. `);
      if (button.disabled) close.focus({ preventScroll: true });
    };
  }
  ['Arsenal básico', 'Pulso gemelo', 'Láser pesado'].forEach((name, id) => {
    const { button, action } = card(arsenal, name);
    updates.push(() => {
      const active = loadout(wardrobe).weapon === id;
      const owned = wardrobe.ownsWeapon(id);
      action.textContent = active ? 'En uso' : owned ? 'Equipar gratis' : `Comprar · ${weaponCost}`;
      button.setAttribute('aria-pressed', String(active));
      button.disabled = !owned && wardrobe.credits < weaponCost;
    });
    button.onclick = () => {
      wardrobe.selectWeapon(id);
      refresh(`${name} en uso. `);
    };
  });
  refresh();
  document.body.append(dialog);
  dialog.showModal();
}
