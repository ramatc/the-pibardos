# Copa local

En Salón de la Fama, elegí una edición y usá **Editar resultados** para registrar ganadores reales. Fight Club solo aparece como novena disciplina si se elige un campeón. Guardar afecta únicamente a este navegador. Cancelar conserva el medallero anterior. Las partidas virtuales nunca otorgan medallas reales ni ventajas en el juego.

La compilación incorpora `docs/pibardolimpiadas.json`. Para compartir una edición, agregá un objeto con un identificador único y sus disciplinas al arreglo `ediciones`. Usá Rama, Lizorzo, Gasty, Llanos o `null` como ganador. El juego abre la última edición. Una edición modificada en el archivo inicia una nueva copia local. La sección de podios virtuales muestra los torneos entre los últimos 100 resultados.

## Estadísticas locales

Debajo del cuadro o del podio, **Estadísticas de la sesión** muestra los destacados y las últimas cinco peleas. **Rivalidades** muestra victorias, derrotas, mayor combo, K.O., rounds perfectos y último cruce por pareja. El orden J1/J2 no divide una rivalidad. Solo cuentan peleas terminadas de liga y eliminación, incluso entre CPU. Los abandonos no suman y los datos se reinician al recargar.

| Destacado | Cómo se calcula |
| --- | --- |
| Personaje más utilizado y escenario más jugado | Peleas por personaje y rounds terminados por escenario, incluidos los empates. |
| Mayor racha | Victorias consecutivas de cada personaje en sus propias peleas. |
| Remontada | Mayor desventaja en rounds revertida por el ganador de una pelea. |
| Definitiva más efectiva | Mayor daño real de un solo impacto de definitiva. Fallar no suma. |
| K.O. y rounds perfectos | Un K.O. requiere dejar al rival sin vida y ganar el round. Un round perfecto se gana con la vida llena. Un empate no cuenta para ninguno de los dos. |

Los títulos se otorgan solo si hay un valor positivo y se muestran todos los empatados. «El más tilteado» es un apodo por derrotas, no una medida de conducta; «Rey del bajón» cuenta los rounds ganados en El Mc. Estas estadísticas no se mezclan con Modo Caos, el historial persistente ni el medallero real.

## Modelo y verificación

`createCup(bronze, league, order, bestOf)` modela un torneo local para los cuatro IDs de luchador (`0` a `3`).

- La propiedad `next` indica el duelo pendiente: dos semifinales, partido por el tercer puesto opcional y final, o seis cruces de liga.
- `record(match)` recibe un `Match` finalizado de `core.ts`. Valida que sea el duelo actual y no modifica el combate.
- `games` conserva pareja, ganador y marcador; `stats` acumula victorias, daño, mejor combo y especiales por luchador.
- Al terminar, `next` vale `null` y `podium` contiene oro y plata, más bronce cuando corresponde.

Después del build, ejecutar `node tests/modes.mjs` en escritorio y `node tests/cup-touch.mjs` con controles táctiles simulados. Ambos recorren eliminación con y sin bronce y liga. Las reglas y la telemetría deterministas se prueban con `node --test tests/cup.mjs`.
