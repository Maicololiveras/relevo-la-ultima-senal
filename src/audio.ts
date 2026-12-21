type Layer = [wave: OscillatorType, startHz: number, endHz: number, seconds: number, peak: number, ...notes: number[]];
const cues: Record<string, Layer[]> = {
  jump: [['triangle', 250, 740, .15, .065]], land: [['triangle', 135, 48, .07, .065]],
  dash: [['sawtooth', 640, 80, .11, .045]], hit: [['square', 170, 42, .14, .045]],
  death: [['sawtooth', 330, 38, .54, .05]], pickup: [['sine', 660, 880, .08, .065, 1320]],
  relay: [['square', 360, 360, .08, .04, 540, 720]], shield: [['sine', 880, 1760, .18, .065]],
  demon: [['sine', 146, 38, .62, .055], ['sawtooth', 98, 588, .33, .025]],
  shot0: [['square', 620, 155, .065, .024], ['triangle', 260, 90, .1, .04]],
  shot1: [['sawtooth', 440, 65, .11, .032], ['triangle', 185, 52, .21, .052], ['square', 980, 310, .04, .012]],
  shot2: [['sine', 1820, 210, .18, .048], ['triangle', 910, 105, .29, .028]],
  shot3: [['sawtooth', 85, 170, .075, .021], ['triangle', 350, 110, .046, .023]],
  shot4: [['triangle', 60, 360, .26, .046], ['sine', 220, 50, .16, .044]],
  boom: [['square', 720, 85, .055, .014], ['sawtooth', 167, 37, .32, .028], ['sine', 125, 32, .55, .056]],
  secret: [['sine', 440, 440, .13, .065, 523, 659, 988]],
  win: [['triangle', 523, 523, .16, .065, 659, 784, 1047, 1568]],
};
const radio = {
  brasa: { pitch: 1.06, rate: 1.1, start: '¡Cúbranme! Llevo la señal.',
    rescue: '¡Te tengo! Vamos al andén.', win: '¡Lo logramos, equipo!' },
  tiza: { pitch: 1.18, rate: 1, start: 'Enlace listo. Voy por el relé.',
    rescue: 'Civil a salvo. Sigo en línea.', win: 'Base, llegamos a la salida.' },
  muro: { pitch: .82, rate: .92, start: 'Yo abro paso. ¡Síganme!',
    rescue: 'Quédate detrás de mí. Yo te cubro.', win: 'Equipo fuera. Cambio y fuera.' },
  maix: { pitch: .94, rate: 1.04, start: 'Aquí Maix. Patrulla nocturna en marcha.',
    rescue: 'Sigue mi luz. Te llevo al andén.', win: 'Base, misión cumplida. Fin del turno nocturno.' },
};

export class Sound {
  private context?: AudioContext;
  private unlocked = false;
  private silent = false;
  private playing = new Set<OscillatorNode>();
  private speaking?: SpeechSynthesisUtterance;

  get muted() { return this.silent; }
  set muted(value: boolean) {
    this.silent = value;
    if (value) this.stop();
  }

  unlock() {
    this.unlocked = true;
    try {
      this.context ??= new window.AudioContext();
      if (this.context.state === 'suspended') void this.context.resume().catch(() => {});
    } catch { /* Speech can still work without Web Audio. */ }
  }

  play(events: string[]) {
    const ctx = this.context;
    if (!ctx || this.muted || ctx.state === 'suspended') return;
    const now = ctx.currentTime;
    // One rocket can emit a blast and several simultaneous kills.
    for (const event of new Set(events)) {
      if (!Object.hasOwn(cues, event)) continue;
      for (const layer of cues[event]) this.playLayer(ctx, now, layer);
    }
  }

  private playLayer(ctx: AudioContext, at: number, [wave, start, end, duration, peak, ...notes]: Layer) {
    for (const hz of [start, ...notes]) {
      const tone = ctx.createOscillator();
      const envelope = ctx.createGain();
      tone.type = wave;
      tone.frequency.setValueAtTime(hz, at);
      tone.frequency.exponentialRampToValueAtTime(hz === start ? end : hz, at + duration);
      envelope.gain.setValueAtTime(.0001, at);
      envelope.gain.exponentialRampToValueAtTime(peak, at + .004);
      envelope.gain.exponentialRampToValueAtTime(.0001, at + duration);
      tone.connect(envelope);
      envelope.connect(ctx.destination);
      this.playing.add(tone);
      tone.onended = () => this.playing.delete(tone);
      tone.start(at);
      tone.stop(at + duration);
      at += duration;
    }
  }

  say(hero: string, situation?: 'rescue' | 'win') {
    if (!this.unlocked || this.muted) return;
    const id = hero.toLowerCase();
    if (!Object.hasOwn(radio, id)) return;
    const profile = radio[id as keyof typeof radio];
    try {
      const speech = window.speechSynthesis;
      const voices = speech.getVoices().filter(v => v.localService === true && /^es(-|$)/i.test(v.lang));
      const voice = voices.find(v => /^es-(419|AR|BO|CL|CO|CR|CU|DO|EC|GT|HN|MX|NI|PA|PE|PR|PY|SV|UY|VE)(-|$)/i.test(v.lang)) ?? voices[0];
      if (!voice) return;
      const line = new window.SpeechSynthesisUtterance(profile[situation ?? 'start']);
      line.voice = voice;
      line.lang = voice.lang;
      line.pitch = profile.pitch;
      line.rate = profile.rate;
      line.onend = line.onerror = () => {
        if (this.speaking === line) this.speaking = undefined;
      };
      if (this.speaking) speech.cancel();
      this.speaking = line;
      speech.speak(line);
    } catch { /* No speech fallback: voices must be local. */ }
  }

  stop() {
    for (const tone of this.playing) tone.stop();
    this.playing.clear();
    if (this.speaking) {
      window.speechSynthesis.cancel();
      this.speaking = undefined;
    }
  }
}
