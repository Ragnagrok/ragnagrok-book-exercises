# ¿Hay roja al este?

Capítulo 8 · Repetición simple y funciones

## El pedido

Una función que responde si en la celda de al este hay al menos una marca roja, **sin cambiar
nada**: ni las marcas ni dónde está el cursor. Precondición: hay una celda al este. El contrato
completo está en [`skeleton.ts`](skeleton.ts).

## Revisar al agente

La respuesta del agente está en [`agent.ts`](agent.ts). **Conviene no correr el juez todavía.**

1. Si comparás el comentario del agente con el del esqueleto, ¿qué parte del pedido no
   aparece en el comentario del agente?
2. Si ejecutás en papel la función del agente sobre la grilla `| @ | R1 |   |`, ¿qué responde? ¿Dónde
   queda el cursor?
3. ¿Y si se la llama **dos veces seguidas** sobre la misma grilla? ¿Responde lo mismo las dos veces?
   ¿Por qué no?
4. Pensemos en quien use esta función dentro de un programa más grande, confiando en el contrato.
   ¿Qué le pasa a ese programa?
5. Ahora sí, se juzga la versión del agente. En la versión web del libro, el bloque del agente tiene su
   botón **Juzgar**. En tu computadora, alcanza con copiar el contenido de `agent.ts` en `skeleton.ts` y
   correr:

   ```sh
   pnpm judge ejercicios/cap08-repeticion/03-hay-roja-al-este
   ```

6. Por último, la tarea es corregir la función y volver a juzgarla.

## Para pensar

La respuesta del agente es correcta cada vez que se la pide una sola vez. ¿Qué casos tendría que
haber probado alguien para darse cuenta del error? ¿Por qué es fácil no probarlos?
