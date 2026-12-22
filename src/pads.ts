import type { Input } from './game.ts';

type Frame = Input & { power:number };
const idle: Frame = {left:false,right:false,run:false,jump:false,down:false,skill:false,fire:false,
  upAim:false,downAim:false,leftAim:false,rightAim:false,weapon:-1,power:0};
const konami = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight',
  'ArrowLeft','ArrowRight','KeyB','KeyA'];

function connected() {
  try {
    return (navigator.getGamepads?.() ?? []).filter((pad): pad is Gamepad =>
      !!pad && pad.connected && pad.mapping === 'standard');
  } catch {
    // A browser permissions policy may deny gamepad access.
    return [];
  }
}

export class Pads {
  active = false;
  private held = new Set<string>();
  private taps = new Set<string>();
  private sequence: string[] = [];
  private previous = new Map<number, {buttons:boolean[], menuA:boolean}>();
  private weapons = [0,0];
  private powers = [0,0];
  private onPause: () => void;

  constructor(onKonami: () => void, onPause: () => void) {
    this.onPause = onPause;
    window.addEventListener('blur', () => this.clear());
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.clear(); });
    window.addEventListener('gamepaddisconnected', e => this.previous.delete(e.gamepad.index));
    window.addEventListener('keyup', e => this.held.delete(e.code));
    window.addEventListener('keydown', e => {
      if (document.querySelector('dialog[open]')) {
        this.clear();
        return;
      }
      if (e.repeat) return;
      if (this.active) {
        this.held.add(e.code);
        this.taps.add(e.code);
      }
      this.sequence.push(e.code);
      if (this.sequence.length > konami.length) this.sequence.shift();
      if (konami.every((code,i) => this.sequence[i] === code)) {
        this.sequence = [];
        onKonami();
      }
    });
  }

  clear() {
    this.held.clear();
    this.taps.clear();
    this.sequence = [];
    // Keep controller edges across pause so held Start cannot pause again on resume.
  }

  private poll() {
    const previous = this.previous;
    this.previous = new Map();
    return connected().map(pad => {
      const buttons = pad.buttons.map(button => button.pressed);
      const prev = previous.get(pad.index);
      const edge = (n:number) => buttons[n] && !prev?.buttons[n];
      // A press begun in a menu must be released before it can jump.
      const menuA = buttons[0] && (!!prev?.menuA || (!this.active && edge(0)));
      this.previous.set(pad.index,{buttons,menuA});
      return {buttons,edge,menuA,axes:pad.axes};
    });
  }

  menu(paused = false): 'up'|'down'|'left'|'right'|'accept'|'back'|undefined {
    if (this.active) return;
    for (const {edge} of this.poll()) {
      if (edge(12)) return 'up';
      if (edge(13)) return 'down';
      if (edge(14)) return 'left';
      if (edge(15)) return 'right';
      if (edge(9)) return paused ? 'back' : 'accept';
      if (edge(0)) return 'accept';
      if (edge(1)) return 'back';
    }
  }

  read(input: Frame, coop: boolean): [Frame,Frame] {
    const frames: [Frame,Frame] = [{...input},{...idle}];
    if (!this.active) return frames;
    const pads = this.poll();
    let pause = false;
    for (let i=0; i<(coop ? 2 : 1); i++) {
      const frame = frames[i];
      const pad = pads[coop ? 1-i : i];
      const buttons = pad?.buttons ?? [];
      const key = (code:string) => i === 1 && (this.held.has(code) || this.taps.has(code));
      const [x,y,ax,ay] = pad?.axes ?? [];
      frame.left ||= x < -.35 || buttons[14] || key('KeyV');
      frame.right ||= x > .35 || buttons[15] || key('KeyN');
      frame.down ||= y > .35 || buttons[13] || buttons[1] || key('KeyB');
      frame.jump ||= (buttons[0] && !pad.menuA) || buttons[12] || key('KeyG');
      frame.skill ||= buttons[2] || key('KeyX');
      frame.run ||= buttons[6] || key('KeyC');
      frame.fire ||= buttons[7] || key('Numpad0');
      frame.upAim ||= ay < -.35 || key('Numpad8');
      frame.downAim ||= ay > .35 || key('Numpad2');
      frame.leftAim ||= ax < -.35 || key('Numpad4');
      frame.rightAim ||= ax > .35 || key('Numpad6');
      if (frame.weapon >= 0) this.weapons[i] = frame.weapon;
      if (frame.power) this.powers[i] = frame.power;
      if (pad?.edge(4) || (i === 1 && this.taps.has('Numpad7'))) {
        frame.weapon = this.weapons[i] = (this.weapons[i]+1)%5;
      }
      if (pad?.edge(5) || (i === 1 && this.taps.has('Numpad9'))) {
        const power = this.powers[i];
        frame.power = this.powers[i] = power === 6 || power === 7 ? power + 1 : 6;
      }
      if (pad?.edge(9)) pause = true;
    }
    this.taps.clear();
    if (pause) this.onPause();
    return frames;
  }
}
