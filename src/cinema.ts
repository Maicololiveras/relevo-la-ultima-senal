export function prologue(panel: HTMLElement, nest: boolean, complete: () => void) {
  const clip = document.createElement('video');
  const path = `artifacts/cinema/${nest ? 'nido' : 'anden'}`;
  clip.playsInline = true;
  clip.muted = true;
  clip.poster = `${path}.jpg`;
  const caption = document.createElement('p');
  const [first, second] = nest
    ? ['La señal viene de abajo. Algo respira dentro del acero.', 'El nido imita las voces de la tripulación. Destruí a la bestia y cortá la transmisión.']
    : ['Andén 01 · Dos pulsos humanos entre cientos de señales infectadas.', 'La médica y el técnico siguen vivos. Buscalos sobre la pasarela antes de salir.'];
  caption.textContent = first;
  const skip = document.createElement('button');
  skip.textContent = 'Saltar ▶';
  const finish = () => {
    if (!clip.isConnected) return;
    clip.pause();
    panel.replaceChildren();
    panel.classList.remove('cinema');
    complete();
  };
  clip.ontimeupdate = () => { if (clip.currentTime > 2.7) caption.textContent = second; };
  clip.onended = skip.onclick = finish;
  clip.src = `${path}.mp4`;
  panel.classList.add('cinema');
  panel.replaceChildren(clip, caption, skip);
  skip.focus({preventScroll: true});
  void clip.play().catch(() => { skip.textContent = 'Continuar ▶'; });
}
