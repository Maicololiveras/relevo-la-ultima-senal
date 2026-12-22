import { radioLine } from './radio.ts';
import { opening, reply } from './replies.ts';

export const radio = {
  brasa: { hero: 'Brasa', voice: 'es-CO-SalomeNeural', pitch: 1.06, rate: 1.1, start: '¡Cúbranme! Llevo la señal.',
    rescue: '¡Te tengo! Vamos al andén.', win: '¡Lo logramos, equipo!' },
  tiza: { hero: 'Tiza', voice: 'es-MX-DaliaNeural', pitch: 1.18, rate: 1, start: 'Enlace listo. Voy por el relé.',
    rescue: 'Civil a salvo. Sigo en línea.', win: 'Base, llegamos a la salida.' },
  muro: { hero: 'Muro', voice: 'es-MX-JorgeNeural', pitch: .82, rate: .92, start: 'Yo abro paso. ¡Síganme!',
    rescue: 'Quédate detrás de mí. Yo te cubro.', win: 'Equipo fuera. Cambio y fuera.' },
  maix: { hero: 'Maix', voice: 'es-CO-GonzaloNeural', pitch: .94, rate: 1.04, start: 'Aquí Maix. Patrulla nocturna en marcha.',
    rescue: 'Sigue mi luz. Te llevo al andén.', win: 'Base, misión cumplida. Fin del turno nocturno.' },
} as const;

export const recordings = Object.entries(radio).flatMap(([id, profile]) => {
  const { hero, voice, start, rescue, win } = profile;
  const clip = (key: string, text: string) => ({
    voice, text, file: `artifacts/voices/${id}-${key}.mp3`
  });
  const lines = [clip('start', start), clip('rescue', rescue), clip('win', win)];
  for (let stage = 1; stage <= 10; stage++) {
    lines.push(clip(`boss-${stage}`, radioLine(hero, stage, false)),
      clip(`mutation-${stage}`, radioLine(hero, stage, true)));
    lines.push(clip(`intro-${stage}`, reply(hero, stage)));
  }
  if (hero === 'Maix') opening.forEach((line, i) => lines.push(clip(`opening-${i + 1}`, line)));
  return lines;
});
