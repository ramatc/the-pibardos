# The Pibardos · Guía de grabación

**Estado:** aún no hay voces reales integradas. El juego funciona sin ellas. Las frases siguientes son propuestas de guion, no grabaciones ni afirmaciones sobre personas reales. Antes de publicar, cada participante debe aprobar la frase, la toma y su uso en el juego. No se clonan voces.

## Primera sesión · 5 minutos por persona

1. Buscá una habitación tranquila. Apagá el ventilador y evitá música, eco y otras voces. Usá el mismo teléfono o micrófono en toda la sesión.
2. Grabá a unos 15–20 cm, apenas de costado. No tapes el micrófono. Dejá medio segundo de silencio antes y después. Hacé una prueba y escuchala con auriculares.
3. Para empezar, grabá dos versiones de la entrada y la provocación, un esfuerzo corto para cada intensidad y una victoria. Una frase por archivo, sin efectos, sin forzar la garganta. Cambiá la intención en la segunda toma, no solo el volumen.
4. Si podés elegir: WAV mono, PCM 16 bits, 48 kHz. Si tu teléfono entrega M4A, guardá el original privado; convertí la copia de juego a WAV o MP3, no cambies solo la extensión. Para distribuir, MP3 mono de 96–128 kb/s. Recortá el silencio de la copia y eliminá metadatos personales.
5. Guardá los originales fuera del proyecto. Compartí únicamente las tomas que quieras revisar con el grupo. No incluyas nombres completos, direcciones ni conversaciones ajenas.

## Guion inicial para revisar

| Luchador | Entrada | Provocación | Victoria |
|---|---|---|---|
| Rama · DODO | Una serie más. | ¿Hoy sí te quedás? | ¿Vamos a bajonear? Invita el que perdió. |
| Lizorzo · El Dueño del Beat | Yo pongo el beat. | ¿Te tiro un beat? | Te marqué el ritmo desde el primer round. |
| Gasty · El Torito de Mataderos | Hoy se juega de local. | ¿Otra, Chico Bestia? | ¡Chicago, papá! |
| Llanos · Chico Bestia | Terminé el turno. | Tengo el cumple de mi hermana. | ¿Terminamos? |

Para esfuerzos: exhalación breve al atacar, sonido seco al cubrirse, queja corta al recibir daño. Para las definitivas, probar el nombre de cada ataque o su frase de presentación. Evitar gritos largos. Relator opcional: «Round uno», «Peleen», «K.O.», «Revancha», «Campeón de los Pibardos».

## Entrega técnica

Manifiestos: `voices/rama.json`, `lizorzo.json`, `gasty.json`, `llanos.json` y `announcer.json` en esa misma carpeta. Nombre: personaje-categoria-toma, en minúsculas, sin espacios ni tildes. Ejemplo: `rama-entry-01.mp3`. Solo se admiten MP3 y WAV. Las copias de audio se ignoran en Git para evitar subirlas por accidente.

| Claves de luchador | Duración sugerida | Cuándo se oyen |
|---|---|---|
| entry, dialogue | 1–1,6 s | Presentación: entrada de J1 y respuesta de J2. Se cortan al saltarla. |
| light, heavy | 0,15–0,5 s | Inicio del ataque. |
| hurt, block | 0,15–0,5 s | Daño o bloqueo confirmado. |
| special, ultimate | 0,4–1,5 s | Inicio del especial o la definitiva, aun si fallan. |
| taunt | 0,5–1,5 s | Provocación manual. |
| win, loss | 0,6–1,6 s | Resultado de la pelea si se permanece en pantalla. |
| career | 0,6–2 s | Al responder en el chat de Carrera. |

Claves del relator: `roundOne`, `fight`, `ko`, `rematch`, `champion`. Preferir tomas cortas, de menos de un segundo para las llamadas de round.

Ejemplo **no aprobado** de una variante para la lista `entry` de Rama:

```json
{ "file": "rama-entry-01.mp3", "text": "Una serie más.", "approved": false }
```

- Transcribí la toma en `text`. Para sonidos no verbales, usá una descripción breve, como «[esfuerzo]». Para una variante contextual, agregá `"opponent": "llanos"` u otro identificador de luchador. Las coincidencias tienen preferencia sobre las variantes generales.
- Solo después del consentimiento, cambiá `approved` a `true` en esa toma. El build excluye registros sin aprobación. Ese campo no reemplaza el consentimiento. No compartas el HTML autónomo sin permiso: lleva las voces adentro.
- `node build.mjs` incrusta las tomas en `dist/index.html` y copia las aprobadas a `dist/web/voices/`. Para la web se carga cada audio al reproducirlo. Una toma aprobada sin archivo conserva el subtítulo y emite un aviso de build. Si se retira una autorización, recompilar en una salida limpia: el build rechaza archivos web sobrantes. Revisar también copias ya distribuidas.
- Probar las dos salidas con y sin sonido. En Opciones, **Voces** se multiplica por **General**; **Subtítulos de voz** es independiente de música y efectos. El canal evita superposiciones, da prioridad al relator y a los resultados frente a los esfuerzos, alterna variantes y limita repeticiones. Pausar o salir interrumpe el audio. Límite de reproducción: 6,5 segundos.
- Control técnico: después del build, correr `node tests/voices.mjs` con Playwright disponible. El tono sintético es exclusivo del test y no se distribuye.
