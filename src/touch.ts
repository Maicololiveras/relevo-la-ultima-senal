import type { Input } from './game.ts';

type Frame = Input & { power:number };
type Action = 'move' | 'aim' | 'jump' | 'skill' | 'weapon' | 'power' | 'down';
type Step = Partial<Pick<Frame, 'jump' | 'skill' | 'down'>>;
// What the buttons can do right now, so none of them is a dead end.
export type Abilities = { weapon:number, weaponName:string, powers:number[], power:number, powerName:string,
  skill:'ready' | 'wait' | 'none', skillName:string, grounded:boolean, cave:boolean };
type Press = { button:HTMLButtonElement, action:Action, x:number, y:number };

function knob(button: HTMLButtonElement, press?: Press) {
  button.style.setProperty('--x', `${50 + 50 * (press?.x ?? 0)}%`);
  button.style.setProperty('--y', `${50 + 50 * (press?.y ?? 0)}%`);
}

function position(press: Press, event: PointerEvent, turned: boolean) {
  if (press.action !== 'move' && press.action !== 'aim') return;
  const rect = press.button.getBoundingClientRect();
  const x = 2 * (event.clientX - rect.left) / rect.width - 1;
  const y = 2 * (event.clientY - rect.top) / rect.height - 1;
  // The game may be turned a quarter on a phone held upright.
  [press.x, press.y] = turned ? [y, -x] : [x, y];
  knob(press.button, press);
}

export class TouchPad {
  private root: HTMLElement;
  private held = new Map<number, Press>();
  private taps = new Set<Press>();
  private weapon = 0;
  private power = 0;
  private powers = [6, 7, 8];
  private queue: Step[] = [];
  private can?: Abilities;
  turned = false;

  constructor(root: HTMLElement) {
    this.root = root;
    this.active = false;
    const doc = root.ownerDocument;
    doc.defaultView!.addEventListener('blur', () => this.clear());
    doc.addEventListener('visibilitychange', () => { if (doc.hidden) this.clear(); });
    this.add('move', 'Mover');
    this.add('aim', 'Disparar');
    this.add('weapon', 'Arma ↻');
    this.add('power', 'Poder ↻');
    this.add('skill', 'Impulso »');
    this.add('jump', 'Saltar ↑');
    this.add('down', 'Rodar ↻');
  }

  private add(action: Action, label: string) {
    const button = this.root.ownerDocument.createElement('button');
    button.type = 'button';
    button.className = `touch-${action}`;
    button.textContent = label;
    button.addEventListener('pointerdown', event => {
      if (!this.active) return;
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      const press = {button, action, x:0, y:0};
      position(press, event, this.turned);
      this.held.set(event.pointerId, press);
      this.taps.add(press);
    });
    button.addEventListener('pointermove', event => {
      const press = this.held.get(event.pointerId);
      if (press?.button === button) position(press, event, this.turned);
    });
    const release = (event: PointerEvent) => {
      const press = this.held.get(event.pointerId);
      if (press?.button !== button) return;
      this.held.delete(event.pointerId);
      if (action === 'move' || action === 'aim') {
        knob(button, [...this.held.values()].find(other => other.button === button));
      }
      // Keep a completed short tap for one tick, never a cancelled one.
      if (event.type !== 'pointerup') this.taps.delete(press);
    };
    button.addEventListener('pointerup', release);
    button.addEventListener('pointercancel', release);
    button.addEventListener('lostpointercapture', release);
    this.root.append(button);
  }

  get active() { return !this.root.hidden; }
  set active(value: boolean) {
    if (!value) this.clear();
    this.root.hidden = !value;
  }

  clear() {
    for (const [id, {button, action}] of this.held) {
      if (action === 'move' || action === 'aim') knob(button);
      if (button.hasPointerCapture(id)) button.releasePointerCapture(id);
    }
    this.held.clear();
    this.taps.clear();
    this.queue = [];
  }

  private label(action: Action, text: string, off = false, glow = false) {
    const button = this.root.querySelector<HTMLButtonElement>('.touch-' + action)!;
    if (button.textContent !== text) button.textContent = text;
    button.classList.toggle('off', off);
    button.classList.toggle('glow', glow);
    return button;
  }

  sync(can: Abilities) {
    this.can = can;
    this.weapon = can.weapon;
    this.power = can.power;
    this.powers = can.powers;
    this.label('weapon', can.weaponName + ' ↻');
    this.label('power', can.powerName + ' ↻').hidden = !can.powers.length;
    this.label('skill', can.skillName, can.skill === 'wait', can.skill === 'ready').hidden = can.skill === 'none';
    this.label('down', can.cave ? 'Entrar ↓' : 'Rodar ↻', false, can.cave);
  }

  merge(input: Frame): Frame {
    if (input.weapon >= 0) this.weapon = input.weapon;
    if (input.power) this.power = input.power;
    if (!this.held.size && !this.taps.size && !this.queue.length) return input;
    const frame = {...input};
    for (const {action} of this.taps) {
      if (action === 'weapon') frame.weapon = this.weapon = (this.weapon + 1) % 5;
      if (action === 'power') frame.power = this.power = this.powers[(this.powers.indexOf(this.power) + 1) % this.powers.length] ?? 0;
      if (this.queue.length) continue;
      // One tap does the whole move: a double crouch, or the hop an airborne dash needs.
      if (action === 'down') this.queue = this.can?.cave ? [{}, {down:true}] : [{down:true}, {}, {down:true}];
      if (action === 'skill') this.queue = this.can?.grounded && !/^Demonio/.test(this.can.skillName)
        ? [{jump:true}, {}, {}, {}, {}, {skill:true}] : [{skill:true}];
    }
    Object.assign(frame, this.queue.shift());
    for (const press of this.held.values()) if (press.action !== 'down' && press.action !== 'skill') this.taps.add(press);
    for (const {action, x, y} of this.taps) {
      if (action === 'jump') frame.jump = true;
      if (action === 'move') {
        frame.left ||= x < -.2;
        frame.right ||= x > .2;
        frame.run ||= Math.abs(x) > .7;
        frame.down ||= y > .4;
      }
      if (action === 'aim') {
        frame.fire = true;
        // Snap to the nearest eighth turn. Center fires along the current facing.
        if (Math.hypot(x, y) < .15) continue;
        const angle = Math.round(Math.atan2(y, x) * 4 / Math.PI) * Math.PI / 4;
        frame.leftAim ||= Math.cos(angle) < -.5;
        frame.rightAim ||= Math.cos(angle) > .5;
        frame.upAim ||= Math.sin(angle) < -.5;
        frame.downAim ||= Math.sin(angle) > .5;
      }
    }
    this.taps.clear();
    return frame;
  }
}
