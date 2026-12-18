# Arquitectura · Una simulación sin navegador
**Propuesta:** TypeScript estricto con Phaser 3 para escenas, entrada y dibujo; Vite y pnpm para desarrollo y distribución estática. No usar React ni un servidor en la primera versión. La separación añade un adaptador, pero permite probar intercambios sin cargar imágenes.

| Límite | Responsabilidad | No debe conocer |
|---|---|---|
| src/core | Estado, reglas, colisiones, IA y resultado | Phaser, DOM, audio, almacenamiento |
| src/data | Movimientos, balance, luchadores, escenarios y diálogos | Objetos de escena |
| src/game | Reloj acumulador, cámara, animaciones y efectos | Escritura directa de vida |
| src/ui | Selección, HUD, opciones y resultados | Resolución de contactos |
| src/audio | Música y efectos por evento | Decisiones del combate |
| src/services | Dispositivos, preferencias, guardado y carga | Ventajas de personajes |

## Recorrido de una entrada
El adaptador traduce teclado, mando, táctil o CPU a acciones por jugador numeradas por paso. El núcleo recibe estado, acciones y reglas, y devuelve estado y eventos identificados por partida, paso y secuencia. Una pulsación entre dos dibujos no se pierde. El contador avanza por pasos enteros y no por duración del sprite. Al reanudar, descartar tiempo acumulado durante la pausa.

La IA opera sobre observaciones anteriores. Las repeticiones de prueba registran versión de reglas, semilla y entradas. Orden estable y coordenadas de precisión fija permiten comparar estados; esto prepara una futura sincronización sin prometer juego en red.

## Fallos y ciclo de vida
- Precargar solo el enfrentamiento elegido. Si falta un recurso obligatorio, identificarlo y permitir reintentar o volver. Liberar escuchas, temporizadores y partículas al salir.
- Activar audio tras una interacción. Si falla, mantener el combate y las señales visuales. Separar volumen global, música y efectos.
- Separar preferencias, logros e historial local por claves versionadas. Validar al leer; si no se puede guardar, avisar y continuar en memoria. El medallero real se lee de configuración independiente.
- Al desconectar un mando, pausar y pedir reasignación. Navegación por teclado y mando con foco visible. En horizontal, ubicar controles táctiles fuera del centro.

## Prueba de frontera
Ejecutar el mismo registro en el núcleo sin navegador y con dibujo a 30, 60 y 120 Hz. Comparar estado por paso. Un cambio de cámara, audio o animación no debe modificar el resultado.

## Decisión provisional de Fase 1
Phaser no estaba en la caché local. Para ejecutar sin red se usa Canvas 2D, un ensamblador local de Node y pruebas de node:test en lugar de Phaser, Vite y Vitest. El núcleo src/core.ts no conoce el DOM. El adaptador src/main.ts lee estados directamente para dibujar; aún no hay bus de eventos ni repeticiones persistentes. Reevaluar el motor al integrar atlas y audio.
