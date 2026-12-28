# The Pibardos · Verificación local

## QA del build final

1. Desde la raíz, ejecutar `npm test`, el [control estricto de TypeScript](../README.md#desarrollo-local) y `npm run build`.
2. Con Playwright y Chromium locales, ejecutar `node tests/web.mjs`, `node tests/offline.mjs`, `node tests/voices.mjs` y `node tests/legacy.mjs`. Comprueban la carga web, el paquete autónomo, las voces aprobadas o sus subtítulos de respaldo y la lectura de guardados v1 en ambos formatos.
3. Para jugar sin conexión, abrir `dist/index.html` en el navegador habitual. Para servir el sitio estático, usar solo `dist/web/`. Correr estas pruebas no publica ninguno de los dos formatos.

La prueba con teléfono y mando físicos queda separada de la validación emulada. El prototipo online no forma parte de ninguno de los builds del juego local; la pérdida TCP/IP del Sprint 5 sigue pendiente y el Sprint 6 no se inició. Ver el [inventario de recursos](ASSET_MANIFEST.md).

**Última comprobación local:** 68 pruebas de Node, TypeScript estricto y los cuatro flujos de empaquetado y compatibilidad anteriores aprobados. Se verificaron 35 PNG referenciados y empaquetados, sin archivos sobrantes en la salida web, y 15 documentos sin enlaces locales rotos.

## Sprint 7 · Primera pasada de QA

**Resultado local:** 66 pruebas de Node, 26 flujos de Chromium sobre los builds corregidos, TypeScript estricto y compilación web/autónoma. Los dos formatos conservaron los guardados v1 de prueba.

- **Opciones:** al abrir el panel, el foco va al encabezado. Tab lleva a Volumen y Esc cierra el panel y devuelve el foco al botón Opciones. `tests/options-focus.mjs` comprueba el recorrido, el ajuste con flechas y que Enter/Esc en Versus no cambien.
- **Combate:** el lienzo anuncia «Preparación» mientras los controles todavía no actúan. «Combate» indica que las entradas están habilitadas. Los recorridos de voces y Carrera esperan ese cambio en vez de inferirlo del tiempo transcurrido.
- **Distribución:** 35 PNG referenciados y empaquetados; los recursos equivalentes se comprueban byte por byte en el HTML autónomo. La prueba web observó **2 721 432 bytes** hasta la apertura de la portada, por debajo del presupuesto de 3 MB. La prueba offline midió 120 callbacks en 2 000 ms sobre Chromium sin interfaz; no es una medición de FPS en hardware móvil.
- **Alcance:** teclado en el navegador, táctil y mandos simulados, guardados de prueba y compilación local. No se migran guardados, se modifica el balance ni se publica. La validación TCP/IP de Sprint 5 queda pendiente y Sprint 6 no se inicia.

### Segunda pasada · Balance, rendimiento y táctil

| Comprobación | Resultado |
| --- | --- |
| CPU | 324 peleas: doce parejas ordenadas, nueve combinaciones de estilos y tres niveles. Todas terminaron. Los inputs de las 324 simulaciones coincidieron con la base; ninguna invirtió los lados. Una prueba específica sí reprodujo el cruce por salto y verifica que la CPU se oriente hacia el rival y descarte la dirección anterior. Sin cambios de daño ni recuperación. |
| HUD | En 60 cuadros deterministas del HTML autónomo, las llamadas a `fillRect` bajaron de 19 260 a 18 180. Los 18 separadores se trazan juntos; las muestras de ambas barras conservan exactamente sus píxeles. La prueba de cadencia conserva 150 muestras de HUD y lienzo a 30/60/120 Hz. Los conteos no son una medición de FPS. |
| Móvil | Selección y combate a 568 × 320 en Chromium táctil simulado: botones de al menos 44 × 44 px, arena 16:9 y controles fuera del lienzo. |

La distribución de victorias del combate CPU no permite inferir balance humano. En hardware real queda comprobar la comodidad de mantener dirección mientras se pulsa un ataque en un teléfono horizontal, y que desconectar/reconectar un mando pause el combate, libere la dirección y permita reanudar con Start.

## Sprint 2 · Cierre local de Carrera 2.0

La campaña incluye cuatro rutas, decisiones con efectos en la rutina, actividades por personaje, seis minijuegos, dos tandas de penales, ocho desenlaces y un epílogo interactivo. La comprobación visual de Más lugares se hizo en Chromium a 1366 × 768 y 844 × 390 horizontal. En pantallas bajas se presentan los dos planes en columnas.

Alcance: los eventos disponibles están definidos por personaje, ubicación, recursos y avance. El chat es contextual; no hay una aplicación de mensajes independiente, un catálogo general de eventos aleatorios ni exportación de partidas. Las ubicaciones adicionales reutilizan las ilustraciones de escenarios. La validación local no implica aprobación para producción.

## Distribución

Abrir dist/index.html en un navegador moderno para la versión autónoma. Para un sitio estático liviano, usar dist/web/ como raíz, incluyendo index.html y art/. No distribuir el repositorio ni las fotos de referencia como parte del sitio.

La prueba tests/web.mjs sirve archivos locales en Chromium con solicitudes interceptadas. Verifica el presupuesto de la portada (<3 MB sin comprimir), una descarga demorada de Rama, la selección de disfraces guardados y la apertura del mapa. No mide latencia de producción.

En difícil, la CPU se acerca antes de contraatacar a media distancia. En 36 cruces de estilos iguales, las victorias de Rama, Lizorzo, Gasty y Llanos pasaron de 12/6/12/6 a 9/9/10/8. En los 108 cruces difíciles con todas las combinaciones de estilos, el resultado fue 26/27/30/25. Estas simulaciones no reemplazan una prueba con jugadores.

El historial y las preferencias pertenecen al navegador. El almacenamiento puede cambiar de un archivo local a otro o al pasar a un sitio. No hay migración automática. El medallero real no se altera.

## Evidencia reproducible

Con Node 24, TypeScript y Playwright con Chromium disponibles según README.md:

1. Ejecutar npm test y el control estricto de TypeScript del README. Ejecutar node build.mjs.
2. Ejecutar `node tests/<nombre>.mjs` para cada flujo: front, modes, browser, roster, polish, pads, touch, career, barrio, venues, cadence, skins, web, offline, voices, legacy, dharma, stories, minigames, penalties, endings y places. TOOL_ROOT puede apuntar a una carpeta con node_modules y permisos de escritura para capturas.
3. Resultado: 45/45 pruebas de Node en seis archivos, control estricto de TypeScript y 22/22 flujos en Chromium en serie sin reintentos. Se generaron los dos formatos. Sin script de lint configurado.
4. Lienzo 16:9 en escritorio a 1920×1080, 1366×768, 1024×768 y 1280×720. Táctil simulado a 844×390, 667×375, 1024×768 y 740×360; la prueba de golpe se ejecutó a 844×390. En vertical aparece una sugerencia de giro. Los controles de pantalla son de J1: para jugar solo, elegir Arcade. No hay dos mandos táctiles en la misma pantalla.
5. Dos mandos simulados: selección, cambio de modo, botones, zona muerta, sensibilidad, pérdida de conexión y reanudación manual. El navegador debe reconocer el mando; la reasignación a otro índice puede requerir volver a elegirlo. En teclado, Tab y Enter permiten recorrer y activar los botones.

## Compatibilidad y rendimiento · Sprint 1.6

En ambos HTML, legacy.mjs carga datos v1 sintéticos en un contexto independiente y recarga. Comprueba dificultad, voces al 80 % y subtítulos activos por defecto, figurita desbloqueada, victorias y aspecto equipado. Compara también las cinco entradas originales, incluida la carrera. No usa datos personales ni demuestra transferencia entre orígenes.

Chromium local sin interfaz, file://, web, 1366 × 768, Rama contra Lizorzo en Larrap. Se midieron 120 intervalos de requestAnimationFrame por muestra. No son FPS de un teléfono.

| Medición | Sprint 0 | Cierre |
|---|---:|---:|
| Reposo: callbacks/s · p95 | 60 · 16,7 ms | 60 · 16,7 ms |
| Definitiva y golpe fuerte: callbacks/s · p95 | — | 60 · 16,8 ms |
| Alto del documento en combate | 773 px | 768 px |
| loadEventEnd | 85,4 ms | 136,6 ms |

En cinco navegaciones adicionales la mediana de carga fue de 114,8 ms (96,8–146,4). La carga local fue más lenta; una sola muestra de referencia no permite atribuir la causa. La decodificación conjunta forzada de los 23 PNG tardó 400,4 ms con la pelea ya cargada; no representa la carga inicial. Se revisaron la definitiva en escritorio y las opciones en horizontal a 844 × 390.

Versus con reloj simulado a pasos de 100 ms: avanzar, soltar dirección y golpear fuerte hasta la victoria; dos Enter para reiniciar. Una victoria inicial y diez revanchas completas. Heap JS al final de cada pelea: 1,85–2,55 MB, sin crecimiento continuo. No mide memoria gráfica ni descarta fugas en sesiones largas.

## Balance de CPU · registro histórico

Victorias por personaje. Cada nivel incluye 36 partidos con tres estilos iguales para ambos lados y las doce parejas ordenadas sin espejos. Cada personaje juega 18 veces. Son escenarios deterministas, no probabilidades de victoria humana.

| Nivel | Rama | Lizorzo | Gasty | Llanos |
|---|---:|---:|---:|---:|
| Fácil | 6 | 12 | 10 | 8 |
| Normal | 8 | 9 | 11 | 8 |
| Difícil | 12 | 6 | 12 | 6 |

Se ajustó la selección de acciones de Lizorzo y Llanos, sin tocar los valores de combate. Las 108 partidas terminaron dentro del límite de 20 000 pasos por partida.

## Antes de publicar

Probar teléfonos y mandos físicos, audio, latencia, fluidez y partidas entre personas. Verificar las preferencias tras recargar en el navegador objetivo. Pendientes ESLint y revisión externa: herramienta no disponible sin red y acceso denegado respectivamente. Los controles de tipos, formato y sintaxis no sustituyen esa revisión.
