# RELEVO: La última señal

![RELEVO: La última señal](artifacts/trailer/poster.jpg)

Un andén bajo cuarentena. Dos personas esperan un rescate y una señal conduce a un nido oculto. Elegí entre cuatro agentes, jugá solo o en cooperativo local y descubrí tres finales. Esta versión incluye **Andén infectado** y **Nido de acero**.

[Tráiler · 32 s · Full HD](artifacts/trailer/relevo.mp4) · [Introducción](artifacts/intro/relevo-intro.mp4) · [Controles en PC y móvil](artifacts/pruebas/controles.mp4) · [Notas de la grabación](artifacts/pruebas/resultados.md)

![Selección de los cuatro agentes](artifacts/poses/Selector.png)

## Maix · Turno nocturno

Es el cuarto agente del selector. Elegí **Maix** con el mouse, el dedo o las flechas. También podés seleccionarlo como J2. Su casco cerrado y su visor oscuro son un diseño original, no un retrato fotográfico. Usá **Casco** para alternar entre Nocturno y Antena. La ropa y el casco se guardan en el navegador.

Maix corre a velocidad intermedia. Al recoger el turbo obtiene un 25 % más de velocidad durante **8 segundos** en vez de 5. La duración del escudo no cambia.

**Modo demonio.** Pulsá la habilidad (F por defecto, X en mando o teclado de J2, o Demonio en pantalla táctil). Durante 6 segundos, Maix lleva cuernos de energía y un aura de fuego. Las cinco armas hacen el doble de daño si disparás durante la transformación. El HUD indica el tiempo restante y luego los 12 segundos de recarga. Soltá y volvé a pulsar para activarlo de nuevo.

[![Maix en modo demonio](artifacts/poses/Maix-juego.png)](artifacts/pruebas/Maix.mp4)

[Ver la transformación y la recarga en partida · MP4 sin audio](artifacts/pruebas/Maix.mp4)

[Hoja de las 16 poses](artifacts/poses/Maix.png) · [Arsenal animado](artifacts/estacion/arsenal/Arsenal.gif) · [El Centinela](artifacts/estacion/centinela/Centinela.gif)

## Ejecutar

Desde la raíz del juego, con Node 24 y Python 3, sin instalar paquetes:

```sh
node --test
node build.mjs
python -m http.server 8780 --bind 127.0.0.1 --directory dist
```

Abrí http://127.0.0.1:8780/. El compilador nativo de Node elimina las anotaciones TypeScript, no comprueba tipos. Volvé a compilar después de editar. Para un VPS serví **solo el contenido de `dist/`** en un sitio estático con HTTPS, `index.html` y tipos MIME para módulos JS, WAV y MP4. No hace falta ejecutar Node ni Python en el VPS. No uses el servidor local de prueba como servidor público.

## Jugar

Elegí personaje con las flechas y confirmá con Enter. Pulsá «1 jugador» para elegir al compañero; seguí pulsando para volver a individual. El cooperativo es local: comparten vidas, créditos de la partida, poderes y objetivos. Si se separan la cámara se divide. La dificultad cambia la resistencia de los enemigos (Historia ×0,5 redondeado hacia arriba; Arcade ×1; Pesadilla ×1,5 redondeado hacia arriba).

| Acción | J1 | J2 | Mando estándar |
|---|---|---|---|
| Mover y correr | A/D y Shift izq. | V/N y C | Palanca izq. y LT |
| Saltar / bajar | Espacio / S | G / B | A / B |
| Habilidad | F | X | X |
| Apuntar / disparar | Flechas / Z | Num 8/2/4/6 y Num 0 | Palanca der. / RT |
| Arma / poder | 1–5 / 6–8 | Num 7 / Num 9 | LB / RB |
| Pausa | Esc | Esc | Start |

En el selector, **▶ Tráiler** reproduce el video de presentación (32 s) con controles de pantalla completa. Al terminar vuelve al selector. Para salir antes, usá Esc o Volver al selector.

**Pausa:** si cambiás de pestaña, la ventana pierde el foco o abrís Controles o Logros, la partida se detiene y suelta las teclas para proteger al personaje. El menú indica la causa. Para seguir, pulsá Esc, Start o Continuar. La partida no se reanuda sola.

**Ratón (J1):** apuntá sobre el escenario y mantené el clic derecho. La mira usa la más cercana de ocho direcciones, no seguimiento automático. En pantalla dividida apuntá dentro de la mitad izquierda. El teclado sigue funcionando en paralelo.

El HUD indica los rescates del andén. Las llamadas de inicio, rescate y victoria usan síntesis de voz local en español si está disponible, con preferencia por voces latinoamericanas. Silenciar también desactiva estas llamadas.

En el selector, usá la cruceta horizontal para elegir y A o Start para confirmar. Start pausa y reanuda; B permite volver desde la pausa, el resultado o un diálogo. En dúo el primer mando controla a J2 y el segundo a J1. En el HUD, ⚠ indica herida, ◆ escudo temporal, » velocidad y ◇ la defensa frontal de Muro. Si el teclado omite combinaciones probá el preset alternativo (IJKL, W y H) o un mando. Evitá asignar a J1 las teclas reservadas para J2 si van a compartir teclado. Los mandos superpuestos aparecen solo cuando el puntero principal es táctil, no por achicar la ventana de PC. En móvil, mové la palanca izquierda hasta el borde para correr o hacia abajo para agacharte. La derecha apunta y dispara. Para un segundo jugador necesitás teclado o mando.

Brasa usa un impulso por salto. Tiza salta más alto y prolonga el puente. Muro bloquea un tiro frontal agachado y debe recargar. El primer impacto hiere; el siguiente tras la inmunidad cuesta una vida. El vacío quita una directamente. Reaparecés en el checkpoint con salud y gracia, sin recuperar enemigos, cajas ni objetos consumidos. En solitario se recoge el puente; en dúo no se le retira al compañero. Reiniciar conserva al agente y restablece la partida.

Dispará a ON para desplegar el puente y encender la torreta, a OFF para invertir el circuito. Rompé las cajas marcadas con una X. Las frutas desbloquean Ráfaga (6), Turbo (7) y Escudo intermitente (8). Cambiá el poder sin perder el anterior. Los rescates dan créditos locales una vez por civil, zona y agente principal. No hay dinero real. Los logros, las preferencias y el vestuario se guardan en el navegador si permite almacenamiento.

### Emboscadas

En ambas zonas, los enemigos pueden llegar desde el frente, por detrás y desde arriba. Cuando veas «¡Alien por atrás!», apuntá hacia atrás aunque sigas avanzando. Si aparece «¡Dron desde arriba!», apuntá en diagonal. En cooperativo los refuerzos esperan a que avance el último jugador. Cada emboscada ocurre una sola vez por zona y partida.

### Rutas (spoilers)

- Derrotá al cíborg y alcanzá la salida sin evacuar a ambos civiles: **Cuarentena**.
- Saltá a la pasarela, rescatá a los dos y usá esa salida: **Rescate**.
- Después del cíborg, saltá al portal violeta, vencé a la bestia y salí del nido: **Señal restaurada**.
- En el selector o en partida: ↑ ↑ ↓ ↓ ← → ← → B A activa una frecuencia pirata.

## Editar y verificar

`src/physics.ts`: movilidad y salto. `src/weapons.ts`: daño, velocidad, duración y cadencia. `src/levels.ts`: mapas, salud y relés. `src/game.ts`: IA, ataques y objetivos. `src/fruit.ts`: poderes. `src/animation.ts`, `src/scenery.ts`, `src/render.ts`: dibujo y efectos. `src/portraits.ts`: retratos SVG. `src/wardrobe.ts`: colores y peinados. `artifacts/poses/*.png`: originales editables en píxeles, 4×4 celdas de 48 px, ancla (24,44). Orden: reposo, dos pasos, dos carreras, despegue, ascenso, caída, aterrizaje, agachado, paso bajo, disparo, contratiro, impacto, derrota, habilidad.

## Herramientas y modelo utilizado

Desarrollo asistido por **GPT-6.3 Astra** (`gpt-6.3-astra`, proveedor OpenAI Codex) en Gentle Shell. Se usó para implementar y revisar código, preparar recursos y automatizar pruebas. El juego no llama a un modelo de IA durante la partida: la simulación y las decisiones de los enemigos se ejecutan localmente en TypeScript y Canvas 2D. Los retratos son SVG y las animaciones usan hojas PNG. El tráiler combina cinemáticas y capturas del motor; la demostración de controles se grabó antes de incorporar a Maix.

Música: Gentle Stream, chiptune 120 BPM, seed 7319, 16 compases. Efectos Web Audio; voces solo si hay una voz española local. Las cinemáticas son tomas de Blender con animación de cámara y efectos en posproducción.

Validación local: Windows, Node 24.24 y Edge/Chromium 159. Pruebas de simulación a 60 y 120 Hz de pantalla simulados; las doce combinaciones de personaje y final son de simulación. En navegador se probaron entradas sintéticas, partida hasta Cuarentena, cooperativo con cámara dividida, Konami, pausa, pérdida de foco, cambio de teclas y persistencia, vestuario y decodificación de ambos prólogos. Se verificó en Edge que una ventana de PC de 546 px no muestre controles táctiles mientras que la vista móvil del mismo ancho conserve los seis. El mando se simuló; el multitáctil se emuló mediante CDP. Sin prueba física de teclado, teléfono, joystick, Safari, voces locales ni rendimiento sostenido. No se publicó en un servidor.
