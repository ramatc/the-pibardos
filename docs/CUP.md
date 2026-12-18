# Copa local

`createCup(bronze)` modela un torneo local para los cuatro IDs de luchador (`0` a `3`).

- La propiedad `next` indica el duelo pendiente: dos semifinales, partido por el tercer puesto si `bronze` es `true`, y final.
- `record(match)` recibe un `Match` finalizado de `core.ts`. Valida que sea el duelo actual y no modifica el combate.
- `games` conserva pareja, ganador y marcador; `stats` acumula victorias, daño, mejor combo y especiales por luchador.
- Tras la final, `next` vale `null` y `podium` contiene oro y plata, más bronce cuando corresponde.
