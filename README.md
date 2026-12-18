# The Pibardos: Fight Club · Prototipo 01

Abrí **dist/index.html** en el navegador y presioná **Enter**. Dos jugadores locales, sin servidor ni descargas. Para jugar una revancha, presioná Enter después del resultado. Esc o un clic pausa y reanuda.

| Acción | J1 · Rama | J2 · Lizorzo |
|---|---|---|
| Movimiento, salto y agacharse | WASD | Flechas |
| Ligero / medio / fuerte | F / G / H | U / I / O |
| Dash / agarre | R / T | J / K |

Retrocedé para bloquear. Combiná atrás y abajo contra ataques bajos. Abajo + ligero golpea abajo; usá medio durante el salto para un aéreo. El agarre vence a la defensa de cerca. Probá encadenar ligero, medio y fuerte al conectar. La energía se acumula pero no se gasta en esta fase.

## Alcance

Figuras y arena de prueba originales, no arte definitivo. Ambos usan el mismo conjunto básico de movimientos. Sin CPU, especiales, audio, mandos ni táctil en este corte. Las fotos privadas no se distribuyen.

## Desarrollo local

Con Node 24.13.1, desde la raíz:

- `node --test tests/duel.mjs`: reglas del duelo.
- `node build.mjs`: genera el HTML autónomo desde shell.html y cuatro módulos TypeScript en orden explícito. El ensamblador admite las importaciones estáticas con punto y coma del prototipo, no es un empaquetador general.
- Con TypeScript 5.9.3 disponible: `tsc --noEmit --noUnusedLocals --noUnusedParameters --noFallthroughCasesInSwitch --noImplicitReturns`.
- Con Playwright 1.61.1 y Chromium instalados localmente: `node tests/browser.mjs` y `node tests/cadence.mjs`. TOOL_ROOT puede apuntar a otra carpeta que contenga node_modules y reciba las capturas. La segunda prueba simula frecuencias de dibujo, no mide FPS físicos.

Ver [plan y pruebas pendientes](docs/IMPLEMENTATION_PLAN.md).
