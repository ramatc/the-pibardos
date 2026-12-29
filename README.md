# The Pibardos: Fight Club · La Esquina · combate ilustrado

Durante una pelea, soltá los controles y usá Q (J1), Shift derecho (J2), LT en el mando o Prov. en pantalla. El diálogo depende del rival y se interrumpe al recibir un golpe. No consume energía ni modifica el daño. Los créditos están en Opciones → Ver créditos.

En la portada, usá las flechas y Enter, la cruceta y A o tocá un modo. La animación no bloquea los controles: Enter o Start entran a Versus si no cambiaste la selección. **Intro: sí/no** recuerda tu preferencia en este navegador. Después de iniciar una pelea, el acceso **Último** (R o RB en la portada) vuelve a abrir ese modo, no reanuda la pelea. Sin almacenamiento local se puede jugar igual. Esc retrocede un paso. Escuchar tema reproduce la música de inicio; M controla el sonido durante la selección y el combate.

Abrí **dist/index.html** en el navegador y presioná **Enter**. Dos jugadores locales, sin servidor ni descargas. Al terminar la pelea, el resultado queda protegido durante 1,5 segundos. Soltá los botones y esperá a que aparezcan las opciones. Para jugar una revancha, volvé a pulsar Enter, A del joystick o tocá la pantalla. Esc o un clic pausa y reanuda.

| Acción | Jugador 1 | Jugador 2 |
|---|---|---|
| Movimiento, salto y agacharse | WASD | Flechas |
| Ligero / medio / fuerte | F / G / H | U / I / O |
| Dash / agarre | R / T | J / K |

Retrocedé para bloquear. Combiná atrás y abajo contra ataques bajos. Abajo + ligero golpea abajo; usá medio durante el salto para un aéreo. El agarre vence a la defensa de cerca. Probá encadenar ligero, medio y fuerte al conectar. Con 100 de energía, usá Y (J1) o L (J2) en el suelo a corta distancia. B en el inicio o los resultados alterna la práctica con 100 para ambos en cada round. La energía se gasta incluso al fallar.

**Fichas de luchador:** en la selección, tocá Ver ficha sobre un retrato, presioná V (J1) o Y en el mando. Cambiá de luchador con las flechas o la cruceta. Espacio o A muestra cada especial por turno; también podés tocar su fila. Esc o B vuelve sin cambiar la pelea. La vista previa usa una simulación independiente, sin otorgar victorias. Los valores son de base por impacto, sin bonificaciones ni reducción por combo. La ficha usa los controles del jugador que eligió al luchador (J1 si ambos o ninguno lo eligieron). Las medallas son del medallero real local; las victorias y el mejor avance en Carrera corresponden al progreso de desbloqueo virtual de este navegador.

Durante el combate la arena ocupa el espacio disponible y oculta la navegación. Esc, Start o un toque en la arena abren la pausa con movimientos y secuencias de golpes según la configuración. Para usar pantalla completa, activala desde Opciones.

Para aportar tomas y probar el canal de voces, consultá la [guía de grabación](docs/VOICE_RECORDING_GUIDE.md). El juego no requiere grabaciones para funcionar.

## La Esquina · estilos

Antes de empezar o pedir revancha, usá E para J1 y P para J2. Enter confirma a los dos. El estilo solo cambia el daño y la recuperación del golpe fuerte (H / O); no acelera la preparación. La elección se mantiene entre rounds.

| Estilo | Daño base | Recuperación a 60 Hz |
|---|---:|---:|
| Equilibrio | 120 | 23 cuadros |
| Potencia | 145 | 31 cuadros |
| Velocidad | 95 | 15 cuadros |

## Elegir luchadores

A / D para J1 y ← / → para J2. También podés hacer clic primero en la tarjeta de J1 y después en la de J2. Enter inicia la pelea o salta el versus. Los dos pueden elegir al mismo luchador: J2 lleva una variante dorada. Esc muestra la lista de movimientos. C en pausa o resultados vuelve a la selección y descarta la partida actual.

| Luchador | Especial (E / P) | Hacia el rival + especial | Abajo + especial | Definitiva |
|---|---|---|---|---|
| Rama | Error 404 | Overclock | PR del día | El último deploy |
| Lizorzo | Onda sonora | Freestyle | Bass Drop | 925 — Volvió el viejo Lizorzo |
| Gasty | Gank | Tilt | Push a producción | Pentakill de Mataderos |
| Llanos | Turno tarde | Flash | One Tap | Turno completo en Dharma |

**Rama + Nina.** En El último deploy, Nina acompaña a Rama. Nina toma impulso, salta al mismo tiempo que el golpe final y aterriza junto a Rama. Dieciocho luces, una por cada año juntos, siguen su salto. Con movimiento o destellos reducidos, aparecen juntos en la placa fija.

## Modos

### Carrera · La última noche

**Más lugares** abre la invitación al Mc y una actividad propia del luchador en la oficina, el estudio o la fábrica. Elegí un plan por fecha sin gastar la salida. [Horarios y recursos](docs/BARRIO.md).

**Finales y epílogo.** Después de Gesell, cada luchador tiene un cierre distinto según gane o pierda la final. Elegí **Ir al Mc** para reunir a los cuatro en *El bajón*. Avanzá con **Siguiente** o tocá un retrato para leer su intervención. La última respuesta recuerda la historia opcional del protagonista. Si no la jugaste, hay una respuesta alternativa. Podés volver desde **Carrera → Ver final** sin reiniciar la temporada.

Prueba de finales: `node tests/endings.mjs` después del build.

**Desafíos del barrio.** Elegí una parada y tocá ▶ para jugar durante 20 segundos. En teclado usá Tab y Enter. Con 5 aciertos o más al terminar, ganás $200 una sola vez por personaje y fecha, entre todos los desafíos. Podés seguir practicando. Omitir o cambiar de lugar cancela el intento sin gastar la salida, dinero, tiempo del barrio ni energía.

| Lugar | Desafío |
|---|---|
| Gimnasio | Pulso de hierro: frená la barra en verde. Con movimiento reducido, esperá la indicación de texto. |
| Plaza | Freestyle: elegí la rima. |
| Estación | Código en tránsito: completá la secuencia numérica. |
| Casa | Reflejos de sofá: tocá el botón encendido. |
| Laburo | Horno de Dharma: elegí el pan de cada pedido. |
| Cancha | Paseo de mascotas: ayudá a Nano, Chiqui y Biggie. |

**Penales en la Cancha de Chicago.** En Carrera → Cancha, elegí Patear penales o Atajar penales. Tocá izquierda, centro o derecha (teclas 1, 2 y 3). Para patear, buscá un sector libre mientras se mueve el arquero. Para atajar, esperá la señal amarilla y elegí ese lado. Tenés tres segundos por intento. Cuatro aciertos en cinco penales dan el mismo premio de $200 de la fecha, no uno adicional. Omitir cancela la tanda.

En la tanda aparecen tu luchador y el rival de la fecha con sus aspectos equipados. Los retratos indican quién patea y quién ataja. Al cambiar de modo se invierten los roles.

Después del build, ejecutá `node tests/minigames.mjs` y `node tests/penalties.mjs` para probar las dos versiones con reloj simulado.

**Llanos · Cumple en Dharma.** En Laburo, elegí Hacer un turno. Una vez por carrera podés pasar por el cumpleaños de su hermana (+2 h, hasta las 23:00) o mandar un audio. Las dos opciones pagan el turno y entregan el vale de pizzería. Si salís antes de elegir, el turno no se cobra. Volvé a Laburo para leer la respuesta guardada.

**Historias del barrio.** Buscá el sobre en el mapa. Las siguientes decisiones son opcionales, no gastan la salida de la fecha y quedan guardadas hasta empezar otra carrera con ese personaje. Podés volver al lugar para leer el mensaje.

| Personaje | Lugar | Decisión |
|---|---|---|
| Rama | Estación | Reservar el asiento para Gesell ($300) o armar la lista (1 h). |
| Lizorzo | Casa | Mezclar la toma de Larrap (2 h) o grabar en vivo (15 % de energía). |
| Gasty | Cancha | Jugar la revancha (20 % de energía) o relatar la final (1 h). |

Prueba: después de generar ambos formatos, ejecutá `node tests/stories.mjs`, `node tests/dharma.mjs` y `node tests/legacy.mjs`.

**[Mapa del barrio](docs/BARRIO.md)** · Al elegir a tu luchador, seguí la estrella por el gimnasio, la plaza y la estación. Antes de cada pelea tenés una salida opcional: descansá en Naón, mirá a Chicago o hacé un turno y canjeá tu vale en la pizzería. El beneficio de la salida dura una fecha.

Entrá a **Carrera** y elegí un luchador. Antes de cada pelea entrená una habilidad y respondé al grupo. Ambas decisiones suman un nivel. Foco suma 10 puntos de energía al empezar cada round, Técnica acorta la recarga de los especiales en 6 cuadros por nivel y Guardia suma 3 puntos adicionales de energía por bloqueo. Son mejoras exclusivas de Carrera.

Jugás como J1 contra tres rivales en dificultad creciente. Las derrotas también hacen avanzar la historia. En la final de Gesell hay revancha contra quien más daño te hizo entre quienes te ganaron; si estás invicto, se consideran los tres. A igual daño, se elige el primer encuentro. La cuarta pelea define el desenlace. Usá Enter después de cada resultado para seguir.

Cada luchador tiene su propio guardado automático en el navegador. Al salir en plena pelea se conserva la preparación y se reinicia la pelea al volver. Al terminar, podés confirmar otra temporada para ese luchador. Si el navegador bloquea el almacenamiento, el progreso solo dura la sesión. Abrí el mismo archivo con el mismo navegador para retomar.

Pruebas: npm test incluye las reglas de temporada. Con el HTML compilado y Playwright disponible, ejecutar `node tests/career.mjs` para recorrer las cuatro peleas y comprobar la persistencia.

### Otros modos

El menú superior está disponible en la selección, en pausa (Esc) y al terminar una partida. Elegir otro modo abandona la pelea. La selección inicial es Versus.

- **Arcade:** A/D o clic para elegir tu personaje. Elegí la dificultad antes del luchador y revisá el recorrido de tres peleas con Enter. Confirmá de nuevo para pelear. De cerca, encadená ligero → medio → fuerte (F → G → H por defecto) al conectar. Enter avanza o reintenta la pelea perdida. La dificultad de Opciones se aplica a entrenamiento y torneo, no a la escalera de Arcade.
- **Pibardolimpiadas:** asigná teclado, mando o CPU a cada participante. En cada cruce, el primero usa J1 y el segundo J2 si juegan con teclado. Activá el bronce antes de la primera semifinal. Elegí escenario y presioná Pelear. Enter después del resultado abre el cuadro o el podio. El cuadro en curso se mantiene solo hasta recargar.
- **Formato y escenarios:** antes de la primera pelea elegí al mejor de 3 o 5 rounds (2 o 3 victorias). Los empates no suman. El formato se conserva durante toda la copa o liga. En Escenario, **Azar por round** sortea una sede al comenzar la pelea y cambia de sede en cada round sin repetir la anterior. Podés volver a un escenario fijo entre peleas.
- **Entrega de medallas:** al terminar la copa o liga, el podio entrega las medallas por orden de puesto. Podés repetir o saltar la animación sin cambiar los resultados. Con movimiento reducido, el podio se muestra directamente.
- **Presentación de torneo:** antes de cada pelea se muestran la instancia y el escenario. En la final y el bronce, SF indica el marcador de cada semifinal desde la perspectiva del luchador. En la liga se muestran posición y victorias (G). Enter salta la presentación.
- **Cuadro de eliminación:** usá **Sortear cruces** antes de la primera pelea para cambiar los rivales sin mover los controles. El cruce actual aparece en amarillo. Los ganadores avanzan a la final y, si activaste el tercer puesto, los perdedores juegan por el bronce. El cuadro completo queda debajo del podio.
- **Todos contra Todos:** activá esta opción en Pibardolimpiadas antes de la primera pelea. Cada participante enfrenta una vez a los otros tres. La tabla ordena por victorias, luego por diferencia de rounds ganados y perdidos y, si persiste el empate, por el orden de participantes. Los tres primeros suben al podio sin partido de bronce.
- **Estadísticas de la sesión y rivalidades:** abrí los desplegables del torneo para ver destacados, últimos cruces y resultados por pareja. Incluyen peleas terminadas de liga y eliminación, incluso entre CPU. Se reinician al recargar y no modifican el medallero real. [Cómo se calculan](docs/CUP.md#estadísticas-locales).
- **Entrenamiento:** Enter inicia sin presentación. V alterna quieto, guardia y CPU. N alterna energía infinita, Z vida infinita, X muestra áreas de contacto aproximadas y Retroceso reinicia. El historial indica las teclas de J1 y el panel muestra combo, máximo y daño. El reloj no corre.
- **Salón de la Fama:** los datos reales son fijos. Se guardan hasta 100 resultados virtuales recientes (Versus normal, peleas Arcade y medallas de torneos completos). El navegador puede limitar el almacenamiento local, especialmente al cambiar el archivo o abrirlo en privado.
- **Opciones:** volumen, CPU, sacudida, destellos, movimiento, pantalla completa y asignación de mandos. Los mandos se consultan durante la pelea; para cambiar de modo usá LT/RT. En la selección, cruceta horizontal para elegir, X para estilo, LB/RB para escenario y A para confirmar. En paneles, arriba/abajo mueve el foco e izquierda/derecha ajusta valores. B vuelve. Start pausa o reanuda. Si se desconecta un mando en uso, la pelea se pausa.

## Versus

Antes de pelear, elegí el escenario con **1–9** o **0**, con **LB/RB** en el mando o tocando su miniatura. Los cinco accesos originales no cambian: Larrap, El Mc, Fábrica Dharma, Error 500 y Gesell. **6** abre el Andén de Liniers; **7**, el Potrero de Mataderos; **8**, la Terraza de Naón; **9**, la Pizzería de guardia, inspirada en Las Margaritas; y **0**, el Gym Ateneo. **Esc** y después **C** permite cambiar la selección. La revancha conserva el escenario. M alterna el audio.

Cada pelea empieza en el escenario original. Desde el segundo round llueve en Larrap, el Mc sigue abierto a las 03:17, Dharma entra en el turno de las 04:00 y Error 500 anuncia una caída de producción. En Gesell se encienden las luces del parador y la luna se refleja en el mar. La revancha vuelve a la versión original. Reducir movimiento deja los efectos de fondo estáticos.

Durante un K.O. entre rounds, Larrap pide otra con un ecualizador que reacciona al festejo. Si pelea Lizorzo, lo pide por su nombre. En Gesell pasa una avioneta con el mensaje «¡Una más y volvemos!». En Fábrica Dharma se quema el pan de la cinta. En Error 500 se encienden las luces rojas y aparece «404 · HP NOT FOUND». En Liniers llueve y un tren cruza el fondo entre rounds; en el Potrero, los reflectores toman protagonismo desde el segundo round. En la Terraza de Naón se destacan las ventanas encendidas y en la Pizzería de guardia, el resplandor del horno. En el Gym Ateneo cambia la luz sobre el piso al segundo round. Son efectos visuales: no cambian el daño ni la duración del round.

Las [reglas de combate](docs/COMBAT_SYSTEM.md) detallan las pasivas. Cada personaje dispone de doce poses, no de ciclos de animación completos. El combate admite teclado y mandos estándar. En horizontal hay [controles táctiles para J1](docs/TOUCH.md). Las fotos privadas no se distribuyen.
## Presentación de combate · Fase 6

El cartel del atacante muestra el daño real, la intensidad, los contragolpes y las cadenas. La defensa tiene un aro celeste y su propio sonido. La franja naranja de la barra muestra la vida recién perdida. Los efectos no alteran el reloj ni el daño.

En Larrap, Gesell o cualquier pelea con Lizorzo, buscá a Nano a la izquierda y a Chiqui y Biggie a la derecha. Son espectadores, no objetivos. En Opciones, reducir movimiento desactiva el seguimiento de cámara y las cortinas. Reducir movimiento o destellos reemplaza las definitivas animadas por una placa fija de igual duración. M silencia el juego.

Con el HTML compilado y Playwright disponible, ejecutar `node tests/polish.mjs` para verificar las nuevas señales y la caché del escenario.

## Sprint 2 · Carrera 2.0

Ver [informe de pruebas, limitaciones y distribución](docs/QA.md). Estas comprobaciones son locales; no realizan un despliegue.

## Desarrollo local

Con Node 24.13.1, desde la raíz:

- `npm test`: duelo, CPU, torneo, balance, temporada y álbum.
- `npm run build`: genera la versión autónoma en `dist/index.html` y la versión web en `dist/web/`. El ensamblador usa `shell.html` y los módulos TypeScript en orden explícito; admite importaciones estáticas con punto y coma.
- Con TypeScript 5.9.3 disponible: `tsc --noEmit --noUnusedLocals --noUnusedParameters --noFallthroughCasesInSwitch --noImplicitReturns`.
- Con Playwright 1.61.1 y Chromium instalados localmente: después del build, ejecutar las [pruebas del candidato local](docs/QA.md#qa-del-build-final). `TOOL_ROOT` puede apuntar a una carpeta que contenga `node_modules` y reciba las capturas. La prueba de cadencia simula frecuencias de dibujo, no mide FPS físicos.

Ver [plan y pruebas pendientes](docs/IMPLEMENTATION_PLAN.md).

## Personalizar controles

En Opciones → Personalizar controles podés intercambiar golpes, dash, agarre, especial, definitiva y provocación. Cada jugador tiene su propio teclado configurado y ambos mandos comparten la misma distribución. Al elegir un botón ocupado, las dos acciones intercambian sus botones. La configuración se guarda en este navegador. Restablecer controles recupera los valores de la tabla sin borrar el progreso.

Los cambios solo se aplican a las acciones de combate. El movimiento, la navegación, la pausa y los botones táctiles conservan su función original.

## Versión web

Para los despliegues desde Git, `vercel.json` fija la salida en `dist/web`. No uses `dist` como raíz: su HTML es la versión autónoma.

Para distribuir la versión liviana, usá `dist/web/` completa, con `index.html` y `art/` juntos. La portada solo pide su propia ilustración. Los escenarios y retratos originales se cargan al entrar, los luchadores al iniciar una pelea, los disfraces al elegirlos o recuperarlos, y el mapa al abrir el barrio. La pelea espera a que estén listos los luchadores.

Para compartir un único archivo sin conexión usá `dist/index.html`, no el HTML de la carpeta web. Prueba local de la versión web: `node tests/web.mjs`.

## Jefe bonus · Mega Hamburguesa

Completá una pelea en El Mc (escenario 2 en Versus). En el Salón de la Fama, elegí Desafiar. Memorizá la serie antes de pulsar Responder y repetila con los botones o las teclas 1, 2 y 3. Cada acierto de serie le quita una vida al jefe. Si fallás, perdés una de tus tres vidas y cambia la secuencia. Superá las series de 3, 4 y 5 movimientos para ganar la figurita legendaria #12. Podés reintentar sin afectar tu historial de peleas.

## Jefe bonus · Bug de Producción

Conseguí **Code Review**: jugá Rama contra Gasty en Error 500 (escenario 4) con victoria humana. Si ya tenés la figurita, entrá directamente al Salón de la Fama. Desafiá al Bug y pulsá **Aplicar parche** o Enter cuando el centro de la línea blanca esté en la zona celeste. Cada acierto acelera la línea y achica la zona. Tres parches restauran el servidor y desbloquean la figurita legendaria #13. Si perdés las tres vidas, podés reintentar.

## Chiqui y Biggie · ¡Salvá las papas!

Ganá con Lizorzo en el Mc para obtener la figurita de Chiqui. Si ya la tenés, buscá el desafío en el Salón de la Fama. Mové las papas hacia el lado contrario del gato que se acerca con las flechas ← y → o los botones. Una respuesta equivocada o tardía les deja una porción. Cada acierto reduce el tiempo disponible. Salvá cinco porciones antes de que se lleven tres para conseguir la figurita épica #14.

## Figuritas secretas

Entrá al Salón de la Fama para ver las catorce figuritas con sus pistas, categorías y rarezas. La colección se guarda en este navegador. Entrenamiento y práctica no cuentan. Los logros de victoria requieren un ganador humano. Para conseguir **El Torito de Mataderos**, ganá 2–0 con Gasty en el Mc (tecla 2 en selección de Versus). El cartel de las 99 papas aparece después de un K.O. entre rounds; no es necesario para desbloquear la figurita. Las siete condiciones originales se mantienen.

**Mascotas:** ganá con Lizorzo en Larrap por 2–0 para conseguir a Nano, en el Mc para Chiqui o en Gesell para Biggie. En Versus, los escenarios se eligen con 1, 2 y 5 respectivamente. Las mascotas miran desde el fondo y festejan los K.O. entre rounds. No participan en las colisiones ni reciben daño. Reducir movimiento desactiva sus animaciones.

Pruebas: `node --test tests/album.mjs` y, después del build, `node tests/torito.mjs`.
## Aspectos alternativos

Cada luchador arranca con su aspecto original. Desbloqueá sus disfraces por cualquiera de estos caminos:

- Primer disfraz: 3 victorias o 2 fechas de Carrera.
- Segundo disfraz: 8 victorias en total o las 4 fechas de una temporada de Carrera, incluida la final.
- Tercer disfraz de Rama: DODO NEÓN (streetwear nocturno), exclusivo por 12 victorias acumuladas con Rama.
- Tercer disfraz de Lizorzo: 925 LIVE (campera roja y auriculares dorados), por 12 victorias acumuladas con Lizorzo.
- Tercer disfraz de Gasty: EL TORITO (El Torito de Mataderos, con camiseta verde y negra), por 12 victorias acumuladas con Gasty.
- Tercer disfraz de Llanos: CUMPLEAÑERO (camisa de fiesta y gorrito para el cumple de la hermana), por 12 victorias acumuladas con Llanos.

Las victorias son por luchador y cuentan desde esta versión en Versus, Arcade, Pibardolimpiadas y Carrera. Solo cuentan peleas completas ganadas por una persona, nunca práctica ni entrenamiento. En Carrera, incluso una derrota suma una fecha. Se reconoce la temporada guardada y se conserva el mejor avance aunque empieces otra.

Tocá SKINS en la selección para ver tu próximo objetivo. Con disfraces disponibles, tocá el centro para avanzar o la flecha izquierda para retroceder. El Salón de la Fama muestra el progreso de todos. Un disfraz equipado antes de esta versión no evita el requisito.

| Luchador | Primer disfraz | Segundo disfraz |
| --- | --- | --- |
| Rama | Baraka | Ragnar |
| Lizorzo | Luffy | Ezreal |
| Gasty | Goku | Ezio Auditore |
| Llanos | Courtois | Chico Bestia |

Cada disfraz tiene un retrato y 12 poses propias. La elección se guarda por personaje en el navegador y se comparte entre ambos jugadores. No modifica las estadísticas.
