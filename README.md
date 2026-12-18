# The Pibardos: Fight Club · La Esquina · combate ilustrado

Abrí **dist/index.html** en el navegador y presioná **Enter**. Dos jugadores locales, sin servidor ni descargas. Para jugar una revancha, presioná Enter después del resultado. Esc o un clic pausa y reanuda.

| Acción | Jugador 1 | Jugador 2 |
|---|---|---|
| Movimiento, salto y agacharse | WASD | Flechas |
| Ligero / medio / fuerte | F / G / H | U / I / O |
| Dash / agarre | R / T | J / K |

Retrocedé para bloquear. Combiná atrás y abajo contra ataques bajos. Abajo + ligero golpea abajo; usá medio durante el salto para un aéreo. El agarre vence a la defensa de cerca. Probá encadenar ligero, medio y fuerte al conectar. Con 100 de energía, usá Y (J1) o L (J2) en el suelo a corta distancia. B en el inicio o los resultados alterna la práctica con 100 para ambos en cada round. La energía se gasta incluso al fallar.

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

Antes de pelear, elegí el escenario con **1–5** o hacé clic en su miniatura: Larrap, El Mc, Fábrica Dharma, Error 500 o Gesell. **Esc** y después **C** permite cambiar la selección. La revancha conserva el escenario. M alterna el audio.

Las [reglas de combate](docs/COMBAT_SYSTEM.md) detallan las pasivas. Cada personaje dispone de doce poses, no de ciclos de animación completos. Versus local sin CPU, mandos ni controles táctiles por ahora. Las fotos privadas no se distribuyen.
## Desarrollo local

Con Node 24.13.1, desde la raíz:

- `node --test tests/duel.mjs`: reglas del duelo.
- `node build.mjs`: genera el HTML autónomo desde shell.html y ocho módulos TypeScript en orden explícito. El ensamblador admite las importaciones estáticas con punto y coma del prototipo, no es un empaquetador general.
- Con TypeScript 5.9.3 disponible: `tsc --noEmit --noUnusedLocals --noUnusedParameters --noFallthroughCasesInSwitch --noImplicitReturns`.
- Con Playwright 1.61.1 y Chromium instalados localmente: `node tests/browser.mjs`, `node tests/roster.mjs` y `node tests/cadence.mjs`. TOOL_ROOT puede apuntar a otra carpeta que contenga node_modules y reciba las capturas. La prueba de cadencia simula frecuencias de dibujo, no mide FPS físicos.

Ver [plan y pruebas pendientes](docs/IMPLEMENTATION_PLAN.md).
