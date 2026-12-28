# Recursos integrados · Sprint 7

El build web contiene **35 PNG** (67 744 677 bytes) en `dist/web/art/`. Los nombres de la tabla omiten la extensión. La versión autónoma incluye esos mismos gráficos en el HTML. `node tests/offline.mjs` comprueba que no falten ni sobren PNG en el build web y que los mismos bytes estén incrustados en la versión autónoma.

| Uso | Archivos | Cantidad |
|---|---|---:|
| Portada y mapa | cover, barrio | 2 |
| Luchadores | rama, lizorzo, gasty, llanos | 4 |
| Disfraces | costume0 a costume11 | 12 |
| Retratos | portraits, portraits2, liveportrait, nightportrait, partyportrait, toritoportrait | 6 |
| Escenarios | dharma, duo, duo2, error, gesell, larrap, mc | 7 |
| Minijuegos | bug, mega | 2 |
| Mascotas | nina, pets | 2 |

Los destinos de Carrera y el epílogo usan los escenarios existentes. El arco de los penales es SVG integrado con sprites y retratos del juego. Sin grabaciones de voz en esta entrega. Para incorporar clips, seguir la [guía de voces](VOICE_RECORDING_GUIDE.md) y volver a medir ambos formatos. No distribuir referencias privadas. Revisar el arte y los permisos antes de publicar.

Las cuatro referencias locales de disfraces (`baraka.png`, `courtois.png`, `goku.png` y `luffy.png`) están ignoradas por Git y no entran en ninguno de los dos builds. Tampoco se incluyen voces sin aprobación. No es necesario borrar las referencias para preparar el build.

## Propuesta histórica de producción

Las secciones siguientes describen el contrato propuesto, no el inventario del build actual.

## Del diseño al juego
| Ubicación propuesta | Contenido |
|---|---|
| Fuera del repositorio | Fotografías privadas y originales personales |
| production/originals | Láminas aprobadas y dibujos fuente, nunca fotos |
| production/processed | PNG normalizados por personaje, atuendo y acción |
| public/assets/fighters | Atlas y manifiestos finales |
| public/assets/portraits, stages, effects | Retratos, fondos por capas y efectos originales |
| public/assets/audio, fonts | Música, efectos y fuentes con procedencia comprobada |

Primero aprobar la [lámina visual](ART_DIRECTION.md). Dibujar un ciclo de guardia, alinear pies y comparar la cara entre cuadros. Después exportar PNG RGBA sin sombras horneadas, texto superpuesto ni recortes. Empaquetar únicamente recursos usados. Conservar coordenadas originales si el empaquetador recorta transparencia.

## Ejemplo de registro, no archivo existente
~~~json
{
  "id": "rama.default.idle",
  "status": "placeholder",
  "atlas": "fighters/rama/default.png",
  "frameSize": [256, 192],
  "anchorPx": [128, 168],
  "frames": [0, 1, 2, 3],
  "durationTicks": [8, 8, 8, 8],
  "loop": true
}
~~~
Origen superior izquierdo. El ancla representa el suelo entre los pies y no cambia al saltar. El desplazamiento lo decide el núcleo. La duración visual no habilita golpes.

## Validación que deberá automatizarse
- **Inventario:** identificadores únicos, rutas exactas, archivos referenciados presentes, ningún huérfano ni referencia privada en la distribución. Fallar ante provisionales en la versión final.
- **Imagen:** comprobar firma PNG, canal alfa, transparencia efectiva, dimensiones, rectángulos dentro del atlas, ancla válida y cuadros no vacíos. Marcar contenido que toque el borde para revisión.
- **Tiempo:** un valor positivo por cuadro y secuencias completas. Generar hoja de contacto con línea de suelo, revisar parpadeo de vestuario, escala, perfil y lectura del 925 en ambas orientaciones.
- **Cobertura por luchador:** selección, HUD, presentación, victoria; guardia en reposo, avance, retroceso, salto, agachado, bloqueo, dash, ligero, medio, fuerte, bajo, aéreo, agarre, daño, caída, recuperación, tres especiales, definitiva, provocación, victoria y derrota.

La prueba negativa debe detectar por separado un PNG opaco, una ruta faltante y un índice fuera del atlas. Los validadores y las hojas reales son trabajo futuro.
