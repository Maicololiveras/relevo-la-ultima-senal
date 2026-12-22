# RELEVO: La última señal — Plan recomendado para el Capítulo II

**Estado: en marcha.** Ya están en el código el registro de la victoria sobre El Sol Hueco, la apertura corta, las entradas de los diez sectores, la galería («Archivo de Maix») y los finales actuados. El juego ya está en la web. Siguen pendientes Arcade Jam y el Capítulo II. El resto del documento conserva la propuesta original. Base de referencia: [0.5.2 · 2127c28](https://github.com/Maicololiveras/relevo-la-ultima-senal/commit/2127c28d107d04ef10b675c14d76bb5c332876e3). Este plan no cambia la versión publicada ni fija una fecha de entrega.

La recomendación es continuar la historia en 3D, no repetir las diez misiones desde otra cámara. Primero hay que guardar el desenlace del capítulo 2D. Después, probar que las decisiones del jugador se sienten en un distrito pequeño antes de construir el resto del mundo.

## Orden recomendado

| Etapa | Alcance | Cuándo darla por terminada |
| --- | --- | --- |
| 1. Cierre del capítulo 2D | Registrar la victoria sobre El Sol Hueco y unificar la continuidad entre Historia y Mapa. | Al recargar se conserva la victoria sin perder puestos, equipo ni progreso anterior. |
| 2. Juego en la web | Evaluar GitHub Pages para jugar por HTTPS sin instalar Python. Conservar el ZIP. | Una visita nueva permite jugar y una segunda recupera la partida del mismo sitio y navegador. |
| 3. Arcade Jam, si hay concurso | Diez sectores, tres vidas compartidas por recorrido, puestos, vidas extra y clasificación local independiente. | Se puede ganar al terminar el sector 10 sin completar las otras 40 actividades ni alterar Historia. |
| 4. Continuidad narrativa | Prólogo corto, diez entradas y salidas, galería y epílogo del jefe oculto. | Ver u omitir cada escena deja el mismo estado jugable y no duplica recompensas. |
| 5. Primer distrito 3D | Reutilizar el prototipo existente para una misión completa de un jugador. | Se puede explorar, conversar, combatir, concluir la misión y volver a cargar el resultado. |

Si se confirma un concurso con fecha cercana, revisar primero sus bases y adelantar las etapas 2 y 3. Sin concurso confirmado, dejar Arcade Jam en espera. No confundir este recorrido con la dificultad Arcade.

**Guardado web:** el progreso de `127.0.0.1` no aparece automáticamente en GitHub Pages. Avisarlo antes de invitar a cambiar de dirección. No prometer una transferencia hasta definirla y probarla.

## Cómo abrir el Capítulo II

**Basta una dificultad**, pero las 10 misiones principales, 20 operaciones, 20 interiores y la victoria sobre El Sol Hueco deben corresponder a esa misma dificultad. No sumar resultados de partidas en dificultades distintas.

| Estado | Resultado esperado |
| --- | --- |
| 49 de 50 victorias | El Sol Hueco sigue bloqueado. |
| 50 de 50 victorias | Se habilita el jefe, no el Capítulo II. Entrar, perder o reiniciar no cuenta como victoria. |
| 50 de 50 y jefe derrotado | Guardar la victoria antes del epílogo. Cerrar la pestaña durante la escena no debe quitar el acceso. |
| Acceso ganado, pero capítulo aún no publicado | Conservar el derecho de acceso. No ofrecer una entrada a una pantalla vacía. |

En la 0.5.2 no hay un registro específico de la victoria sobre El Sol Hueco. Conservar los avances anteriores sin inventar victorias: quien ya lo derrotó sin registro tendría que repetir únicamente ese combate si mantiene el 50/50. Si el navegador deniega el almacenamiento, indicar que el avance solo durará la sesión.

Mostrar la tarjeta del Capítulo II **cuando exista una zona jugable**. Entonces, si está bloqueada, explicar qué falta. Comprobar el acceso también al entrar al capítulo y cargar el motor 3D solo al abrirlo. Mantener separados el desbloqueo, la disponibilidad del contenido y el estado de la cinemática.

Historia y Mapa compartirían el progreso por dificultad. «Continuar historia» recuperaría el puesto; «Nueva historia» pediría confirmación antes de reemplazar datos. Repetir un sector no debería reducir el mayor avance alcanzado ni revelar sectores bloqueados.

## El hilo narrativo: tres golpes

Los amigos de Maix se reconocían por tres golpes. La Colmena aprendió a imitarlos. El jugador descubre poco a poco por qué ya no puede confiar en una voz conocida.

**Prólogo propuesto, 12–20 segundos:** Maix duerme en el tren. Tres golpes en el vidrio. «Maix, despertá». Un destello muestra la ciudad en peligro y el Relevo lo devuelve cinco años atrás. «Esta vez volvemos todos». Corte al andén: hay dos civiles por encontrar. Reservar la explicación de las monedas y las mejoras para la primera compra en la Forja.

Conservar el despertar y el prólogo largo en una galería voluntaria. Para cada entrada de misión, usar 3–6 segundos de acción con sprites de 16 bits. La salida deja una pista para el siguiente sector.

| Sector | Pista que conecta la historia |
| --- | --- |
| 01 · Andén infectado | Tras los tres golpes, el primer rescate deja una pista sobre Omega. |
| 02 · Ciudad en ruinas | Los semáforos repiten la señal y señalan la torre. |
| 03 · Laboratorio Omega | Una semilla aprendió a imitar voces de auxilio. |
| 04 · Selva contaminada | Las raíces golpean al ritmo del convoy que propagó la semilla. |
| 05 · Convoy blindado | Maix oye su propia respiración por radio. El cable conduce al mar. |
| 06 · Base submarina | El sonar activa cuerpos de metal. Maix deja de transmitir. |
| 07 · Fábrica de cíborgs | «Abran el cielo». La fábrica está construyendo un ejército. |
| 08 · Invasión orbital | La grieta lunar revela cómo la invasión siguió las llamadas. |
| 09 · Colmena alienígena | Las voces anticipan las palabras de Maix: también copian recuerdos. |
| 10 · La última señal | De vuelta en el andén, Maix espera antes de responder y corta la falsa transmisión. |

La Voz del Vacío sigue cerrando la misión 10. Conservar los tres finales: Cuarentena, Rescate y Señal restaurada. Los rescates y el Nido cambian las consecuencias, no añaden requisitos de acceso.

**Epílogo de El Sol Hueco:** la radio queda en silencio. Maix golpea tres veces una puerta. Le contestan desde el otro lado, sin radio. Al cruzar el umbral, la cámara sigue al equipo en profundidad. Conservar las siluetas, las insignias y el casco cerrado con visor oscuro de Maix.

Reutilizar las 92 voces locales y el mismo motor para las frases nuevas. Evitar diálogos superpuestos, bajar la música durante las voces y respetar silencio, subtítulos y movimiento reducido. Permitir omitir desde el primer fotograma. No repetir automáticamente escenas vistas o saltadas al cambiar la dificultad o recuperar un puesto.

## Primera misión 3D: La ciudad que volvió a respirar

Empezar en el andén reconstruido, sin enemigos. Un civil rescatado reconoce al agente y le pide recuperar una señal en el límite del barrio. El trayecto enseña cámara y orientación. Tras un combate breve, el jugador vuelve al andén y encuentra una consecuencia visible de su decisión. Guardar ese cambio y comprobar que persiste al regresar.

- Revisar el prototipo 3D privado antes de ampliar el motor. La primera prueba sería individual; mantener el cooperativo local 2D.
- Conservar agente, ropa, colores y configuración. Adaptar diálogos y personajes al final y los rescates registrados. Si falta información, no atribuir al jugador decisiones que no tomó.
- Definir equivalencias de armas, armadura, mejoras y créditos después de probar el combate. Evitar duplicar saldos o gastar dos veces la misma recompensa.
- Medir carga, fluidez y memoria antes de ampliar a **Los barrios sin voz**, **El observatorio de la grieta** y **El otro lado**. Introducir un conflicto nuevo en vez de resucitar al jefe anterior.

## Verificación previa a una futura publicación

Partir de las 327 pruebas públicas de la versión de referencia. Agregar casos para el desbloqueo, datos dañados, almacenamiento denegado, dos pestañas, cambio de dificultad y acceso directo al Capítulo II. Probar también pérdida de foco, vídeo fallido, omisión y reanudación sin doble transición.

Separar los resultados automatizados de una campaña manual y de las pruebas en teléfono y mando físicos. Ninguna etapa implica por sí sola autorización para desplegar, cambiar la etiqueta o reemplazar la descarga de la 0.5.2.
