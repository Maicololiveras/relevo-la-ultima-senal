import type { Hero } from './game.ts';

const calls: Record<Hero, [arrival: string, mutation: string][]> = {
  Brasa: [
    ['¡Revisor a la vista! Le esquivo el tiro.', '¡Cambió de piel! Salí de la vía.'],
    ['¡Demolemuros! Saltá la doble ráfaga.', '¡Se partió la coraza! Dale con todo.'],
    ['¡Omega suelto! Me cuelo entre los tiros.', '¡Hirvió el suero! Abrí distancia.'],
    ['¡Flor de Furia! Abajo, que va por la cabeza.', '¡Brotó de nuevo! No pares de moverte.'],
    ['¡Ariete en marcha! Saltá los tres.', '¡Ruge el motor! Salí de su camino.'],
    ['¡Abisal! Ojo con el último disparo.', '¡Eso sigue creciendo! Fuego de lejos.'],
    ['¡Forja Siete! Saltá antes de que suba el fuego.', '¡Se abrió el horno! Atrás, que quema.'],
    ['¡Eclipse me apunta! Le cambio el paso.', '¡Cambió de fase! Guardá el impulso.'],
    ['¡La Madre! Rompé el cerco a tiros.', '¡Se agita la colmena! Vamos por la reina.'],
    ['¡Ahí está la Voz! Que nos oiga disparar.', '¡Otra garganta! Vamos a cerrársela.']
  ],
  Tiza: [
    ['Revisor en línea. Saltá cuando fije la mira.', 'Lectura nueva. Recalculá el salto.'],
    ['Demolemuros. Dos tiros bajos, un salto.', 'Cambió la silueta. Medí el alcance.'],
    ['Suero Omega. Buscá un hueco en el abanico.', 'Mutación confirmada. Mirá la trayectoria.'],
    ['Flor de Furia. Alto, bajo, alto. Seguí el ritmo.', 'Segundo brote. Olvidá la secuencia.'],
    ['Ariete Diesel. Contá tres antes de caer.', 'El motor cambió de tono. Revisá la distancia.'],
    ['Abisal. Dos alturas y un tiro dirigido.', 'Eco deformado. No repitas la ruta.'],
    ['Forja Siete. Barrido ascendente, anticipalo.', 'Pico térmico. Buscá espacio para saltar.'],
    ['Eclipse. Poca gravedad, calculá la caída.', 'Fase dos en órbita. Corregí la mira.'],
    ['Madre Enjambre. Dos salvas, dejá margen.', 'Cambió el zumbido. Rastreá a la Madre.'],
    ['Voz del Vacío. El quinto tiro nos busca.', 'Frecuencia mutante. Seguí la señal visual.']
  ],
  Muro: [
    ['Revisor al frente. Yo paro el primer tiro.', 'Se transformó. ¡Todos detrás de mí!'],
    ['Viene el Demolemuros. Dejá libre la retirada.', 'Más grande todavía. Que no nos encierre.'],
    ['Omega escapó. Cubro el centro.', 'El suero lo cambió. Mantené la línea.'],
    ['Flor de Furia. Agachate conmigo.', 'Volvió a florecer. No le des terreno.'],
    ['Ariete de frente. No lo frenes con el cuerpo.', 'Cambió el blindaje. Cubrime la retirada.'],
    ['Abisal en cubierta. Yo vigilo arriba.', 'La bestia mutó. Espalda con espalda.'],
    ['Forja Siete. Cubro abajo, vos apuntá.', 'Metal al rojo. Retrocedé sin dar la espalda.'],
    ['Eclipse nos tiene en la mira. Separémonos.', 'Algo cambió ahí arriba. Cubrí mi caída.'],
    ['La Madre carga. No te quedes contra la pared.', 'La reina se abrió. Cerrá filas.'],
    ['Es la Voz. No sueltes el gatillo.', 'Ahora grita más fuerte. ¡Aguantá la posición!']
  ],
  Maix: [
    ['Revisor, turno noche. Apuntá a la luz.', 'Mudó de piel. Que pruebe mis cuernos.'],
    ['Demolemuros en el visor. Saltá antes del impacto.', 'Se quebró la roca. Hora de encender el fuego.'],
    ['Omega salió del frasco. Seguile el rastro.', 'La mezcla cambió. Quemala de lejos.'],
    ['La Flor caza de noche. Agachá la cabeza.', 'Otra floración. Prendé la ráfaga.'],
    ['Diesel en la oscuridad. Saltá al rugido.', 'Motor rabioso. Demonio al frente.'],
    ['Abisal a la vista. Esquivá el tiro que te sigue.', 'Algo despertó en el fondo. Arriba la guardia.'],
    ['Forja encendida. Adelantate al barrido.', 'Cambió la llama. Dejá que arda la mía.'],
    ['Eclipse total. Seguí mi visor.', 'La sombra mutó. Dispará en el aire.'],
    ['Reina en el visor. Abrí paso entre las salvas.', 'La colmena grita. No pierdas de vista a la reina.'],
    ['La Voz dice mi nombre. Contestá con fuego.', 'Mutó la Voz. ¡Demonio, cortá la señal!']
  ]
};

export function radioLine(hero: Hero, stage: number, mutation: boolean): string {
  return calls[hero][stage - 1][mutation ? 1 : 0];
}

// Two throats with independent pitch bends: growl, metallic bellow, alien shriek.
type Throat = [wave: OscillatorType, delay: number, duration: number, low: number, crest: number, tail: number, peak: number];
const voices: Throat[][] = [
  [['triangle', 0, .74, 68, 126, 36, .058], ['sawtooth', .04, .57, 73, 119, 49, .028]],
  [['sawtooth', 0, .88, 51, 94, 42, .042], ['square', .09, .65, 163, 281, 85, .019]],
  [['triangle', 0, 1.12, 99, 230, 55, .046], ['sine', .06, .93, 340, 810, 133, .031]]
];

export function roar(ctx: AudioContext, output: AudioNode, stage: number): void {
  const now = ctx.currentTime;
  for (const [wave, delay, duration, low, crest, tail, peak] of voices[stage <= 3 ? 0 : stage <= 7 ? 1 : 2]) {
    const tone = ctx.createOscillator();
    const envelope = ctx.createGain();
    const start = now + delay, end = start + duration;
    tone.type = wave;
    tone.frequency.setValueAtTime(low, start);
    tone.frequency.exponentialRampToValueAtTime(crest, start + duration * .28);
    tone.frequency.exponentialRampToValueAtTime(tail, end);
    envelope.gain.setValueAtTime(.0001, start);
    envelope.gain.exponentialRampToValueAtTime(peak, start + .025);
    envelope.gain.exponentialRampToValueAtTime(peak * .65, start + duration * .52);
    envelope.gain.exponentialRampToValueAtTime(.0001, end);
    tone.connect(envelope);
    envelope.connect(output);
    tone.start(start);
    tone.stop(end);
  }
}
