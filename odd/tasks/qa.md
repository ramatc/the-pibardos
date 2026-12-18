# QA and local release candidate · Phase 7
feat/local-duel · ask-on-risk · Node + Chromium · forecast 540 lines
## Specs
S1 “Balanceo.” “Tests.” No damage boosts for CPU.
S2 “Responsive.” “Controles táctiles.” “Los controles táctiles no deben tapar los luchadores ni impedir la lectura del HUD.”
S3 “Gamepads.” “Configuración de sensibilidad y dead zones.” “Reconexión de gamepads.” “Navegación de menús mediante teclado y gamepad.”
S4 “Revisión visual.” “Build de producción.” “Documentación.” “Preparación para deploy.” “No afirmar que una funcionalidad fue probada físicamente si solamente fue simulada.”
## Tasks
T1 S1 delegated parallel CPU matchup diagnostics and tuning · done 5427178
T2 S2 delegated parallel touch surface and viewport · done bc2353d
T3 S3–S4 inline input integration, checks and offline packaging · done 8535b96
## Log
L1 Segui
No network publication. Phase 6 baseline: 108 deterministic CPU matches, wins by roster order 8/18/10/0 easy, 8/9/11/8 normal, 12/0/18/6 hard. Physical devices unavailable.
T1 node --test tests/bot.mjs tests/balance.mjs passed. All 108 finish, easy 6/18/10/2 normal 8/9/11/8 hard 12/6/12/6. T2 spot check exposed a blank screenshot due to a no-op frame callback; expanding proof to live canvas. T3 RED missing gamepad navigation, GREEN simulated selection, unplug and reconnect.
T1 follow-up 9167d74: RED unbeaten easy Lizorzo; GREEN with recovery bars, easy 6/12/10/8. T2 GREEN active touch fight, pause cleanup and 4 landscape sizes. Fixed menu observer writing its own hidden flag indefinitely. T3 Arcade and cup tests passed with TOOL_ROOT. Native assessment inaccessible.
Final: strict typecheck, Prettier, build, 36 Node tests and all nine browser scripts passed. 910 changed lines in four local units, rollback by unit. ESLint offline cache unavailable; review access denied. Device simulation only, no remote publication. Risk: none.
