# Full game · Phase 5
feat/local-duel · ask-on-risk · Node + Chromium · forecast 950 authored lines
## Specs
S1 “Menú.” “Selección.” “Arcade.” “Versus.” “Elegir un personaje y enfrentarse a los otros tres.” “Dificultad progresiva.” “La CPU no debe leer inputs futuros, ignorar reglas de combate ni disponer de daño artificialmente aumentado.”
S2 “Pibardolimpiadas” “Torneo local para cuatro jugadores.” “Semifinales.” “Partido por tercer puesto opcional.” “Final.” “Cuadro de competición interactivo.” “Podio animado.” “Entrega de medallas.” “Historial de campeones.” “Estadísticas individuales.”
S3 “Entrenamiento.” “Vida configurable o infinita.” “Energía infinita opcional.” “Rival inmóvil.” “Rival en defensa.” “Rival controlado por CPU.” “Visualización de hitboxes.” “Historial de inputs.” “Contador de combos.” “Daño total.” “Reinicio instantáneo de posiciones.”
S4 “Opciones.” “Persistir preferencias localmente.” “Historial local.” “Salón de la Fama” “No modificar automáticamente el medallero real cuando alguien gane un torneo virtual.”
## Tasks
T1 S1 CPU · delegated parallel independent engine · done d8a325f
T2 S2 bracket and stats · delegated parallel independent engine · done 94d13be
T3 S1–S4 menu, mode integration, training, preferences, history · inline shared flow · done 482c347, b882ff6, a9b2c01
## Log
L1 Buenisimo, sigamos con la siguiente fase
Use the phase 5 brief, including control and accessibility requirements. Keep the offline build.
T1/T2 RED missing modules → GREEN 6 tests and tsc; 332 lines. Review assessment failed (access denied). T3 RED: no Opciones button.
T3 GREEN strict TypeScript; 35 tests; modes, venues, browser, roster and cadence in Chromium. Verified all three Arcade matches, cup with bronze, history and preference reload, training reset, simulated controllers and unavailable Gamepad API. Individual commits are the rollback boundaries. The shared menu and integration with its browser test stayed cohesive above the 400-line heuristic. 1482 authored changed lines across five units. No publishing. Physical controls, listening, balance, ESLint and native review remain unverified (review access denied).
Risk: none
