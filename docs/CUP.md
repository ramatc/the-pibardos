# Copa local

En Salón de la Fama, elegí una edición y usá **Editar resultados** para registrar ganadores reales. Fight Club solo aparece como novena disciplina si se elige un campeón. Guardar afecta únicamente a este navegador. Cancelar conserva el medallero anterior. Las partidas virtuales nunca otorgan medallas reales ni ventajas en el juego.

La compilación incorpora `docs/pibardolimpiadas.json`. Para compartir una edición, agregá un objeto con un identificador único y sus disciplinas al arreglo `ediciones`. Usá Rama, Lizorzo, Gasty, Llanos o `null` como ganador. El juego abre la última edición. Una edición modificada en el archivo inicia una nueva copia local. La sección de podios virtuales muestra los torneos entre los últimos 100 resultados.

`createCup(bronze)` modela un torneo local para los cuatro IDs de luchador (`0` a `3`).

- La propiedad `next` indica el duelo pendiente: dos semifinales, partido por el tercer puesto si `bronze` es `true`, y final.
- `record(match)` recibe un `Match` finalizado de `core.ts`. Valida que sea el duelo actual y no modifica el combate.
- `games` conserva pareja, ganador y marcador; `stats` acumula victorias, daño, mejor combo y especiales por luchador.
- Tras la final, `next` vale `null` y `podium` contiene oro y plata, más bronce cuando corresponde.
