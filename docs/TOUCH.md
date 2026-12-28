# Controles táctiles

En celulares apaisados y tablets con pantalla táctil, J1 recibe botones para
moverse (`A`, `D`, `W`, `S`), atacar (`F`, `G`, `H`), hacer dash (`R`), agarrar
(`T`), especial (`E`) y definitiva (`Y`). Podés mantener varias teclas a la vez:
por ejemplo, dirección más golpe.

Los botones quedan al costado del lienzo en horizontal, así no tapan ni a los
luchadores ni al HUD. En vertical aparece el aviso para girar el dispositivo.
Los controles mantienen objetivos de al menos 44 × 44 píxeles CSS en la
prueba de 568 × 320, tanto en selección como en combate.
Tocar el lienzo sigue usando la acción existente: empezar, pausar o seguir.

Cada toque genera los mismos eventos de teclado que usa el juego. Los toques se
liberan al levantar el dedo, cancelar el gesto, perder foco o cambiar de pestaña,
para que no quede un movimiento clavado. Los controles no aparecen en escritorio;
en el menú, la grilla de selección y el escenario mantienen sus clics.

## Verificación

`tests/touch.mjs` simula una pantalla táctil de 844×390, entrada simultánea y
liberación al perder foco; también guarda una captura horizontal. Es simulación
en Chromium: no reemplaza una prueba física en teléfono o tablet.
