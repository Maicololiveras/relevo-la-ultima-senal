# RELEVO: La última señal · 0.5.2

## [▶ Jugar ahora en el navegador](https://maicololiveras.github.io/relevo-la-ultima-senal/)

Sin descargas ni instalación. En el celular se juega en vertical u horizontal: tocá **⟳** para girar o usar la pantalla completa. La partida se guarda en ese navegador; la que tengas en `127.0.0.1` con el ZIP no se traslada.

El ZIP de 0.5.2 se reemplazó el 22 de diciembre de 2026. Si lo descargaste antes, bajalo de nuevo para tener los puestos de control, los subniveles, El Sol Hueco, la Forja por piezas, las monedas y las voces grabadas.

> **La versión web va más adelante que el ZIP.** Ya tiene la apertura y los finales actuados, las cavernas dentro de los niveles, enemigos al azar y las dificultades nuevas. Se actualiza sola con cada cambio de `main` que pasa las pruebas.

**Para jugar sin conexión**, descargá **RELEVO-0.5.2-web.zip** desde [GitHub Releases](https://github.com/Maicololiveras/relevo-la-ultima-senal/releases). No elijas «Source code»: el ZIP web ya está compilado y trae `index.html` en la raíz.

## Usar el ZIP en Windows, macOS o Linux

Necesitás Python 3.7 o posterior y un navegador actualizado con soporte para módulos JavaScript, Canvas 2D y audio y video MP4. No necesitás Node ni paquetes adicionales para jugar.

1. Extraé el ZIP completo en una carpeta nueva y abrí una terminal en la carpeta donde veas `index.html`.
2. Ejecutá el comando de tu sistema y dejá la terminal abierta:

   | Sistema | Cómo extraer | Servidor local |
   |---|---|---|
   | Windows | Clic derecho → **Extraer todo** | `py -3 -m http.server 8780 --bind 127.0.0.1` en PowerShell |
   | macOS | Doble clic en el ZIP en Finder | `python3 -m http.server 8780 --bind 127.0.0.1` en Terminal |
   | Linux | Clic derecho → **Extraer aquí** | `python3 -m http.server 8780 --bind 127.0.0.1` en la terminal |

3. Abrí **[http://127.0.0.1:8780/](http://127.0.0.1:8780/)**. No abras `index.html` con doble clic: el navegador necesita cargar los módulos por HTTP. Para detener el servidor, pulsá Ctrl+C en la terminal.

En el menú principal, usá **Iniciar juego** para empezar o continuar la campaña 2D. En **Elegir personaje**, elegí a J1, configurá a J2 por separado para jugar en cooperativo local y personalizá los atuendos. **Mapa de misiones** abre las operaciones y **Forja** permite mejorar el equipo.

[Controles](#controles) · [Compilar desde el código fuente](#compilar-desde-el-código-fuente) · [Tráiler](artifacts/trailer/estreno.mp4)

![RELEVO: La última señal](artifacts/trailer/final.jpg)

Un andén bajo cuarentena. Dos personas esperan un rescate y una señal conduce a un nido oculto. Elegí entre cuatro agentes, jugá solo o en cooperativo local y descubrí tres finales. La campaña incluye **10 misiones principales, 20 operaciones adicionales, 20 civiles de campaña y un Nido de acero opcional**. Maix puede enviar sus recuerdos cinco años atrás para cambiar el desenlace.

## Maix · Turno nocturno

Es el cuarto agente del selector. Elegí **Maix** con el mouse, el dedo o las flechas. También podés seleccionarlo como J2. Su casco cerrado y su visor oscuro son un diseño original, no un retrato fotográfico. Usá **Casco** para alternar entre Nocturno y Antena. La ropa y el casco se guardan en el navegador.

Maix corre a velocidad intermedia. Al recoger el turbo obtiene un 25 % más de velocidad durante **8 segundos** en vez de 5. El escudo de cualquier agente devuelve los disparos enemigos mientras está activo.

**Modo demonio.** Dispará cerca de enemigos para llenar la barra personal de Maix. Al 100 %, pulsá la habilidad (F por defecto, X en mando o teclado de J2, o Demonio en pantalla táctil). Durante 6 segundos, Maix lleva cuernos de energía y un aura de fuego. Las cinco armas hacen el doble de daño si disparás durante la transformación. Al terminar, volvé a cargar la barra peleando. La habilidad no se dispara sola si mantenés la tecla pulsada.

[Hoja de las 16 poses de Maix](artifacts/poses/Maix.png)

## Campaña

| Misión | Enemigo propio | Jefe |
|---|---|---|
| 01 · Andén infectado | Ratón de riel blindado | Revisor Cero |
| 02 · Ciudad en ruinas | Francotirador de escombros | Demolemuros |
| 03 · Laboratorio Omega | Mutante probeta | Suero Omega |
| 04 · Selva contaminada | Pantera de esporas | Flor de Furia |
| 05 · Convoy blindado | Escolta de tren | Ariete Diesel |
| 06 · Base submarina | Buzo abisal | Abisal |
| 07 · Fábrica de cíborgs | Soldador industrial | Forja Siete |
| 08 · Invasión orbital | Lancero lunar | Eclipse |
| 09 · Colmena alienígena | Escarabajo de colmena | Madre Enjambre |
| 10 · La última señal | Fantasma de señal | Voz del Vacío |

Cada misión suma patrullas de cuatro familias híbridas y dos minijefes. Los colosos cambian de ataque a media vida. Apuntá al corazón rojo, no a los brazos. En la misión 10, la Voz del Vacío despliega la coraza al quedar dos tercios de vida y se convierte en la Catedral de hueso al último tercio. Invoca dos élites: guardá Demonio para esa oleada. Abrí `/bestiario.html` en el servidor del juego para ver las animaciones.

Vencé al jefe y entrá en la salida para pasar de misión. La gravedad disminuye en órbita. Podés saltar cada presentación con Enter. Cada nueva misión empieza con tres vidas, o cinco en Historia. Reiniciar pide confirmación y vuelve al comienzo de la misión, no al principio de la campaña. Tras un Game Over, **Volver al puesto** retoma el último puesto con al menos las vidas iniciales de la dificultad.

**Continuar:** cada dificultad conserva el último puesto de campaña y puestos separados para operaciones e interiores. Para recuperar un interior, entrá al sector y abrí Pausa. Se reconstruye el puesto con el progreso guardado, no el instante exacto de salida ni los proyectiles. Las frutas activas se reinician. «Desde el inicio» permite repetir sin borrar el sector más avanzado. Al alcanzar ese sector retomás tu campaña guardada, salvo que la repetición la mejore: más civiles rescatados o la señal restaurada, sin perder ninguna de las dos cosas. Las escenas vistas o saltadas no vuelven a iniciarse automáticamente, incluso si cambiás la dificultad. El tráiler sigue disponible. Sin almacenamiento disponible, el avance solo dura en la pestaña.

## Controles

El cooperativo es local: comparten vidas, créditos de la partida, poderes y objetivos. Si se separan la cámara se divide. La dificultad cambia la resistencia de los enemigos (Historia ×0,5 redondeado hacia arriba; Arcade ×1; Pesadilla ×1,5 redondeado hacia arriba).

| Acción | J1 | J2 | Mando estándar |
|---|---|---|---|
| Mover y correr | A/D y Shift izq. | V/N y C | Palanca izq. y LT |
| Saltar / bajar | Espacio / S | G / B | A / B |
| Habilidad | F | X | X |
| Apuntar / disparar | Flechas / Z | Num 8/2/4/6 y Num 0 | Palanca der. / RT |
| Arma / poder | 1–5 / 6–8 | Num 7 / Num 9 | LB / RB |
| Pausa | Esc | Esc | Start |

**Pausa:** si cambiás de pestaña, la ventana pierde el foco o abrís Controles o Logros, la partida se detiene y suelta las teclas para proteger al personaje. El menú indica la causa. Para seguir, pulsá Esc, Start o Continuar. La partida no se reanuda sola.

**Ratón (J1):** apuntá sobre el escenario y mantené el clic derecho. La trayectoria central apunta al cursor en cualquier ángulo. El Abanico conserva la dispersión. En pantalla dividida apuntá dentro de la mitad izquierda. El teclado sigue funcionando en paralelo.

**Movimiento:** tocá S dos veces rápidamente en el suelo para rodar hacia delante. Saltá con Espacio y volvé a pulsarlo en el aire para el segundo salto. También funcionan dos pulsaciones de agacharse o saltar en los demás controles.

**Volumen:** ajustá General, Música, Efectos, Voces y Tráiler de 0 a 100 %. General multiplica los otros niveles. Silenciar conserva la mezcla. Abrir el mezclador en partida pausa el combate. Los valores se guardan en este navegador.

El HUD indica los rescates de la misión. Las llamadas usan 92 clips locales generados con Microsoft Edge Read Aloud: Salomé para Brasa, Dalia para Tiza, Jorge para Muro y Gonzalo para Maix. Si falla un clip se intenta la síntesis española del dispositivo. Silenciar también desactiva estas llamadas.

Start pausa y reanuda; B permite volver desde la pausa, el resultado o un diálogo. En dúo el primer mando controla a J2 y el segundo a J1. En el HUD, ⚠ indica herida, ◆ escudo temporal, » velocidad y ◇ la defensa frontal de Muro. Si el teclado omite combinaciones probá el preset alternativo (IJKL, W y H) o un mando. Evitá asignar a J1 las teclas reservadas para J2 si van a compartir teclado. Los mandos superpuestos aparecen solo cuando el puntero principal es táctil, no por achicar la ventana de PC. En móvil, mové la palanca izquierda hasta el borde para correr o hacia abajo para agacharte. La derecha apunta y dispara. Para un segundo jugador necesitás teclado o mando.

Brasa usa un impulso por salto. Tiza salta más alto y prolonga el puente. Muro bloquea un tiro frontal agachado y debe recargar. El primer impacto hiere; el siguiente tras la inmunidad cuesta una vida. El vacío quita una directamente. Reaparecés en el checkpoint con salud y gracia, sin recuperar enemigos, cajas ni objetos consumidos. En solitario se recoge el puente; en dúo no se le retira al compañero. Reiniciar conserva al agente y restablece la partida.

Dispará a ON para desplegar el puente y encender la torreta, a OFF para invertir el circuito. Rompé las cajas marcadas con una X. Las frutas desbloquean Ráfaga (6), Turbo (7) y Escudo intermitente (8). Cambiá el poder sin perder el anterior. Los rescates dan créditos locales una vez por civil, zona y agente principal. No hay dinero real. Los logros, las preferencias y el vestuario se guardan en el navegador si permite almacenamiento.

### Emboscadas

En cada misión, los enemigos pueden llegar desde el frente, por detrás y desde arriba. Cuando veas «¡Alien por atrás!», apuntá hacia atrás aunque sigas avanzando. Si aparece «¡Dron desde arriba!», apuntá en diagonal. En cooperativo los refuerzos esperan a que avance el último jugador. Cada emboscada ocurre una sola vez por zona y partida.

### Rutas (spoilers)

- Terminá la misión 10 sin completar el Nido ni rescatar a los 20 civiles: **Cuarentena**.
- Rescatá a los dos civiles de cada nivel y terminá sin completar el Nido: **Rescate**.
- Después del jefe de la misión 1 o 6, saltá al portal violeta, vencé a la bestia y salí del Nido. Al terminar la misión 10 se activa **Señal restaurada**, con prioridad sobre los otros finales.
- En el selector o en partida: ↑ ↑ ↓ ↓ ← → ← → B A activa una frecuencia pirata.

## Compilar desde el código fuente

El [repositorio público](https://github.com/Maicololiveras/relevo-la-ultima-senal) incluye el código y las pruebas de la versión 2D, los recursos que usa el juego y el bestiario. No incluye herramientas privadas ni el prototipo 3D.

Desde la raíz del código fuente, con Node 24, sin instalar paquetes:

```sh
node --test
node build.mjs
```

Ejecutá el comando de servidor de tu sistema desde la carpeta `dist/` y abrí la misma URL local. Volvé a compilar después de editar. Node elimina las anotaciones TypeScript, pero no comprueba tipos. Para un VPS serví **solo el contenido de `dist/`** en un sitio estático con HTTPS y tipos MIME para módulos JS, WAV, MP3 y MP4. No uses el servidor local de prueba como servidor público.

`src/physics.ts`: movilidad y salto. `src/weapons.ts`: daño, velocidad, duración y cadencia. `src/levels.ts`: mapas, salud y relés. `src/game.ts`: IA, ataques y objetivos. `src/fruit.ts`: poderes. `src/animation.ts`, `src/scenery.ts`, `src/render.ts`: dibujo y efectos. `src/portraits.ts`: retratos SVG. `src/wardrobe.ts`: colores y peinados. `artifacts/poses/*.png`: originales editables en píxeles, 4×4 celdas de 48 px, ancla (24,44). Orden: reposo, dos pasos, dos carreras, despegue, ascenso, caída, aterrizaje, agachado, paso bajo, disparo, contratiro, impacto, derrota, habilidad.

## Herramientas y modelo utilizado

Desarrollo asistido por **GPT-6.3 Astra** (`gpt-6.3-astra`, proveedor OpenAI Codex) en Gentle Shell. Se usó para implementar y revisar código, preparar recursos y automatizar pruebas. El juego no llama a un modelo de IA durante la partida: la simulación y las decisiones de los enemigos se ejecutan localmente en TypeScript y Canvas 2D. Los retratos son SVG y las animaciones usan hojas PNG. El prólogo incluye una toma en primera persona de 11 segundos, con el volumen del tráiler. Con movimiento reducido se omite esa toma. **Archivo de Maix**, en el menú, repite las escenas que ya viviste. El tráiler combina cinemáticas y capturas del motor.

Música: diez temas de misión y cuatro temas de jefe en `artifacts/audio/`. El Nido conserva el tema de Gentle Stream, chiptune 120 BPM, seed 7319, 16 compases. Efectos y rugidos sintetizados con Web Audio; las 80 líneas tácticas forman parte del catálogo de grabaciones. Las cinemáticas son tomas de Blender con animación de cámara y efectos en posproducción.

`tests/traversal.test.mjs` recorre las diez misiones con entradas simuladas, sin editar el mapa, la posición ni la salud.

## El mapa y la Forja

Desde **Pausa** en cada sector principal elegí subnivel A o B. Volvé al sector para retomar la partida suspendida. Evitá el ácido y anticipá los refuerzos variables. Podés repetir sectores desde el mapa. Para revelar **El Sol Hueco** en el menú, ganá las 10 principales, las 20 secundarias del mapa y los 20 interiores en la misma dificultad.

La primera baja y luego una de cada tres sueltan una moneda. Recogela con cualquiera de los jugadores: vale un crédito, o dos en los interiores y el Nido. La Forja muestra la pieza equipada, el cambio al sustituirla y el siguiente rango. Cada rango individual cuesta **1 crédito** y suma **5 %** de la base, hasta cuatro rangos (+20 %). Las armas mejoran el daño por proyectil, la ropa la velocidad y las armaduras el tiempo de protección tras un golpe. El color no cambia las estadísticas. Las mejoras generales son independientes.

Cada ropa y armadura de la Forja tiene además una ventaja propia, para los dos jugadores:

| Pieza | Ventaja |
| --- | --- |
| Base | 0,5 s más de protección al reaparecer |
| Océano | Escudo y velocidad duran 1 s más |
| Aurora | Atrae las monedas cercanas |
| Ligera | Corrés un 5 % más rápido |
| Blindada | Absorbe 1 golpe por misión |
| Titán | Absorbe 2 golpes por misión |

La primera victoria en cada dificultad paga 10 créditos contra El Sol Hueco.

## Dificultad

| Modo | Cómo se juega |
| --- | --- |
| Historia | 5 vidas, disparos más lentos y más pausa entre ataques |
| Arcade | 3 vidas, el combate original |
| Pesadilla | 3 vidas, ráfagas dobles, menos pausa y jefes que alternan patrones desde la primera fase |

La vida de los enemigos también cambia, y cada modo llena más los recorridos:

| Enemigos en total | Historia | Arcade | Pesadilla |
| --- | --- | --- | --- |
| 10 misiones | 937 | 1.134 | 1.344 |
| 20 operaciones | 356 | 452 | 615 |
| 20 cavernas | 449 | 587 | 690 |

A eso se suman llegadas al azar durante la partida: voladores que bombardean o caen en picada, francotiradores en las plataformas y morteros en el suelo. Si te quedás arriba, llegan más voladores. Lo que aparece a la vista se anuncia antes con una marca roja.

## Cavernas

Cada sector esconde dos cavernas y cada operación una, con entrada en el camino. Parate en la boca y agachate para bajar; el nivel te espera donde lo dejaste. También se entra desde Pausa. Son oscuras y están infestadas: conviene llegar con mejoras de la Forja. La primera victoria en cada una paga 5 créditos.

El aviso antes de cada ataque dura lo mismo en los tres modos.

Abrí **Mapa de misiones** en el menú principal. Cada sector alcanzado habilita dos operaciones: A (accesible, rescatar a dos civiles) e I (intensa, eliminar dos élites). Volvé a la salida para completar el encargo. El mapa registra el avance de cada dificultad sin alterar tus rescates de campaña.

La primera victoria en cada misión por dificultad paga 6 créditos en la campaña o en una operación intensa y 3 en una accesible. En **Forja**, cada rango de armadura, potencia o habilidad cuesta 3 créditos, hasta tres rangos. Pulso gemelo y Láser pesado cuestan 6 cada uno. Los créditos son los mismos del vestuario. Las cinco armas originales siguen siendo gratuitas. Usá el arma 1 para el pulso doble y la 3 para el láser pesado. Cada rango de armadura absorbe un impacto por misión para el equipo; la potencia suma 20 % del daño base y la habilidad acelera la carga de Maix o mejora el impulso aéreo.

## Recuerdos de Maix

Los sectores 2, 5, 8 y 10 empiezan con recuerdos en primera persona. Hay otros cuatro ocultos: explorá los dos accesos al Nido en 2D y rescatá a los dos civiles del laboratorio y de la colmena en una misma misión principal. Las operaciones secundarias no interrumpen el combate con recuerdos.

Mientras Maix recuerda, el combate se detiene. Podés saltar la escena con el botón, Enter o Escape. Los recuerdos usan el volumen del tráiler y, con movimiento reducido, muestran solo el relato.

## Alcance de la versión estable

La versión 0.5.2 no incluye un modo 3D jugable. Las cinemáticas y los recuerdos en primera persona forman parte de la campaña 2D. La exploración y el combate con disparos en 3D quedan para una versión futura.

## Trabajo futuro · versión 2.0

Multijugador en línea con partidas compartidas. No está implementado en esta versión. El cooperativo local para dos jugadores sigue disponible.
