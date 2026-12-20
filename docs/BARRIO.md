# Carrera · El barrio

El mapa es una interpretación ficticia de Mataderos, Liniers y Barrio Naón. No reproduce calles ni domicilios particulares. Entrá en Carrera y elegí a cualquier luchador, nuevo o con una partida en curso. Cada cartel abre una parada; no consume el turno hasta que confirmás la actividad.

## Más lugares · ¿Sale bajón?

El botón del encabezado abre dos propuestas sin tapar las siete paradas. Se puede elegir un plan por fecha y personaje. No es obligatorio y no consume la salida. Volver al mapa sin elegir no cuesta nada. Después de confirmar, el panel muestra la respuesta del grupo, incluso al recargar. Dormir no habilita otro plan: hay que avanzar de fecha.

| Personaje | Destino | Actividad | Dinero | Horas | Energía | Hambre |
|---|---|---|---:|---:|---:|---:|
| Todos | El Mc | Ir al Mc | −400 | 1 | +15 | −45 |
| Rama | Oficina · Guardia | Resolver un bug | +700 | 2 | −25 | +20 |
| Lizorzo | Estudio de Larrap | Grabar un tema | +600 | 2 | −20 | +15 |
| Gasty | Oficina · Desarrollo | Revisar código | +500 | 1 | −15 | +10 |
| Llanos | Fábrica Dharma | Hacer horas extra | +900 | 3 | −35 | +30 |

Los cambios de energía y hambre se limitan al intervalo 0–100. Las horas extra de Llanos no sustituyen el turno de Laburo ni entregan un vale. El plan se guarda como campo opcional versionado dentro de la rutina diaria; las partidas anteriores sin ese campo tienen el plan disponible.

## Los Pibardos · Chat y misiones

Después de entrenar, respondé al grupo en la Plaza. El chat es ficticio y funciona sin conexión. Tu respuesta elige la primera de dos paradas. Tocá el sobre verde del encabezado y confirmá la acción en cada lugar. Completar la misión antes de pelear suma un punto de Técnica para ese combate. No consume dinero, horas ni la salida. Podés ir directo a la Estación y omitirla.

Cada luchador tiene cuatro capítulos. El progreso se guarda por personaje en este navegador y vuelve a cero al confirmar una temporada nueva.

## Vida cotidiana

Cada luchador arranca con $500 a las 08:00. En Laburo, el turno de Dharma paga $1500 y entrega un vale; repartir pedidos paga $900 y no consume la salida. En la Pizzería, comprar porciones cuesta $700. El vale incluye +1 Foco. En Casa hay mate con tostadas gratis. Dormir recupera la energía y suma 15 de hambre sin avanzar la fecha.

Con 80% de hambre o más, comé antes de trabajar o hacer una actividad física. Si una tarea termina después de las 23:00, dormí primero. A las 19:00 anochece. La clase privada del Gimnasio cuesta $1800 y suma +1 Guardia solo para esa pelea. El recorrido principal sigue siendo gratuito. Cada nueva fecha empieza a las 08:00 y conserva el dinero. La rutina se guarda por luchador en este navegador.

## Recorrido de cada fecha

1. **Gimnasio:** elegí un atributo. Entrenar lo sube hasta el cierre de la temporada.
2. **Plaza:** resolvé el evento del grupo. La respuesta suma otro punto de temporada.
3. **Estación Liniers:** revisá el destino y presioná Pelear. Para la cuarta fecha hay revancha en Gesell.

La estrella marca la parada pendiente. Los tildes indican pasos completados. Podés volver a la parada pendiente desde el panel de cualquier otro lugar. Usá los carteles con el mouse, toques, Tab y Enter, o la navegación vertical y el botón A del mando. En pantallas chicas, jugá en horizontal y desplazá el panel de la derecha si hay más opciones.

## Una salida libre antes de pelear

- **Casa en Naón:** descansar suma 1 de Guardia (3 puntos extra de energía por bloqueo).
- **Cancha de Chicago:** ver el partido suma 1 de Técnica (6 cuadros menos de recarga del especial).
- **Laburo y pizzería:** el turno en Dharma deja un vale. Canjealo en Liniers antes de pelear para ganar 1 de Foco (10 puntos de energía al iniciar cada round). Tomar el turno ya usa la salida.

La salida es opcional y su efecto dura una sola fecha. El navegador guarda la salida y el vale por luchador, aparte de los datos de Carrera. Si se bloquea el almacenamiento, el estado dura solo la sesión. Empezar otra temporada reinicia la salida. No afecta a los otros modos.

## Arte y pruebas

El fondo original está en art/barrio.png. Se generó con la herramienta integrada de generación de imágenes (image_gen). Los carteles y la ruta se dibujan en tiempo de ejecución, no forman parte del PNG. El fondo se incrusta en dist/index.html al compilar. El juego sigue funcionando sin red.

Ejecutar node build.mjs y luego node tests/barrio.mjs, node tests/career.mjs y node tests/offline.mjs con el entorno Playwright indicado en README.md. Las pruebas táctiles son simuladas.

### Prompt utilizado

Original playable pixel-art neighborhood overworld background asset for an Argentinian fighting RPG. WIDESCREEN 16:9 landscape, full bleed. Absolutely no overlay or UI, no captions, no map pins, no words. A cohesive vibrant hand-placed 32-bit arcade pixel-art diorama, elevated bird's-eye three-quarter view looking down over a compact gridded neighborhood in western Buenos Aires, loosely inspired by Liniers, Mataderos and Barrio Naón. All ground, no sky, no horizon. Late golden hour, amber light, long violet shadows, warm glowing shop windows, dark crisp pixel outlines, limited palette and visible chunky square pixels, purple jacaranda trees, lush green trees, painted houses with flat rooftop water tanks, rooftop laundry, sloped terracotta roofs, distinctive tiled sidewalks and corner buildings with clipped corners, small classic buses and parked cars, crosswalks. Charming, cleanly readable landmark silhouettes. It is a city not a village. Create strong wider streets linking six distinctly recognizable landmarks that the developer will later add buttons to. Arrange as follows, all coordinates measured from top left: across the very TOP LEFT at 20% x 21% y a long commuter TRAIN STATION with platforms and blue-white city train on parallel tracks cutting across top edge. TOP RIGHT 77% x 24% y a red brick BAKERY FACTORY with tall chimneys, vents and a delivery van. Mid left at 18% x 49% y a distinctive inviting pink stucco family CHALET with red tiled roof, small walled front garden and blue car. In the CENTER around 50% x 48% y a large open leafy NEIGHBORHOOD PLAZA between streets with paths, benches, trees, and a fountain. Mid right at 84% x 58% y a bright PIZZERIA with red-white striped awnings and outdoor tables on a corner. Lower left 26% x 79% y a two-floor violet boxing GYM with a huge red boxing glove logo painted on the facade. Lower right at 69% x 82% y a local football STADIUM with emerald green and black terraces, floodlights, marked soccer pitch, green and black flags, no text, cropped bottom allowed. The blocks are separated by detailed urban streets. Give all areas equal attention. Strong contrast and distinctive details, clean pixel clusters, no grid overlay, no labels, no legible text, no pointers or icons floating above the buildings, no logo or watermark.
