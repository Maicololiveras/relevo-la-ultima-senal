import test from 'node:test';
import assert from 'node:assert/strict';
import { Wardrobe } from '../src/wardrobe.ts';

function storage(t) {
  const data = new Map();
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: key => data.get(key), setItem: (key, value) => data.set(key, value),
  }});
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else delete globalThis.localStorage;
  });
}

test('Forge purchase of Aurora carries over to selector and survives reload', t => {
  storage(t);
  const shop = new Wardrobe();
  shop.collectCoins(2);
  assert.ok(shop.customize('clothing2', 'buy'));
  const ui = menu(new Wardrobe(), 'Brasa');
  ui.click(/^Ropa/); ui.click(/^Ropa/);
  assert.ok(ui.find(/^Equipar/));
  ui.click(/^Equipar/);
  assert.equal(new Wardrobe().credits, 1);
  assert.equal(new Wardrobe().appearance('Brasa').outfit, 2);
});

function menu(shop, hero) {
  const doc = { createElement: () => ({children: [], append(...nodes) { this.children.push(...nodes); }}) };
  const panel = { ownerDocument: doc, replaceChildren(...rows) { this.rows = rows; } };
  let changes = 0;
  shop.mount(panel, hero, () => changes++);
  assert.equal(panel.rows.length, 2);
  const find = label => panel.rows.flatMap(row => row.children).find(node => label.test(node.textContent));
  return { find, click: label => find(label).onclick(), get changes() { return changes; } };
}

test('a rescue pays once across runs, including after spending the credit', t => {
  storage(t);
  const shop = new Wardrobe();
  const ui = menu(shop, 'Brasa');
  ui.click(/^Ropa/); ui.click(/^Ropa/);
  ui.click(/^Comprar/);
  assert.equal(shop.credits, 0);
  assert.equal(ui.changes, 0);
  assert.ok(ui.find(/rescata/i));
  assert.ok(menu(new Wardrobe(), 'Brasa').find(/Ropa: Base/));
  shop.earn('puente'); shop.earn('puente');
  assert.equal(shop.credits, 1);
  assert.ok(ui.find(/Créditos: 1/));
  ui.click(/^Comprar/);
  assert.equal(shop.credits, 0);
  assert.equal(ui.changes, 1);
  const next = new Wardrobe();
  next.earn('puente');
  assert.equal(next.credits, 0);
  const saved = menu(next, 'Brasa');
  assert.ok(saved.find(/Ropa: Aurora/));
  next.earn('túnel');
  saved.click(/^Ropa/); saved.click(/^Equipar/);
  saved.click(/^Ropa/); saved.click(/^Ropa/); saved.click(/^Equipar/);
  assert.equal(next.credits, 1);
  const other = menu(next, 'Muro');
  other.click(/^Ropa/); other.click(/^Ropa/); other.click(/^Comprar/);
  assert.equal(new Wardrobe().credits, 0);
});

test('sheet caches the styled source and keeps frame positions and alpha when changing looks', t => {
  storage(t);
  globalThis.document = { createElement() {
    let data;
    return { getContext: () => ({
      drawImage(source) { data = source.slice(); },
      getImageData() { return {data: data.slice()}; },
      putImageData(image) { data = image.data; },
      pixel(x, y) { return [...data.slice((192*y+x)*4, (192*y+x)*4+4)]; },
    }) };
  }};
  t.after(() => { delete globalThis.document; });
  const source = new Uint8ClampedArray(192*192*4);
  const yellow = [255,200,60,255], red = [195,49,69,255];
  for (let frame=0; frame<16; frame++) {
    source.set(yellow, ((48*(frame>>2)+24)*192+48*(frame%4)+20)*4);
  }
  source.set(red, (16*192+24)*4);
  const shop = new Wardrobe(), ui = menu(shop, 'Brasa');
  const base = shop.sheet('Brasa', source);
  assert.equal(base.width, 192); assert.equal(base.height, 192);
  assert.equal(base, shop.sheet('Brasa', source));
  ui.click(/^Ropa/); ui.click(/^Equipar/);
  const ocean = shop.sheet('Brasa', source);
  assert.notEqual(ocean, base);
  for (let frame=0; frame<16; frame++) {
    const x = 48*(frame%4)+20, y = 48*(frame>>2)+24;
    assert.deepEqual(base.getContext().pixel(x,y), yellow);
    assert.deepEqual(ocean.getContext().pixel(x,y), [22,141,217,255]);
  }
  assert.deepEqual(ocean.getContext().pixel(24,16), red);
  ui.click(/^Pelo/);
  const styled = shop.sheet('Brasa', source);
  assert.notEqual(styled, ocean);
  assert.notDeepEqual(styled.getContext().pixel(24,16), red);
  assert.deepEqual(styled.getContext().pixel(25,16), [0,0,0,0]);
  assert.notEqual(styled, shop.sheet('Brasa', source.slice()));
});

test('Maix: the closed helmet and outfit persist separately from hair styles', t => {
  storage(t);
  const ui = menu(new Wardrobe(), 'Maix');
  ui.click(/^Ropa/); ui.click(/^Equipar/); ui.click(/^Casco/);
  const shop = new Wardrobe();
  const saved = menu(shop, 'Maix');
  assert.ok(saved.find(/Casco: Antena/));
  assert.ok(saved.find(/Ropa: Océano/));
  assert.ok(menu(shop, 'Tiza').find(/Pelo: Corto/));
});

for (const hero of ['Brasa', 'Tiza', 'Muro']) {
  test(`${hero}: free outfit and hair persist independently of other heroes`, t => {
    storage(t);
    const shop = new Wardrobe();
    const ui = menu(shop, hero);
    const hair = ui.find(/^Pelo/).textContent;
    ui.click(/^Ropa/); ui.click(/^Equipar/); ui.click(/^Pelo/);
    assert.equal(ui.changes, 2);
    assert.equal(shop.credits, 0);
    const saved = menu(new Wardrobe(), hero);
    assert.ok(saved.find(/Ropa: Océano/));
    assert.notEqual(saved.find(/^Pelo/).textContent, hair);
    saved.click(/^Pelo/);
    assert.equal(saved.find(/^Pelo/).textContent, hair);
    assert.ok(menu(shop, hero === 'Muro' ? 'Tiza' : 'Muro').find(/Ropa: Base/));
  });
}
