const storageKey = 'relevo.mixer';
const channels = [
  ['general', 'General'], ['music', 'Música'], ['effects', 'Efectos'],
  ['voices', 'Voces'], ['trailer', 'Tráiler']
] as const;

export function mountMixer(dialog: HTMLDialogElement,
  sound: { effectsVolume: number, voiceVolume: number },
  music: HTMLAudioElement, movie: HTMLVideoElement): void {
  const doc = dialog.ownerDocument;
  const levels = { general: 100, music: 24, effects: 100, voices: 100, trailer: 100 };
  try {
    const saved = JSON.parse(doc.defaultView!.localStorage.getItem(storageKey) ?? 'null');
    for (const [key] of channels) {
      const value = saved?.[key];
      if (Number.isInteger(value) && value >= 0 && value <= 100) levels[key] = value;
    }
  } catch { /* Keep defaults when unavailable or malformed. */ }

  function apply() {
    music.volume = levels.general * levels.music / 10000;
    sound.effectsVolume = levels.general * levels.effects / 10000;
    sound.voiceVolume = levels.general * levels.voices / 10000;
    movie.volume = levels.general * levels.trailer / 10000;
  }
  apply();

  const title = doc.createElement('h2');
  title.id = 'mixer-title';
  title.textContent = 'Volumen';
  dialog.setAttribute('aria-labelledby', title.id);
  dialog.append(title);
  for (const [key, name] of channels) {
    const row = doc.createElement('div');
    const label = doc.createElement('label');
    const slider = doc.createElement('input');
    const output = doc.createElement('output');
    slider.id = `mixer-${key}`;
    slider.type = 'range';
    slider.min = '0';
    slider.max = '100';
    slider.value = String(levels[key]);
    label.htmlFor = slider.id;
    label.textContent = name;
    output.setAttribute('for', slider.id);
    output.textContent = slider.value + '%';
    slider.oninput = () => {
      levels[key] = Number(slider.value);
      output.textContent = slider.value + '%';
      apply();
      try { doc.defaultView!.localStorage.setItem(storageKey, JSON.stringify(levels)); }
      catch { /* Session only. */ }
    };
    row.append(label, slider, output);
    dialog.append(row);
  }
  const close = doc.createElement('button');
  close.type = 'button';
  close.textContent = 'Cerrar';
  close.onclick = () => dialog.close();
  dialog.append(close);
}
