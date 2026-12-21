import type { Input } from './game.ts';

type Frame = Input & { power:number };
type Action = 'move' | 'aim' | 'jump' | 'skill' | 'weapon' | 'power';
type Press = { button:HTMLButtonElement, action:Action, x:number, y:number };

function knob(button: HTMLButtonElement, press?: Press) {
  button.style.setProperty('--x', `${50 + 50 * (press?.x ?? 0)}%`);
  button.style.setProperty('--y', `${50 + 50 * (press?.y ?? 0)}%`);
}

function position(press: Press, event: PointerEvent) {
  if (press.action !== 'move' && press.action !== 'aim') return;
  const rect = press.button.getBoundingClientRect();
  press.x = 2 * (event.clientX - rect.left) / rect.width - 1;
  press.y = 2 * (event.clientY - rect.top) / rect.height - 1;
  knob(press.button, press);
}

export class TouchPad {
  private root: HTMLElement;
  private held = new Map<number, Press>();
  private taps = new Set<Press>();
  private weapon = 0;
  private power = 0;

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
      position(press, event);
      this.held.set(event.pointerId, press);
      this.taps.add(press);
    });
    button.addEventListener('pointermove', event => {
      const press = this.held.get(event.pointerId);
      if (press?.button === button) position(press, event);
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
  }

  merge(input: Frame): Frame {
    if (input.weapon >= 0) this.weapon = input.weapon;
    if (input.power) this.power = input.power;
    if (!this.held.size && !this.taps.size) return input;
    const frame = {...input};
    for (const {action} of this.taps) {
      if (action === 'weapon') frame.weapon = this.weapon = (this.weapon + 1) % 5;
      if (action === 'power') frame.power = this.power = this.power === 6 || this.power === 7 ? this.power + 1 : 6;
    }
    for (const press of this.held.values()) this.taps.add(press);
    for (const {action, x, y} of this.taps) {
      if (action === 'jump' || action === 'skill') frame[action] = true;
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
