import { radio, recordings } from './voices.ts';
import { roar } from './radio.ts';
type Layer = [wave: OscillatorType, startHz: number, endHz: number, seconds: number, peak: number, ...notes: number[]];
const weaponPan: Record<string, number> = { shot0: -.12, shot1: .14, shot2: .25, shot3: -.23, shot4: 0 };
const cues: Record<string, Layer[]> = {
  ambush: [['square', 740, 590, .085, .03, 494, 740]],
  boss: [['sawtooth', 147, 110, .22, .026, 139, 98], ['sine', 110, 43, .66, .055]],
  stage: [['triangle', 392, 392, .105, .052, 494, 587, 784]],
  jump: [['triangle', 250, 740, .15, .065]], land: [['triangle', 135, 48, .07, .065]],
  dash: [['sawtooth', 640, 80, .11, .045]], hit: [['square', 170, 42, .14, .037], ['triangle', 1120, 160, .028, .029]],
  death: [['sawtooth', 330, 38, .54, .05]], pickup: [['sine', 660, 880, .08, .065, 1320]],
  relay: [['square', 360, 360, .08, .04, 540, 720]], shield: [['sine', 880, 1760, .18, .065]],
  demon: [['sine', 146, 38, .62, .055], ['sawtooth', 98, 588, .33, .025]],
  shot0: [['square', 620, 155, .065, .024], ['triangle', 260, 90, .1, .04]],
  shot1: [['sawtooth', 440, 65, .11, .032], ['triangle', 185, 52, .21, .052], ['square', 980, 310, .04, .012]],
  shot2: [['sine', 1820, 210, .18, .048], ['triangle', 910, 105, .29, .028]],
  shot3: [['sawtooth', 85, 170, .075, .021], ['triangle', 350, 110, .046, .023]],
  shot4: [['triangle', 60, 360, .26, .046], ['sine', 220, 50, .16, .044]],
  boom: [['square', 720, 85, .055, .014], ['sawtooth', 167, 37, .32, .021], ['sine', 125, 32, .55, .043]],
  secret: [['sine', 440, 440, .13, .065, 523, 659, 988]],
  win: [['triangle', 523, 523, .16, .065, 659, 784, 1047, 1568]],
};
export class Sound {
  private context?: AudioContext;
  private unlocked = false;
  private silent = false;
  private playing = new Set<AudioScheduledSourceNode>();
  private compressor?: DynamicsCompressorNode;
  private noise?: AudioBuffer;
  private effects = 1;
  private voice = 1;

  get effectsVolume() { return this.effects; }
  set effectsVolume(value: number) {
    this.effects = Math.min(1, Math.max(0, value));
    if (!this.effects) this.stopEffects();
  }
  get voiceVolume() { return this.voice; }
  set voiceVolume(value: number) {
    this.voice = Math.min(1, Math.max(0, value));
    if (!this.voice) this.stopVoice();
    else if (this.clip) this.clip.volume = this.voice;
  }
  private clip?: HTMLAudioElement;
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
    if (!ctx || this.muted || !this.effects || ctx.state === 'suspended' || !events.length) return;
    if (!this.compressor && ctx.createDynamicsCompressor) {
      const bus = ctx.createDynamicsCompressor();
      bus.threshold.value = -18;
      bus.ratio.value = 4;
      bus.attack.value = .003;
      bus.release.value = .14;
      bus.connect(ctx.destination);
      this.compressor = bus;
    }
    const now = ctx.currentTime;
    // One rocket can emit a blast and several simultaneous kills.
    for (const event of new Set(events)) {
      if (!Object.hasOwn(cues, event)) continue;
      let output: AudioNode = this.compressor ?? ctx.destination;
      if (Object.hasOwn(weaponPan, event) && ctx.createStereoPanner) {
        const pan = ctx.createStereoPanner();
        pan.pan.value = weaponPan[event];
        pan.connect(output);
        output = pan;
      }
      for (const layer of cues[event]) this.playLayer(ctx, output, now, layer);
      if ((event === 'hit' || event === 'boom') && ctx.createBuffer && ctx.createBufferSource) {
        if (!this.noise) {
          this.noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .16), ctx.sampleRate);
          const data = this.noise.getChannelData(0);
          // Smooth the high end of the crackle without a filter per impact.
          for (let i = 1; i < data.length; i++) data[i] = .6 * data[i-1] + .4 * (Math.random() * 2 - 1);
        }
        const burst = ctx.createBufferSource();
        burst.buffer = this.noise;
        this.schedule(ctx, output, burst, now, event === 'hit' ? .055 : .16, .022);
      }
    }
  }

  private playLayer(ctx: AudioContext, output: AudioNode, at: number, [wave, start, end, duration, peak, ...notes]: Layer) {
    for (const hz of [start, ...notes]) {
      const tone = ctx.createOscillator();
      tone.type = wave;
      tone.frequency.setValueAtTime(hz, at);
      tone.frequency.exponentialRampToValueAtTime(hz === start ? end : hz, at + duration);
      this.schedule(ctx, output, tone, at, duration, peak);
      at += duration;
    }
  }

  private schedule(ctx: AudioContext, output: AudioNode, source: AudioScheduledSourceNode, at: number, duration: number, peak: number) {
    const envelope = ctx.createGain();
    envelope.gain.setValueAtTime(.0001 * this.effects, at);
    envelope.gain.exponentialRampToValueAtTime(peak * this.effects, at + .004);
    envelope.gain.exponentialRampToValueAtTime(.0001 * this.effects, at + duration);
    source.connect(envelope);
    envelope.connect(output);
    this.playing.add(source);
    source.onended = () => this.playing.delete(source);
    source.start(at);
    source.stop(at + duration);
  }

  private monster?: GainNode;

  mutation(stage: number) {
    const ctx=this.context;
    if (!ctx || this.muted || !this.effects || ctx.state==='suspended') return;
    this.monster?.disconnect();
    const gain=ctx.createGain();
    gain.gain.value=this.effects;
    gain.connect(this.compressor ?? ctx.destination);
    this.monster=gain;
    roar(ctx,gain,stage);
  }

  say(hero: string, situation?: 'rescue' | 'win', message?: string) {
    if (!this.unlocked || this.muted || !this.voice) return;
    const id = hero.toLowerCase();
    if (!Object.hasOwn(radio, id)) return;
    const profile = radio[id as keyof typeof radio];
    const text = message ?? profile[situation ?? 'start'];
    const recording = recordings.find(r => r.voice === profile.voice && r.text === text);
    this.stopVoice();
    if (recording && window.Audio) {
      try {
        const clip = this.clip = new window.Audio(recording.file);
        clip.volume = this.voice;
        clip.onended = () => {
          if (this.clip === clip) this.clip = undefined;
        };
        const fallback = () => {
          if (this.clip !== clip) return;
          this.stopVoice();
          this.sayLocal(text, profile);
        };
        clip.onerror = fallback;
        // A stalled download emits neither an error nor a rejection.
        const timer = setTimeout(fallback, 2500);
        void clip.play().then(() => clearTimeout(timer), () => { clearTimeout(timer); fallback(); });
        return;
      } catch { this.stopVoice(); }
    }
    this.sayLocal(text, profile);
  }

  private sayLocal(text: string, profile: typeof radio[keyof typeof radio]) {
    try {
      const speech = window.speechSynthesis;
      const voices = speech.getVoices().filter(v => v.localService === true && /^es(-|$)/i.test(v.lang));
      const voice = voices.find(v => /^es-(419|AR|BO|CL|CO|CR|CU|DO|EC|GT|HN|MX|NI|PA|PE|PR|PY|SV|UY|VE)(-|$)/i.test(v.lang)) ?? voices[0];
      if (!voice) return;
      const line = new window.SpeechSynthesisUtterance(text);
      line.voice = voice;
      line.volume = this.voice;
      line.lang = voice.lang;
      line.pitch = profile.pitch;
      line.rate = profile.rate;
      line.onend = line.onerror = () => {
        if (this.speaking === line) this.speaking = undefined;
      };
      this.speaking = line;
      speech.speak(line);
    } catch { /* No speech fallback: voices must be local. */ }
  }

  stop() {
    this.stopEffects();
    this.stopVoice();
  }

  private stopEffects() {
    this.monster?.disconnect();
    this.monster=undefined;
    for (const source of this.playing) source.stop();
    this.playing.clear();
  }

  private stopVoice() {
    const clip = this.clip;
    this.clip = undefined;
    clip?.pause();
    if (this.speaking) {
      window.speechSynthesis.cancel();
      this.speaking = undefined;
    }
  }
}
