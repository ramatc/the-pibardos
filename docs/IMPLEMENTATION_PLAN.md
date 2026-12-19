# THE PIBARDOS: FIGHT CLUB · Plan de producción
**Fase 1: prototipo jugable.** Abrir dist/index.html. 1A–1D implementados. 1E pendiente de prueba física por dos jugadores. Ver README.md para controles y reproducción de pruebas.

## Qué revisar primero
1. [Reglas y controles](COMBAT_SYSTEM.md): cómo atacar, bloquear, empatar y pedir revancha.
2. [Fichas de los cuatro](CHARACTERS.md) y [dirección artística](ART_DIRECTION.md): cómo reconocerlos sin depender del color.
3. [Diseño de juego](GAME_DESIGN.md), [arquitectura](ARCHITECTURE.md) y [recursos](ASSET_MANIFEST.md): alcance posterior y límites de producción.

## Fase 1 · Orden de construcción
| Paso | Entrega | Prueba de salida |
|---|---|---|
| 1A | Proyecto estático, núcleo a 60 Hz y arena sin menú | Reproducir entradas con distintas frecuencias de dibujo y comparar posiciones. |
| 1B | Dos figuras provisionales, salto, agachado, dash, orientación y límites | Ambos llegan a las dos esquinas, saltan y aterrizan sin atravesar el suelo ni quedar superpuestos. |
| 1C | Ataques básicos, agarre, bloqueo, empuje y respuesta visual | Un golpe sostenido no se duplica; bajo vence guardia alta, agarre vence defensa y golpes simultáneos intercambian daño. |
| 1D | Vida, reloj, marcador, pausa, resultado y revancha | Terminar 2–0 y 2–1, forzar empate y victoria por tiempo, perder foco con una tecla sostenida y reiniciar sin residuos. |
| 1E | Partida a dos manos y ajuste | Dos personas intercambian lados y pueden castigar un fuerte fallido. Registrar teclas perdidas, legibilidad y latencia percibida. |

Usar pruebas deterministas antes de implementar cada regla. Automatizar el flujo con teclado y verificar manualmente el teclado físico. Reservar especiales, arte definitivo, selección y CPU para fases posteriores.

## Hitos siguientes
| Fase | Resultado | Criterio para avanzar |
|---|---|---|
| 2 | Rama y Lizorzo en Larrap, láminas aprobadas, versus, HUD, pasivas, especiales, resultados y audio | Verificar expiración de furia, respuesta defensiva, proyectil, revancha y partida sin audio. |
| 3 | Gasty y Llanos, cuatro definitivas y diálogos | Probar las seis parejas y cuatro espejos. Cada definitiva puede fallar y solo descuenta vida una vez. |
| 4 | MC, Dharma, Error 500 y Gesell | La misma repetición da el mismo resultado en los cinco fondos. Revisar música y diálogo contextual. |
| 5 | Menú, selección, arcade, versus, entrenamiento, Pibardolimpiadas, Salón de la Fama, logros y opciones | Completar torneo con y sin tercer puesto, reasignar controles, recargar y verificar medallero real intacto. Probar tres dificultades. |
| 6 | Cinemáticas, transiciones, mascotas, mezcla y accesibilidad | Probar efectos reducidos, foco visible y HUD en horizontal. Las mascotas nunca reciben impactos. |
| 7 | Candidato estático y guía de ejecución | Validar recursos, instalación limpia, partidas repetidas, dos mandos, táctil y rendimiento en equipo identificado. No publicar automáticamente. |

## Control de calidad
Desde la primera fase ejecutable: comprobar tipos, lint, pruebas unitarias e integración con Vitest, flujo de navegador con Playwright, compilación y revisión visual. Registrar resultados y limitaciones por fase. Para rendimiento, capturar tiempos de cuadro y memoria durante diez revanchas; informar equipo, navegador, percentil 95 y caídas respecto de 60 FPS. No confundir simulación de mando con uso físico.

## Evidencia y decisiones pendientes
- **Fase 0:** carpeta de referencias con diez imágenes y sin repositorio. Espacio de entrega separado. Node, pnpm, Git y FFmpeg detectados; no se instalaron dependencias. Generación de imágenes disponible, aún sin producir láminas. No hay compilación, lint, pruebas de juego ni commits aplicables a esta documentación inicial.
- **Antes de dibujar:** confirmar lateralidad de detalles en selfies y aprobar proporciones a tamaño real de juego. No inventar rasgos de antiguos integrantes.
- **Antes de cerrar combate:** medir simultaneidad del teclado, duración de aturdimientos y facilidad de escape en esquinas. Los valores iniciales son hipótesis.
- **Antes de distribuir:** verificar que no se incluyan fotos privadas, que los recursos sean originales o autorizados y que las pruebas físicas pendientes estén identificadas.


## Evidencia de Fase 1
- TypeScript estricto, análisis de variables y retornos, Prettier, ocho pruebas de núcleo y compilación local correctos. ESLint no disponible sin conexión.
- Chromium automatizado: puñetazo de 120, pausa manual, pérdida de foco, victoria 2–0 y revancha. Resultado 2–1 y empates probados en el núcleo. Coincidencia de HUD y muestras de píxeles en 150 puntos de una secuencia a 30, 60 y 120 Hz simulados. No es una medición de rendimiento.
- El retroceso en guardia se redujo a 1,15 píxeles por paso para permitir el agarre a corta distancia. Probar a dos manos si permite escapar de la esquina y castigar un fuerte fallado. Registrar combinaciones perdidas y demora percibida antes del ajuste final.
- Pendientes: teclado físico compartido, balance, arte aprobado y medición en hardware real. Las pruebas de Fase 1 no cubren modos posteriores.

## Fase 2 · Primer corte: La Esquina
Retratos integrados en selección y revancha. Lámina art/duo.png pendiente de aprobación antes de animar. Tres variantes del golpe fuerte (ver README). Diez pruebas de combate y verificación en Chromium con cambio de estilo en la revancha. Pendientes: balance físico, sprites definitivos, Larrap, versus, habilidades y audio.

## Fase 2 · Integración en combate
El juego utiliza dos atlas transparentes de 1254 × 1254 con doce poses por luchador. Los recortes y anclajes se definen en src/fighter.ts. La guardia, el desplazamiento, el salto, los ataques y las reacciones siguen el estado del núcleo. Pendientes: fotogramas intermedios, caída propia, revisión de detalles asimétricos al invertir la orientación y ajuste físico. El flujo de Chromium verifica que se dibujen ambas hojas tras Enter y una pose de golpe fuerte.

## Larrap · Corte jugable de Fase 2
El duelo local incluye la plaza ilustrada, tres intercambios de diálogo, presentación saltable, seis especiales y dos pasivas, temporizadores, efectos, base musical sintetizada y resultados acumulados. Controles en README. La selección conserva la terraza. Los especiales reutilizan poses de los atlas, con efectos propios. Faltan intermedios de animación y validación con dos personas. Las definitivas se reservan para Fase 3.

Pruebas: 17 de núcleo, Chromium con victoria, cambio de estilo, revancha y especiales de ambos jugadores. Cadencia simulada: 150 muestras idénticas a 30/60/120 Hz. Audio no evaluado de oído. No se midió rendimiento físico.

## Fase 3 · Primer corte
Rama y Lizorzo: definitivas y opción de prueba. 22 pruebas de núcleo, Chromium con ambas cinemáticas, revancha y 150 muestras a 30/60/120 Hz simulados. Sonido sin evaluar de oído. Gasty y Llanos: lámina para revisión, aún sin sprites ni integración jugable. Próximo paso: aprobar diseños antes de animar y ampliar la selección.

## Fase 3 · Plantel completo
Rama, Lizorzo, Gasty y Llanos son seleccionables en ambos lados. A/D y flechas eligen; E/P cambia el estilo; B habilita la prueba con barra completa. Esc muestra los movimientos reales de ambos kits. En pausa o al finalizar, C vuelve al plantel. Dos jugadores pueden elegir el mismo personaje. La interfaz, las estadísticas, los proyectiles y la cinemática distinguen el lado del jugador de la identidad del luchador.

Evidencia: 28 pruebas del núcleo, incluyendo las 16 combinaciones y ambos lados para definitivas. Chromium automatizado: Gasty contra Llanos, espejo de Gasty, Rama contra Lizorzo, las cuatro definitivas, pausa, selección, resultados y revancha. La muestra a 30/60/120 Hz es simulada. Pendientes: partida de balance con personas, ajuste de poses intermedias y evaluación auditiva. Los efectos son sintetizados; no hay grabaciones de hinchada. Próxima fase: escenarios restantes.

## Fase 4 · Escenarios

Selección por miniatura o teclas 1–5. El Mc, Fábrica Dharma, Error 500 y Gesell se suman a Larrap. Cada lugar cambia el fondo, los detalles animados, el diálogo y la música sintetizada, sin modificar la simulación. Ejecutar node tests/venues.mjs después de compilar para comparar el daño con las mismas entradas en los cinco escenarios.

## Fase 5 · Modos de juego

El menú integra Versus, Arcade, Pibardolimpiadas, entrenamiento, opciones y Salón de la Fama. Consultar README.md, CPU.md y CUP.md. Las pruebas en Chromium cubren una escalera completa de tres encuentros, torneo con bronce, recarga del historial, opciones, daño y reinicio en entrenamiento y dos mandos simulados. Pendientes: comprobar mandos físicos, escucha y balance entre personas. El historial guarda resultados locales, no torneos interrumpidos.

## Fase 6 · Presentación y respuesta

La cámara sigue el centro del combate sin desplazar los indicadores. La presentación avanza con el reloj de simulación, no con la frecuencia de dibujo. Se reutiliza un único fondo escalado por escenario activo. Las mascotas se dibujan detrás de los luchadores y no participan en la simulación. La versión reducida de las definitivas conserva el cartel y el tiempo. El audio sintetizado distingue contacto y bloqueo. Para la fase 7 quedan las pruebas físicas de mandos, escucha y balance.

## Fase 7 · Candidata local

Se probaron los controles de J1 en pantallas táctiles simuladas, la navegación y la reconexión con mandos simulados, el balance de CPU en 108 partidas y la apertura sin conexión. Ver QA.md para el detalle y los controles físicos pendientes antes de una publicación.

## Carrera · La última noche

Temporadas independientes por luchador, decisiones del grupo, mejoras exclusivas y revancha en Gesell. Ver README.md, src/career.ts y src/season.ts. Pruebas: 39 casos de Node y diez recorridos en Chromium, incluyendo una temporada completa con recarga. Pendiente validar el balance y la interfaz de Carrera en dispositivos físicos.

## Carrera · Mapa del barrio

Siete paradas en un mapa ficticio del oeste porteño. La salida libre suma un beneficio por fecha, sin modificar las reglas de los otros modos. Ver BARRIO.md. Validación: TypeScript, formato, 39 pruebas de Node y 11 recorridos de Chromium, incluida una temporada y la carga sin red de 12 imágenes. Pendiente una prueba en dispositivos físicos.
