# Las leyes del paso

Capítulo 31 · Sokoban: tu núcleo, la cáscara del agente

Un ejercicio de **delegar con filtro**. El agente implementa `step`; vos escribís las leyes que
deciden si lo que implementó es lo que pediste.

## El pedido que le vas a dar al agente

> `step(s, d)` es el estado que sigue a que el jugador intente dar un paso hacia `d`. Si adelante
> hay una pared, o el borde de la grilla, no cambia nada. Si la celda de adelante está libre, el
> jugador camina hasta ella. Si adelante hay una caja, el jugador la empuja una celda hacia `d` y
> ocupa su lugar, pero sólo si la celda de atrás de la caja está libre: una caja nunca empuja a
> otra caja. Los destinos no se mueven.

## Delegar con filtro

1. **Primero, los invariantes.** En [`skeleton.ts`](skeleton.ts), la tarea es escribir en `stepLaws`
   sólo lo que nunca tiene que pasar: que cambie la cantidad de cajas, que se muevan las paredes o
   los destinos, que el jugador termine sobre una pared o una caja, que dé más de un paso, que se
   mueva una caja que no es la de adelante.
2. Después, podés correr el juez:

   ```sh
   pnpm judge ejercicios/cap31-sokoban/03-las-leyes-del-paso
   ```

   El juez guarda cuatro respuestas de agentes, todas equivocadas. ¿Cuántas rechazan tus
   invariantes? ¿Cuál se escapa, y por qué?
3. **Después, lo que `step` significa.** Volvamos al pedido: dice qué tiene que pasar cuando la
   celda de adelante está libre y cuándo hay una caja con lugar atrás. Eso se puede escribir como
   dos leyes más, que sólo dicen algo en esas situaciones. Después, otra vez el juez.
4. Si tenés un agente a mano, podés pasarle el pedido de arriba y juzgar lo que te devuelva con tus
   leyes, copiando su respuesta como una quinta entrada de la lista del juez.

## Para pensar

- Una de las respuestas guardadas cumple todos los invariantes, siempre. ¿Qué le falta a un
  invariante para ser una especificación?
- Tus leyes, ¿repiten el código de `step`? Vale la pena comparar lo que escribiste con la solución
  del capítulo. ¿Qué ley podrías escribir sin saber cómo está hecho `step`, y cuál no?
- El juez genera estados que el juego nunca alcanzaría (cajas en rincones, destinos de más).
  ¿Es un problema o una ventaja?
