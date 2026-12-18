# The Pibardos: Fight Club · La Esquina · combate ilustrado

Abrí **dist/index.html** en el navegador y presioná **Enter**. Dos jugadores locales, sin servidor ni descargas. Para jugar una revancha, presioná Enter después del resultado. Esc o un clic pausa y reanuda.

| Acción | J1 · Rama | J2 · Lizorzo |
|---|---|---|
| Movimiento, salto y agacharse | WASD | Flechas |
| Ligero / medio / fuerte | F / G / H | U / I / O |
| Dash / agarre | R / T | J / K |

Retrocedé para bloquear. Combiná atrás y abajo contra ataques bajos. Abajo + ligero golpea abajo; usá medio durante el salto para un aéreo. El agarre vence a la defensa de cerca. Probá encadenar ligero, medio y fuerte al conectar. Con 100 de energía, usá Y (Rama) o L (Lizorzo) en el suelo a corta distancia. B en el inicio o los resultados alterna la práctica con 100 para ambos en cada round. La energía se gasta incluso al fallar.

## La Esquina · estilos

Antes de empezar o pedir revancha, usá E para Rama y P para Lizorzo. Enter confirma a los dos. El estilo solo cambia el daño y la recuperación del golpe fuerte (H / O); no acelera la preparación. La elección se mantiene entre rounds.

| Estilo | Daño base | Recuperación a 60 Hz |
|---|---:|---:|
| Equilibrio | 120 | 23 cuadros |
| Potencia | 145 | 31 cuadros |
| Velocidad | 95 | 15 cuadros |

Los retratos de selección se leen de art/duo.png y están integrados en el HTML. Son propuestas pendientes de aprobación. En batalla se usan art/rama.png y art/lizorzo.png, con doce poses por luchador. Los cambios de pose no son todavía ciclos completos de animación.

## Alcance

LARRAP — Donde empezó todo. Enter salta el versus; M alterna el audio. En pelea, E y P se convierten en especiales. Sin dirección: Error 404 u Onda sonora. Hacia el rival: Overclock o Freestyle. Abajo: PR del día o Bass Drop. Consultá [reglas y pasivas](docs/COMBAT_SYSTEM.md). Sin CPU, mandos ni táctil en este corte. Las fotos privadas no se distribuyen.

## Desarrollo local

Con Node 24.13.1, desde la raíz:

- `node --test tests/duel.mjs`: reglas del duelo.
- `node build.mjs`: genera el HTML autónomo desde shell.html y siete módulos TypeScript en orden explícito. El ensamblador admite las importaciones estáticas con punto y coma del prototipo, no es un empaquetador general.
- Con TypeScript 5.9.3 disponible: `tsc --noEmit --noUnusedLocals --noUnusedParameters --noFallthroughCasesInSwitch --noImplicitReturns`.
- Con Playwright 1.61.1 y Chromium instalados localmente: `node tests/browser.mjs` y `node tests/cadence.mjs`. TOOL_ROOT puede apuntar a otra carpeta que contenga node_modules y reciba las capturas. La segunda prueba simula frecuencias de dibujo, no mide FPS físicos.

Ver [plan y pruebas pendientes](docs/IMPLEMENTATION_PLAN.md).
