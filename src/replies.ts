import type { Hero } from './game.ts';

// What each agent says while entering each sector. Recorded in src/voices.ts.
export const replies: Record<Hero, string[]> = {
  Brasa: [
    'Cinco años y sigo llegando a tiempo. ¡Vamos!',
    'Semáforo en verde. ¡A correr!',
    'Si algo se mueve en ese frasco, disparo primero.',
    '¿Sienten eso? El suelo tiene pulso.',
    '¡Un tren sin frenos! Por fin algo a mi velocidad.',
    'Odio nadar. Que sea rápido.',
    'Un ejército en fila. Más fácil de tumbar.',
    'Siempre quise caer del cielo. Pero no así.',
    'Esa no soy yo. Yo disparo mejor.',
    'Una última carrera, equipo. Esta la ganamos.'],
  Tiza: [
    'Señal limpia. Esta vez la escuchamos antes.',
    'La señal sale de esa torre. Ya la tengo fijada.',
    'El vidrio se rompió desde adentro. Algo lo llamó.',
    'Tres golpes, siempre tres. Está copiando nuestra clave.',
    'Ese cable lleva la transmisión al mar. No lo pierdan.',
    'Cien latidos en el sonar. Ninguno es humano.',
    'Descifré la orden. Van a abrir el cielo.',
    'La grieta emite en nuestra frecuencia. Nos estaba siguiendo.',
    'No confíen en la radio. Confíen en lo que ven.',
    'Voy a cortar esta señal desde la raíz.'],
  Muro: [
    'Aquí empezó todo. Aquí lo cambio.',
    'Quédense detrás de mí. La calle está despierta.',
    'Huele a encierro. Yo entro primero.',
    'Firmes. Que tiemble la tierra, nosotros no.',
    'Yo lo detengo. Ustedes salten.',
    'Despacio. Aquí abajo el ruido mata.',
    'Son muchos. Que hagan fila.',
    'Aterrizaje feo. Sigo de pie.',
    'Esa sombra tiene mi cara, pero no mi palabra.',
    'Nadie se queda en el andén. Nadie.'],
  Maix: [
    'Tres golpes. Ya estoy despierto.',
    'Conozco esta calle. Antes había música.',
    'Apaguen las luces. Quiero ver qué brilla.',
    'Tres golpes. Así me llamaban mis amigos.',
    'Esa respiración en la radio es la mía.',
    'Desde aquí no transmito más. Nos escuchan.',
    'No son soldados. Son gente que no volvió a casa.',
    'Siguieron mi voz hasta la Luna.',
    'Esa voz es la mía. Y yo no dije nada.',
    'Esta vez voy a esperar. Volvemos todos.'],
};
export const reply = (hero: Hero, stage: number) => replies[hero][stage - 1];

// Maix tells the opening. Recorded with the same voice.
export const opening = [
  'Sueño que la ciudad está en paz. Mis amigos me guardan un asiento.',
  'Abro los ojos en el suelo. La Voz del Vacío nos está ganando.',
  'La bestia pide auxilio con mi voz. Yo la traje hasta acá.',
  'El Relevo solo puede enviar mis recuerdos. Cinco años atrás.',
];
