# Rivales CPU

`createBot()` crea un controlador aislado por luchador. Invocá la función devuelta una vez por tick de simulación con el `Match` actual, su posición (`0` o `1`) y una dificultad (`0` fácil, `1` normal, `2` difícil). Devuelve las mismas letras de input de los jugadores; quien llama debe pasarlas a `step`.

El controlador solo lee el estado actual de la partida y conserva únicamente su propia cadencia de reacción. No modifica `Match`, no predice inputs, no evita cooldowns ni altera el daño. Fácil, normal y difícil usan intervalos de decisión progresivamente más cortos. Rama acorta distancia, Lizorzo controla el espacio, Gasty presiona y Llanos bloquea amenazas activas antes de contraatacar. Sus decisiones por distancia cubren todos los especiales asignados y usan el ultimate disponible con la barra completa.
