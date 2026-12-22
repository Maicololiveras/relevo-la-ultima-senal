import { pieces, equipped, rank, tint, customize, owns } from './wardrobe.ts';
import { colors, drawPiece, drawSuit } from './equipmentArt.ts';
import { runSpeed } from './physics.ts';
import { boosted, lightRank, perks, plates, shieldTicks } from './kit.ts';
import { shotDamage, guns } from './weapons.ts';
import { getHeroSheet } from './animation.ts';
import type { Hero } from './game.ts';
import { maxRank, rankCost, type Wardrobe } from './wardrobe.ts';

export function reward(wardrobe: Wardrobe, key: string, amount: number): number {
  return wardrobe.reward(key, amount);
}

export function loadout(wardrobe: Wardrobe): { armor: number, power: number, skill: number, weapon: number } {
  return wardrobe.loadout;
}

export function openForge(wardrobe: Wardrobe, hero:Hero): void {
  const dialog = document.createElement('dialog');
  dialog.className = 'forge';
  dialog.setAttribute('aria-labelledby', 'forge-title');
  dialog.innerHTML = `
    <header><h2 id="forge-title">Forja</h2><button type="button">Cerrar</button></header>
    <div role="status"></div>
    <nav aria-label="Equipo"></nav>
    <div class="bench">
      <div class="rack"></div>
      <article>
        <canvas width="144" height="64" aria-label="Vista previa animada"></canvas>
        <h3></h3><div class="swatches"></div>
        <div class="comparison" aria-live="polite"></div>
        <div class="trade"><button></button><button></button></div>
      </article>
    </div>
    <h3>Mejoras generales</h3><section></section>
    <p>Recogé monedas y rescatá civiles para ganar créditos. Cada mejora individual suma un 5 % de la base, hasta el 20 %.</p>`;
  const close = dialog.querySelector('button')!;
  close.onclick = () => dialog.close();
  dialog.onclose = () => dialog.remove();
  const status = dialog.querySelector('[role=status]')!;
  const [upgrades] = dialog.querySelectorAll('section');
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
  updates.push(mountBench(dialog,wardrobe,hero,refresh));
  refresh();
  document.body.append(dialog);
  dialog.showModal();
}

function mountBench(dialog:HTMLDialogElement,w:Wardrobe,hero:Hero,refresh:(msg?:string)=>void) {
  const nav=dialog.querySelector('nav')!;
  const rack=dialog.querySelector<HTMLElement>('.rack')!;
  const details=dialog.querySelector<HTMLElement>('.comparison')!;
  const palette=dialog.querySelector<HTMLElement>('.swatches')!;
  const [trade,upgrade]=dialog.querySelectorAll<HTMLButtonElement>('.trade button');
  const ctx=dialog.querySelector('canvas')!.getContext('2d')!;
  ctx.imageSmoothingEnabled=false;
  const sheet=w.sheet(hero,getHeroSheet(hero));
  let piece=pieces[0], color=0;
  const tabs={weapon:'Armas',clothing:'Ropa',armor:'Armaduras'};
  for(const slot of ['weapon','clothing','armor'] as const) {
    const tab=document.createElement('button');
    tab.textContent=tabs[slot];
    nav.append(tab);
    tab.onclick=()=>{
      for(const b of nav.children)b.setAttribute('aria-pressed',String(b===tab));
      rack.replaceChildren();
      for(const item of pieces.filter(p=>p.slot===slot)) {
        const row=document.createElement('button');
        row.dataset.id=item.id;
        row.textContent=item.name;
        row.onclick=()=>{
          piece=item;
          color=tint(w,item.id);
          refresh();
        };
        rack.append(row);
        if(item.id===equipped(w,slot))row.click();
      }
      describe();
    };
  }
  colors.forEach((value,i)=>{
    const swatch=document.createElement('button');
    swatch.style.setProperty('--tint',value);
    swatch.setAttribute('aria-label',['Original','Cian','Carmesí','Oro','Jade','Violeta'][i]);
    swatch.onclick=()=>{
      color=i;
      if(owns(w,piece.id)) customize(w,piece.id,'color',i);
      describe();
    };
    palette.append(swatch);
  });
  function stats(id:string,r:number) {
    if(id.startsWith('clothing'))return boosted(runSpeed[hero],r+lightRank(Number(equipped(w,'armor').at(-1))))*60;
    if(id.startsWith('armor'))return shieldTicks(r)/60;
    return shotDamage(Number(id.at(-1)),w.loadout.power,r);
  }
  function describe() {
    const {id,name,price,slot}=piece;
    const r=rank(w,id), active=equipped(w,slot), owned=owns(w,id);
    for(const row of rack.querySelectorAll('button')) {
      row.setAttribute('aria-pressed',String(row.dataset.id===id));
      row.classList.toggle('worn',row.dataset.id===active);
    }
    Array.from(palette.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(color===i)));
    dialog.querySelector('article h3')!.textContent=name+' · +'+5*r+' %';
    const unit={weapon:'Daño por proyectil',clothing:'Carrera · px/s',armor:'Protección tras impacto · s'}[slot];
    const format=(n:number)=>Number(n.toFixed(2)).toLocaleString('es-CO');
    const row=(label:string,value:string)=>{
      const line=document.createElement('div');
      const amount=document.createElement('strong');
      amount.textContent=value;
      line.append(label,amount);
      details.append(line);
    };
    details.replaceChildren();
    if(perks[id])row('Ventaja propia',perks[id]);
    row(unit,format(stats(id,r)));
    if(active!==id)row('Al equipar',format(stats(active,rank(w,active)))+' → '+format(stats(id,r)));
    if(r<4)row('Próximo rango · +'+5*(r+1)+' %',format(stats(id,r))+' → '+format(stats(id,r+1)));
    if(slot==='weapon'){
      const i=Number(id.at(-1));
      row('Proyectiles por disparo',String(i===5?2:i===1?5:1));
      row('Disparos/s',format(60/guns[i===5?0:i===6?2:i].delay));
      row('Potencia general incluida','+'+20*w.loadout.power+' %');
      const shots=i===5?2:i===1?5:1;
      row('Daño por segundo',format(stats(id,r)*shots*60/guns[i===5?0:i===6?2:i].delay));
    } else if(slot==='armor')row('Golpes absorbidos por misión',String(w.loadout.armor+plates(Number(id.at(-1)))));
    trade.textContent=active===id?'En uso':owned?'Equipar':'Comprar · '+price+' ◈';
    trade.disabled=active===id || !owned && w.credits<price;
    upgrade.textContent=r===4?'Máximo · 20 %':'Mejorar · 1 ◈';
    upgrade.disabled=!owned || r===4 || w.credits<1;
  }
  trade.onclick=()=>{
    if(!owns(w,piece.id) && !customize(w,piece.id,'buy'))return;
    customize(w,piece.id,'equip');
    customize(w,piece.id,'color',color);
    refresh(piece.name+' en uso. ');
  };
  upgrade.onclick=()=>{
    customize(w,piece.id,'upgrade');
    refresh();
  };
  nav.querySelector('button')!.click();
  function preview(now:number) {
    if(!dialog.open)return;
    const t=matchMedia('(prefers-reduced-motion: reduce)').matches?0:Math.floor(now*.06);
    ctx.clearRect(0,0,144,64);
    ctx.save();
    ctx.translate(40,54);
    ctx.drawImage(sheet,((t>>5)%2)*48,0,48,48,-24,-44,48,48);
    const outfit=piece.slot==='clothing'?piece.id:equipped(w,'clothing');
    const armor=piece.slot==='armor'?piece.id:equipped(w,'armor');
    drawSuit(ctx,Number(outfit.at(-1)),Number(armor.at(-1)),piece.id===outfit?color:tint(w,outfit),
      piece.id===armor?color:tint(w,armor),t,false);
    ctx.translate(61,-22);
    ctx.scale(1.6,1.6);
    drawPiece(ctx,piece.id,color,rank(w,piece.id),t);
    ctx.restore();
    requestAnimationFrame(preview);
  }
  requestAnimationFrame(preview);
  return describe;
}
