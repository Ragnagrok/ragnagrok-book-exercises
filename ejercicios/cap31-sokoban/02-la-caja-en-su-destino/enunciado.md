# La caja en su destino

Capítulo 31 · Sokoban: tu núcleo, la cáscara del agente

Un ejercicio de **revisar al agente**.

## El pedido

Le dimos a un agente el mismo pedido que en el ejercicio 01: escribir `step(s, d)`, la regla del
juego, con estas reglas.

- Si adelante hay una pared, o el borde de la grilla, no cambia nada.
- Si la celda de adelante está libre, el jugador camina hasta ella.
- Si adelante hay una caja, el jugador la empuja una celda hacia `d` y ocupa su lugar, pero sólo
  si la celda de atrás de la caja está libre. Una caja nunca empuja a otra caja.
- Los destinos no se mueven: una caja que sale de un destino lo deja donde estaba.

## Revisar al agente

Su respuesta está en [`agent.ts`](agent.ts). Tiene un comentario que explica cómo pensó el problema.
**Todavía no conviene correr el juez.**

1. Para empezar, conviene leer el comentario de `step`. ¿De dónde sacó el agente la distinción entre
   `$` y `*`? ¿Esa distinción está en el pedido?
2. Imaginemos un nivel de una fila: el jugador, una caja sobre un destino y piso. ¿Qué hace el
   `step` del agente hacia el este? Conviene dibujar en papel el estado que describe.
3. Si mirás el estado que dibujaste, ¿qué invariante del juego no se cumple? ¿Cómo lo dibujaría
   `show`, el dibujo del capítulo? ¿Por qué el tipo `State` no lo impide?
4. Ahora sí, podés juzgar la versión del agente (en la web, con **Juzgar**; en tu computadora,
   copiando `agent.ts` en `skeleton.ts`):

   ```sh
   pnpm judge ejercicios/cap31-sokoban/02-la-caja-en-su-destino
   ```

5. Por último, la tarea es arreglarlo con el cambio más chico posible, y volver a juzgar.

## Para pensar

- ¿Cuántos casos del juez pasa el agente? ¿Por qué tantos? ¿Cuántos de los niveles del capítulo
  hacen falta para que el error se note jugando?
- El error viene de leer el tipo con los ojos de la notación de texto. ¿Qué parte del pedido, si
  hubiera estado escrita como invariante, lo habría evitado?
