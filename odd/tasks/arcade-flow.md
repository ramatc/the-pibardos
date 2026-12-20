# Arcade flow and combat
Branch: feat/arcade-flow · ask-on-risk · Node + Chromium · forecast 650 authored lines
## Specs
S1 “tenes un menu claro cuando ingresas, luego la dificutldad, y la seleccion de personajes y demas.” Reference https://streamfighting.site/ and supplied screenshots; original Pibardos presentation.
S2 “Ademas, el combate se siente mucho mas fluido, hay combos, lo siento mas concreto.”
S3 “obviamente utilizando todo lo ya desarrollado” and “Obviamente manteniendo los diferenciales de aca”.
## Tasks
T1 S2 S3 · delegated parallel combat logic, tests and docs · complete 638de61, 7763132
T2 S1 S3 · delegated parallel cover and difficulty UI module · complete 150b3e7
T3 S1 S2 S3 · inline integration, arcade route, controls, visuals, regression tests · complete 150b3e7
## Log
L1 Antes de seguir con la expansion, necesito refactorizar un poco el juego, obviamente utilizando todo lo ya desarrollado, pero necesito tomar un poco la arquitectura del siguiente juego, que fue la referencia: https://streamfighting.site/

Ese que te mande se siente como un juego mejor desarrollado, tenes un menu claro cuando ingresas, luego la dificutldad, y la seleccion de personajes y demas. Ademas, el combate se siente mucho mas fluido, hay combos, lo siento mas concreto. Podes adaptar nuestro juego con un poco mas de esa identidad? Obviamente manteniendo los diferenciales de aca
L2 Baseline ed1e7ca, parallel disjoint engine and front-end work. No publishing.
L3 RED three hits counted as two; GREEN 41 simulation checks. Review unavailable: access denied.
L4 Front RED then GREEN. 44 simulation tests and 14 Chromium scripts passed after waiting for opponent loading in simulated time; one navigation timeout passed on retry. Typecheck and build passed. Local standalone ../Pibardos-Arcade.html. 702 UI integration lines including tests. Risk: item 3 (shared controls); independent blocker recheck passed. Native assessment unavailable: repository access denied. No push.
