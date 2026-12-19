# The Pibardos · Candidata local de la fase 7

## Distribución

Abrir dist/index.html en un navegador moderno para la versión autónoma. Para un sitio estático liviano, usar dist/web/ como raíz, incluyendo index.html y art/. No distribuir el repositorio ni las fotos de referencia como parte del sitio.

La prueba tests/web.mjs sirve archivos locales en Chromium con solicitudes interceptadas. Verifica el presupuesto de la portada (<3 MB sin comprimir), una descarga demorada de Rama, la selección de disfraces guardados y la apertura del mapa. No mide latencia de producción.

En difícil, la CPU se acerca antes de contraatacar a media distancia. En 36 cruces de estilos iguales, las victorias de Rama, Lizorzo, Gasty y Llanos pasaron de 12/6/12/6 a 9/9/10/8. En los 108 cruces difíciles con todas las combinaciones de estilos, el resultado fue 26/27/30/25. Estas simulaciones no reemplazan una prueba con jugadores.

El historial y las preferencias pertenecen al navegador. El almacenamiento puede cambiar de un archivo local a otro o al pasar a un sitio. No hay migración automática. El medallero real no se altera.

## Evidencia reproducible

Con Node 24, TypeScript y Playwright con Chromium disponibles según README.md:

1. Ejecutar npm test y el control estricto de TypeScript del README. Ejecutar node build.mjs.
2. Ejecutar cada script de tests con node: offline.mjs, touch.mjs, pads.mjs, polish.mjs, venues.mjs, roster.mjs, cadence.mjs, modes.mjs y browser.mjs. TOOL_ROOT puede apuntar a una carpeta con node_modules y permisos para guardar capturas.
3. La candidata pasó 36 pruebas de Node y los nueve scripts de Chromium. Sin red, el navegador decodificó los 11 gráficos y no intentó cargar recursos externos. En una corrida local se observaron 120 callbacks de animación en 2000 ms; no es una garantía de FPS en hardware físico.
4. Lienzo 16:9 en escritorio a 1920×1080, 1366×768, 1024×768 y 1280×720. Táctil simulado a 844×390, 667×375, 1024×768 y 740×360; la prueba de golpe se ejecutó a 844×390. En vertical aparece una sugerencia de giro. Los controles de pantalla son de J1: para jugar solo, elegir Arcade. No hay dos mandos táctiles en la misma pantalla.
5. Dos mandos simulados: selección, cambio de modo, botones, zona muerta, sensibilidad, pérdida de conexión y reanudación manual. El navegador debe reconocer el mando; la reasignación a otro índice puede requerir volver a elegirlo. En teclado, Tab y Enter permiten recorrer y activar los botones.

## Balance de CPU

Victorias por personaje. Cada nivel incluye 36 partidos con tres estilos iguales para ambos lados y las doce parejas ordenadas sin espejos. Cada personaje juega 18 veces. Son escenarios deterministas, no probabilidades de victoria humana.

| Nivel | Rama | Lizorzo | Gasty | Llanos |
|---|---:|---:|---:|---:|
| Fácil | 6 | 12 | 10 | 8 |
| Normal | 8 | 9 | 11 | 8 |
| Difícil | 12 | 6 | 12 | 6 |

Se ajustó la selección de acciones de Lizorzo y Llanos, sin tocar los valores de combate. Las 108 partidas terminaron dentro del límite de 20 000 pasos por partida.

## Antes de publicar

Probar teléfonos y mandos físicos, audio, latencia, fluidez y partidas entre personas. Verificar las preferencias tras recargar en el navegador objetivo. Pendientes ESLint y revisión externa: herramienta no disponible sin red y acceso denegado respectivamente. Los controles de tipos, formato y sintaxis no sustituyen esa revisión.
