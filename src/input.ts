const defaults = {
  left: 'KeyA', right: 'KeyD', run: 'ShiftLeft', jump: 'Space', down: 'KeyS', skill: 'KeyF', fire: 'KeyZ',
  upAim: 'ArrowUp', downAim: 'ArrowDown', leftAim: 'ArrowLeft', rightAim: 'ArrowRight',
};
type Action = keyof typeof defaults;
const actions = Object.keys(defaults) as Action[];
const labels: Record<Action,string> = {
  left: 'Caminar a la izquierda', right: 'Caminar a la derecha', run: 'Correr', jump: 'Saltar',
  down: 'Agacharse', skill: 'Habilidad', fire: 'Disparar', upAim: 'Apuntar arriba',
  downAim: 'Apuntar abajo', leftAim: 'Apuntar a la izquierda', rightAim: 'Apuntar a la derecha',
};
const names: Record<string,string> = {
  Space: 'Espacio', ShiftLeft: 'Mayús izq.', ShiftRight: 'Mayús der.',
  ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→',
};
const storageKey = 'relevo.controls';
const weaponKey = /^Digit[1-8]$/;

function load(view: Window): typeof defaults {
  try {
    const saved = JSON.parse(view.localStorage.getItem(storageKey) ?? 'null');
    const codes = actions.map(action => saved?.[action]);
    if (new Set(codes).size === actions.length && codes.every(code =>
      typeof code === 'string' && code && code !== 'Escape' && !weaponKey.test(code))) return saved;
  } catch { /* Storage may be unavailable or corrupt. */ }
  return defaults;
}

export class Controls {
  private enabled = false;
  private held = new Set<string>();
  private taps = new Set<string>();
  private bindings: typeof defaults;
  private doc: Document;
  private canvas?: HTMLCanvasElement;
  private mouse?: { id:number, x:number, y:number, held:boolean, pending:boolean };
  private capture?: (code: string) => void;

  constructor(canvas: HTMLCanvasElement, onPause: (reason: string) => void) {
    const doc = this.doc = canvas.ownerDocument;
    const view = doc.defaultView!;
    this.bindings = load(view);
    const pause = (reason: string) => {
      this.clear();
      if (this.active) onPause(reason);
    };
    view.addEventListener('blur', () => pause('La ventana perdió el foco'));
    doc.addEventListener('visibilitychange', () => { if (doc.hidden) pause('Juego en segundo plano'); });
    view.addEventListener('keyup', e => this.held.delete(e.code));
    view.addEventListener('keydown', e => {
      const code = e.code;
      if (this.capture) {
        e.preventDefault();
        if (code && !e.repeat) this.capture(code);
        return;
      }
      if (!this.active) return;
      if (code === 'Escape') {
        if (!e.repeat) pause('Tecla Esc');
        return;
      }
      if (!weaponKey.test(code) && !actions.some(a => this.bindings[a] === code)) return;
      e.preventDefault();
      if (e.repeat) return;
      this.held.add(code);
      this.taps.add(code);
    });

    if (typeof canvas.addEventListener !== 'function') return;
    this.canvas = canvas;
    canvas.addEventListener('contextmenu', e => {
      if (this.active && (!('pointerType' in e) || e.pointerType === 'mouse')) e.preventDefault();
    });
    canvas.addEventListener('pointerdown', e => {
      if (!this.active || e.pointerType !== 'mouse' || e.button !== 2) return;
      e.preventDefault();
      this.mouse = {id:e.pointerId, x:e.clientX, y:e.clientY, held:true, pending:true};
    });
    const release = () => {
      if (this.mouse?.pending) this.mouse.held = false;
      else this.mouse = undefined;
    };
    view.addEventListener('pointermove', e => {
      const mouse = this.mouse;
      if (!mouse?.held || mouse.id !== e.pointerId) return;
      if (!(e.buttons & 2)) return release();
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });
    view.addEventListener('pointerup', e => {
      if (this.mouse?.id === e.pointerId && e.button === 2) release();
    });
    view.addEventListener('pointercancel', e => {
      if (this.mouse?.id === e.pointerId) this.mouse = undefined;
    });
  }

  get active() { return this.enabled; }
  set active(value: boolean) {
    if (this.enabled !== value) this.clear();
    this.enabled = value;
  }

  clear() {
    this.mouse = undefined;
    this.held.clear();
    this.taps.clear();
    this.capture?.('Escape');
  }

  read(origin?: {x:number, y:number}) {
    // A complete down/up between ticks still gets one frame.
    const pressed = (code: string) => this.held.has(code) || this.taps.has(code);
    const state = {} as Record<Action,boolean> & { weapon: number, power: number };
    for (const action of actions) state[action] = pressed(this.bindings[action]);
    const mouse = this.mouse;
    if (mouse && this.canvas) {
      state.fire = true;
      if (origin) {
        const rect = this.canvas.getBoundingClientRect();
        const dx = (mouse.x - rect.left) * this.canvas.width / rect.width - origin.x;
        const dy = (mouse.y - rect.top) * this.canvas.height / rect.height - origin.y;
        // At the cursor's exact center, keep the current aim.
        if (dx || dy) {
          const angle = Math.round(Math.atan2(dy, dx) * 4 / Math.PI) * Math.PI / 4;
          state.leftAim = Math.cos(angle) < -.5;
          state.rightAim = Math.cos(angle) > .5;
          state.upAim = Math.sin(angle) < -.5;
          state.downAim = Math.sin(angle) > .5;
        }
      }
      mouse.pending = false;
      if (!mouse.held) this.mouse = undefined;
    }
    state.power = 0;
    for (let n=6; n<=8; n++) if (pressed(`Digit${n}`)) state.power = n;
    state.weapon = -1;
    for (let n = 1; n <= 5; n++) if (pressed(`Digit${n}`)) state.weapon = n - 1;
    this.taps.clear();
    return state;
  }

  private keyName(action: Action) {
    const code = this.bindings[action];
    return names[code] ?? code.replace(/^(Key|Digit)/, '');
  }

  help(): string {
    const keys = (...actions: Action[]) => actions.map(action => this.keyName(action)).join('/');
    return [
      `${keys('left','right')} Mover`, `${keys('run')} Correr`, `${keys('down')} Agacharse`,
      `${keys('jump')} Saltar`, `${keys('skill')} Habilidad`,
      `${keys('leftAim','upAim','downAim','rightAim')} Apuntar`, `${keys('fire')} Disparar`,
      ...(this.canvas ? ['Clic derecho: apuntar y disparar'] : []),
      '1–5 Armas', '6–8 Poderes', 'Esc Pausa',
    ].join(' · ');
  }

  mount(container: HTMLElement) {
    const status = this.doc.createElement('p');
    status.role = 'status';
    const buttons = new Map<Action,HTMLButtonElement>();
    const button = (text: string, click: () => void) => {
      const node = this.doc.createElement('button');
      node.type = 'button';
      node.textContent = text;
      node.onclick = click;
      container.append(node);
      return node;
    };
    const refresh = () => {
      for (const [action, node] of buttons) {
        node.textContent = `${labels[action]}: ${this.keyName(action)}`;
      }
    };
    const apply = (bindings: typeof defaults) => {
      this.clear();
      this.bindings = bindings;
      refresh();
      try {
        this.doc.defaultView!.localStorage.setItem(storageKey, JSON.stringify(bindings));
        status.textContent = 'Controles guardados.';
      } catch { status.textContent = 'Cambio válido solo para esta partida.'; }
    };
    for (const action of actions) {
      buttons.set(action, button('', () => {
        status.textContent = `${labels[action]}: pulsa una tecla. Esc para cancelar.`;
        this.capture = code => {
          this.capture = undefined;
          status.textContent = '';
          if (code === 'Escape') return;
          const conflict = actions.find(a => a !== action && this.bindings[a] === code);
          if (conflict || weaponKey.test(code)) {
            status.textContent = `Conflicto: ${conflict ? labels[conflict] : 'Cambiar arma o poder'}.`;
            return;
          }
          apply({ ...this.bindings, [action]: code });
        };
      }));
    }
    refresh();
    button('Alternativo · IJKL', () => apply({ ...defaults, run: 'KeyW', fire: 'KeyH',
      upAim: 'KeyI', downAim: 'KeyK', leftAim: 'KeyJ', rightAim: 'KeyL' }));
    button('Restaurar controles', () => apply(defaults));
    container.append(status);
  }
}
