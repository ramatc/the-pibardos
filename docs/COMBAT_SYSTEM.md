# Combate · Contrato del prototipo
**La simulación decide el impacto.** La animación lo muestra. Dos reproducciones de las mismas entradas deben terminar con idéntica vida, posición, reloj y ganador aunque se dibujen a distintas frecuencias.

## Una partida
1000 de vida por jugador, 5400 pasos efectivos por round a 60 Hz, primero en ganar dos rounds. Pausa, presentación y congelación de impacto no consumen reloj. Resolver primero los contactos del último paso y luego comparar vida. Doble K.O. o igualdad al vencer el tiempo: mostrar EMPATE y repetir el round sin otorgar puntos. Una revancha borra también el marcador y las estadísticas.

## Teclado inicial
| Acción | J1 | J2 |
|---|---|---|
| Moverse, saltar, agacharse | A/D, W, S | ←/→, ↑, ↓ |
| Ligero, medio, fuerte | F, G, H | U, I, O |
| Dash, agarre | R, T | J, K |
| Especial y definitiva, desde Fase 2 | E, Y | P, L |

Atrás respecto del rival bloquea de pie; abajo y atrás bloquea bajos. Un aéreo exige guardia alta. Agarre vence guardia en suelo. Abajo más ligero genera bajo; medio en salto genera aéreo. Dash hacia atrás si se sostiene atrás, hacia adelante en otro caso. Esc pausa; perder foco limpia pulsaciones y exige reanudación manual. Probar combinaciones reales: algunos teclados omiten pulsaciones simultáneas.

## Orden de un paso
1. Leer ambas máscaras de acciones. Separar pulsaciones nuevas de sostenidas. Guardar ataques hasta cinco pasos, incluido el actual; consumir una vez. Direcciones horizontales opuestas se neutralizan.
2. Actualizar estados, gravedad y límites. Separar cajas corporales; si uno está contra la pared, desplazar al otro. Fijar orientación al iniciar un ataque.
3. Tomar una instantánea de las cajas de ataque y vulnerabilidad de ambos. Exigir solapamiento positivo en ambos ejes. Un contacto por atacante, instancia, impacto y objetivo.
4. Resolver ambos resultados antes de aplicar daño. Dos golpes válidos intercambian daño; golpe válido vence agarre simultáneo; dos agarres se separan sin daño. Detectar contragolpe durante preparación.
5. Aplicar daño, retroceso, energía y aturdimiento; resolver round y emitir eventos únicos. Reiniciar posiciones, estados, reloj, entradas, efectos, recursos y enfriamientos entre rounds.

Estados propuestos: quieto, caminar, salto, agachado, dash, guardia, preparar, activo, recuperar, impacto, bloqueo, derribo, levantarse y fuera de combate. Solo un estado habilitado inicia ataques. El derribo termina con levantada sin recepción de golpes hasta devolver el control.

## Primer ajuste experimental
Valores propuestos, no balance probado. Tiempos en pasos; alcance desde el borde corporal, empuje en píxeles internos. P/A/R = preparación, actividad y recuperación.

| Ataque | P/A/R | Daño | Aturdimiento / bloqueo | Alcance / empuje | Energía al acertar |
|---|---|---:|---|---|---:|
| Ligero | 5/3/9 | 45 | 13/7 | 28/4 | 5 |
| Medio | 8/4/14 | 75 | 17/10 | 36/7 | 8 |
| Fuerte | 14/4/23 | 120 | 22/13 | 42/13 | 12 |
| Bajo | 7/3/14 | 55 | 14/8 | 32/5 | 6 |
| Aéreo | 8/5/12 | 70 | 15/9 | 30/6 | 7 |
| Agarre | 6/2/24 | 95 | derribo/— | 12/18 | 8 |

Probar cancelación de ligero a medio y de medio a fuerte en los primeros tres pasos de recuperación solo al acertar. Daño sucesivo al 100/85/70/55/40 %, redondeado hacia abajo. Quinto impacto causa derribo; reiniciar cadena al recuperar control. Bloqueo básico sin daño, +3 energía. Medir si un fuerte fallido deja tiempo para responder con un medio.

## Asistencia de cadenas humanas
La simulación puede recibir una marca por lado humano en `step(match, inputs, buffer, human)`. Para esos lados, una pulsación nueva conserva el ataque seis pasos extra y permite cancelar un ligero, medio o fuerte confirmado durante los nueve primeros pasos de recuperación: ligero→medio, medio→fuerte o cualquier normal→especial. La entrada debe ser una pulsación nueva; sostener el botón no reinicia ni encadena ataques. La misma tolerancia se aplica a una pulsación realizada durante la congelación de impacto. Por defecto ambos lados son `false`, por lo que CPU, pruebas de balance y partidas sin la marca mantienen exactamente la simulación anterior.

Desde Fase 2: energía limitada a 0–100. Especial neutro, adelante o abajo; enfriamiento por habilidad. La definitiva gasta 100 al iniciarse, anuncia su alcance y puede fallar. Solo un acierto dispara la escena y una única transacción de daño; los impactos audiovisuales no la repiten. Verificar devolución del control incluso al terminar el round.

## Larrap · Especiales

Durante el combate, E (Rama) y P (Lizorzo) activan un especial en el suelo. Reutilización compartida: 120 pasos de simulación por jugador. No consumen la energía reservada para las definitivas.

| Dirección | Rama | Lizorzo |
|---|---|---|
| Neutra | Error 404: esquiva por 12 pasos y responde si el rival está cerca | Onda sonora: proyectil bloqueable que se puede saltar |
| Hacia el rival | Overclock: tres impactos rápidos | Freestyle: tres impactos rítmicos |
| Abajo | PR del día: golpe que levanta | Bass Drop: empuja y recupera espacio |

Me saqué: al recibir 300 de daño, Rama obtiene +15 % durante 240 pasos. No vuelve a cargar hasta 540 pasos desde la activación. Yo ya no estoy para estas cosas: dos bloqueos en 150 pasos sin recibir daño dan a Lizorzo 120 pasos para conectar un golpe con +20 %. Los tiempos excluyen pausas, presentaciones y congelaciones de impacto.

## Definitivas · Fase 3
Rama: Y, El último deploy. Lizorzo: L, 925 — Volvió el viejo Lizorzo. Un intento desde el suelo consume 100 al comenzar. Se gana también un punto por cada diez de daño recibido en un impacto no definitivo, redondeando hacia abajo. B antes de jugar o en resultados permite probar con 100 iniciales cada round.

Preparación 22 pasos, actividad 4, recuperación 32. Distancia entre centros menor a 93 píxeles. Bloqueable, interrumpible y evitable. Daño base 260 con escalado habitual, aplicado una vez. Solo al conectar se detiene la simulación durante 120 pasos de presentación y se difiere el resultado. Si ambas conectan a la vez se intercambia daño sin cinemática. Una revancha conserva la opción B.

## Reglas del plantel
Cada lado elige luchador independientemente del estilo. Los proyectiles se registran por lado, incluso en duelos espejo. La selección persiste al cambiar de round.

- Gasty: Gank recorre hasta 80 px antes del impacto. Tilt encadena tres golpes. Push a producción emite una onda de hasta 204 px. Cada acierto suma 4 % al próximo daño hasta tres cargas. Recibir daño o pasar 120 pasos sin acertar reinicia la racha.
- Llanos: Turno tarde tiene 18 pasos de preparación y 150 de daño base. Flash aleja a Llanos si conecta. One Tap responde a un golpe recibido en los primeros 12 pasos, no a un agarre. Bloquear durante los cuatro primeros pasos de guardia potencia el siguiente acierto un 20 % durante 90 pasos.
En un enlace confirmado, el medio adelanta 3 cuadros de arranque y el fuerte 6. De cerca, ligero → medio → fuerte suma tres impactos y 192 de daño con estilo equilibrado sin bonificaciones.
## Lectura de los impactos

- **Contra**: el golpe entra mientras el rival prepara un ataque. **Castigo**: entra durante su recuperación. Son avisos, no bonificaciones de daño.
- El indicador muestra el último impacto y, desde el segundo golpe, el daño acumulado del combo. El fuerte conserva su nombre aunque el escalado reduzca el daño. El número de la definitiva refleja la vida efectivamente descontada, no su daño teórico.
- La anticipación, el retroceso y el retorno a la postura son visuales. El arco azul indica bloqueo. Con movimiento o destellos reducidos se omiten las partículas y se conserva el resumen de daño.
