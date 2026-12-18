# THE PIBARDOS: FIGHT CLUB · Diseño de juego
**Objetivo:** que dos amigos puedan sentarse frente al mismo teclado, entender por qué perdieron un intercambio y pedir revancha. La segunda prueba es reconocer a los cuatro sin leer los nombres.

## Primera partida
El prototipo abre directamente en una arena de prueba. J1 y J2 leen sus teclas antes de iniciar. Tras la cuenta regresiva, ambos disputan distancia, castigan golpes fallidos y alternan guardia y agarre. Gana quien obtiene dos rounds. La pantalla final ofrece revancha sin recargar. [Reglas y controles](COMBAT_SYSTEM.md).

En la versión completa se eligen luchadores, escenario y controles antes de una presentación saltable. En enfrentamientos espejo, identificar a cada jugador por etiqueta, patrón y variante de color. El HUD reserva el borde superior para vida, retratos, reloj y rounds; el inferior para energía y pasivas. Las señales de combo y contraataque no cubren las manos ni los pies.

## Qué cambia en cada lugar
| Escenario | Acción de fondo | Momento propio |
|---|---|---|
| LARRAP — DONDE EMPEZÓ TODO | La ronda se inclina hacia el centro con cada combo; parlantes y cartel propio enmarcan la plaza. | Rama contra Lizo: “Pensar que nos hicimos amigos acá.” |
| EL MC — EL BAJÓN SAGRADO | El empleado sigue atendiendo mientras una bandeja cae en el K.O. | “El que pierde paga el bajón.” |
| FÁBRICA DHARMA | Panes en cinta y reloj de turno; los compañeros reaccionan a Llanos. | La sirena se integra al ritmo industrial. |
| ERROR 500 | Servidores, café y terminales iluminan los escritorios. | CODE REVIEW solo en Rama contra Gasty. |
| GESELL — SIN CONTROL | Una pelota cruza detrás de las sombrillas al atardecer. | Rama: “Al final vine, manga de giles.” |

Los escenarios no modifican colisiones ni balance. Larrap representa el encuentro del grupo, sin asignarle una ubicación inventada. Rama fue invitado a Gesell, pero no viajó. Souto, Nahuel y VS quedan pendientes de referencias; no son luchadores. No atribuir motivos a su distanciamiento.

## Modos y persistencia
- **Versus local:** dos jugadores. Al terminar, mostrar ganador, pose, frase, rounds, daño, combo máximo, especiales conectados y duración. Permitir revancha, cambiar escenario o luchador y salir.
- **Arcade:** tres rivales distintos, dificultad progresiva y resumen. La CPU fácil, normal o difícil usa observaciones pasadas, demora y errores; nunca recibe daño extra a favor ni anticipa entradas.
- **Entrenamiento:** rival quieto, defensivo o CPU; recursos configurables, cajas, historial de entradas, daño, combos y reinicio inmediato.
- **Pibardolimpiadas:** cuatro participantes, dos semifinales, tercer puesto opcional y final. Reasignar dispositivos o CPU antes de cada cruce. Guardar podio, campeón y estadísticas una vez por edición virtual.

El **Salón de la Fama** separa el historial virtual del [registro real editable](pibardolimpiadas.json). Calcular medallas a partir de ganadores confirmados: Rama 2, Llanos 2, Gasty 1, Lizorzo 0. Un torneo virtual nunca escribe sobre ese registro. Fight Club solo se incorporará como disciplina oficial por decisión manual. Sin bonificaciones ni ocho minijuegos.

## Logros locales
Evaluar al confirmar un resultado, nunca al volver a mostrarlo. Notificar una sola vez y permitir consulta desde el menú.

| Logro | Condición |
|---|---|
| AHORA SÍ FUI A GESELL | Victoria de Rama en Gesell |
| EL BAJÓN ES SAGRADO | Diez partidas completadas en el MC |
| VOLVIÓ EL VIEJO LIZO | Victoria por definitiva de Lizorzo |
| EMPLEADO DEL MES | Llanos gana en Dharma sin perder un round |
| CODE REVIEW | Victoria en Rama contra Gasty en Error 500 |
| DONDE EMPEZÓ TODO | Partida completa de Rama y Lizorzo en Larrap |
| LOS PIBARDOS | Al menos una victoria con cada luchador |
