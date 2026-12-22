import { hero } from './animation.ts';
import { clock } from './clock.ts';
import type { Game } from './game.ts';
import { createReveal, createScene, crew, type Look, type Scene } from './intros.ts';
import { drawWorld } from './render.ts';
import { reply } from './replies.ts';
import { awakening, createFinale, createOpening, type Finale } from './saga.ts';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let shade: HTMLCanvasElement | undefined;

export function paint(c: CanvasRenderingContext2D, scene: Scene, look: Look, t: number, still: boolean) {
  const g = look.world ?? scene.g;
  const x = Math.max(0, Math.min(g.width - 384, look.x));
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.imageSmoothingEnabled = false;
  c.save();
  if (look.zoom && look.zoom !== 1 && !still) {
    const [fx, fy] = look.focus ?? [192, 108];
    c.translate(192, 108);
    c.scale(look.zoom, look.zoom);
    // Never look past the edges of the picture.
    const w = 192 / look.zoom, h = 108 / look.zoom;
    c.translate(-Math.max(w, Math.min(384 - w, fx)), -Math.max(h, Math.min(216 - h, fy)));
  }
  if (look.shake && !still) c.translate(Math.round(Math.sin(t * 2.3) * look.shake), Math.round(Math.cos(t * 1.9) * look.shake * .6));
  if (look.paint) look.paint(c);
  else drawWorld(c, g, x);
  look.before?.(c);
  const { clones, extras } = crew();
  c.save();
  c.translate(-Math.round(x), 0);
  for (const { hero: name, player } of extras) hero(c, { ...g, hero: name, player });
  for (const player of clones) hero(c, { ...g, player });
  // The outline of a boss is drawn over the scenery but behind the team.
  if (look.before) for (const a of g.partner ? [g, g.partner] : [g]) hero(c, { ...g, ...a });
  c.restore();
  if (look.dark) {
    shade ??= Object.assign(document.createElement('canvas'), { width: 384, height: 216 });
    const s = shade.getContext('2d')!;
    s.globalCompositeOperation = 'source-over';
    s.clearRect(0, 0, 384, 216);
    s.fillStyle = `rgba(3,5,16,${look.dark})`;
    s.fillRect(0, 0, 384, 216);
    s.globalCompositeOperation = 'destination-out';
    for (const [lx, ly, r] of look.lamps ?? []) {
      const glow = s.createRadialGradient(lx - x, ly, r * .35, lx - x, ly, r);
      glow.addColorStop(0, '#000');
      glow.addColorStop(1, '#0000');
      s.fillStyle = glow;
      s.fillRect(0, 0, 384, 216);
    }
    c.drawImage(shade, 0, 0);
  }
  if (look.tint) { c.fillStyle = look.tint; c.fillRect(0, 0, 384, 216); }
  look.over?.(c);
  c.restore();
  if (look.flash && !still) { c.fillStyle = `rgba(255,255,255,${look.flash})`; c.fillRect(0, 0, 384, 216); }
}

function present(panel: HTMLElement, scene: Scene, html: string, frame: (t: number) => void, end: () => void) {
  const node = document.createElement('div');
  node.className = 'br-scene br-' + scene.place;
  node.style.setProperty('--light', scene.light);
  node.innerHTML = '<canvas width="384" height="216" aria-hidden="true"></canvas>' + html;
  const c = node.querySelector('canvas')!.getContext('2d')!;
  const skip = node.querySelector('button')!;
  const still = calm();
  let t = 0, done = false;
  const finish = () => {
    if (done || node.parentNode !== panel) return;
    done = true;
    panel.replaceChildren();
    panel.classList.remove('cinema', 'briefing');
    end();
  };
  const advance = clock(() => {
    if (done) return;
    const look = scene.tick(t);
    paint(c, scene, look, t, still);
    frame(t);
    if (++t >= scene.length) finish();
  });
  // Browsers stop these frames in the background, and an open dialog holds the scene.
  const loop = (now: number) => {
    if (done || node.parentNode !== panel) return;
    advance(now, !document.querySelector('dialog[open]'));
    requestAnimationFrame(loop);
  };
  skip.onclick = finish;
  panel.classList.add('cinema', 'briefing');
  panel.replaceChildren(node);
  skip.focus({ preventScroll: true });
  requestAnimationFrame(loop);
  return node;
}

export function briefing(panel: HTMLElement, game: Game, say: (line: string) => void, complete: () => void): void {
  const scene = createScene(game);
  const answer = reply(game.hero, game.stage);
  const lines = [...scene.lines, answer];
  let shown = -1;
  const node = present(panel, scene, `
    <div class="br-title"><span>SECTOR ${String(game.stage).padStart(2, '0')} / 10</span><h2>${scene.title}</h2></div>
    <p aria-live="polite"></p>
    <button type="button">Saltar ▶</button>`, t => {
    const i = Math.min(lines.length - 1, Math.floor(t / scene.length * lines.length));
    if (i === shown) return;
    shown = i;
    caption.textContent = (i === 2 ? game.hero + ': ' : '') + lines[i];
    if (i === 2) {
      node.classList.add('br-answer');
      say(answer);
    }
  }, complete);
  const caption = node.querySelector('p')!;
}

// Four acts around the awakening film. "Siguiente" moves on; "Omitir" leaves.
export function prologue(panel: HTMLElement, game: Game, volume: () => number, say: (hero: string, line: string) => void, complete: () => void): void {
  const acts = createOpening(game);
  const buttons = `<div class="br-actions"><button type="button">Siguiente →</button><button type="button" class="br-all">Omitir</button></div>`;
  let over = false;
  const all = (node: HTMLElement) => {
    node.querySelector<HTMLButtonElement>('.br-all')!.onclick = () => { over = true; node.querySelector('button')!.click(); };
  };
  const play = (i: number) => {
    if (over || i === acts.length) return complete();
    const act = acts[i];
    let spoken = false, shown = -1;
    const lines = [...act.lines, act.line!];
    const node = present(panel, act, `<div class="br-title"><span>${i === 3 ? 'SECTOR 01 / 10' : 'PRÓLOGO'}</span><h2>${act.title}</h2></div>
      <p aria-live="polite"></p>${buttons}`, t => {
      const line = Math.min(lines.length - 1, Math.floor(t / act.length * lines.length));
      if (line === shown) return;
      shown = line;
      const own = line === lines.length - 1;
      node.querySelector('p')!.textContent = (own && i === 3 ? act.speaker + ': ' : '') + lines[line];
      if (own && !spoken) { spoken = true; say(act.speaker!, act.line!); }
      node.classList.toggle('br-answer', own && i === 3);
    }, () => i === awakening.after && !over ? film(() => play(i + 1)) : play(i + 1));
    all(node);
  };
  function film(next: () => void) {
    if (calm()) return next();
    const node = document.createElement('div');
    node.className = 'br-scene br-film';
    node.innerHTML = `<video playsinline src="${awakening.file}" aria-label="Maix abre los ojos, mira sus manos y descubre al coloso"></video>
      <p aria-live="polite">${awakening.line}</p>${buttons}`;
    const clip = node.querySelector('video')!;
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      clip.pause();
      panel.replaceChildren();
      panel.classList.remove('cinema', 'briefing');
      next();
    };
    // Follow the volume dialog, and wait while it is open.
    const watch = () => {
      if (done) return;
      const hold = !!document.querySelector('dialog[open]');
      clip.volume = volume();
      if (hold !== clip.paused) hold ? clip.pause() : void clip.play().catch(error => {
        // Pausing for a dialog also rejects; only a browser block needs silence.
        if (error.name !== 'NotAllowedError') return;
        clip.muted = true;
        void clip.play().catch(finish);
      });
      requestAnimationFrame(watch);
    };
    clip.onended = clip.onerror = finish;
    node.querySelector('button')!.onclick = finish;
    all(node);
    panel.classList.add('cinema', 'briefing');
    panel.replaceChildren(node);
    node.querySelector('button')!.focus({ preventScroll: true });
    say('Maix', awakening.line);
    watch();
  }
  play(0);
}

export function finale(panel: HTMLElement, ending: Finale, game: Game, complete: () => void): void {
  const scene = createFinale(ending, game);
  let shown = -1;
  const node = present(panel, scene, `<div class="br-title"><span>FINAL</span><h2>${scene.title}</h2></div>
    <p aria-live="polite"></p><button type="button">Saltar ▶</button>`, t => {
    const i = Math.min(scene.lines.length - 1, Math.floor(t / scene.length * scene.lines.length));
    if (i !== shown) node.querySelector('p')!.textContent = scene.lines[shown = i];
  }, complete);
}

// Operations wait for the player: there is a goal to read.
export function reveal(panel: HTMLElement, game: Game, text: { title: string, story: string, objective: string }, complete: () => void): void {
  const node = present(panel, createReveal(game), `
    <div class="br-title"><span>OPERACIÓN ${String(game.operation).padStart(2, '0')} / 20</span><h2></h2><p class="br-story"></p></div>
    <p aria-live="polite"></p>
    <button type="button" class="primary">Desplegar ▶</button>`, () => {}, complete);
  node.classList.add('br-operation');
  node.querySelector('h2')!.textContent = text.title;
  node.querySelector('.br-story')!.textContent = text.story;
  node.querySelector(':scope > p')!.textContent = text.objective;
}
