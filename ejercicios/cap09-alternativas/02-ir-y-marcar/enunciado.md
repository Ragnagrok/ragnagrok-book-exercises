# Ir y marcar

Capítulo 9 · Alternativas y booleanos

## El pedido

`goAndMark(c, d, color)` se mueve una celda hacia `d` y pone ahí una marca de `color`. El cursor
termina en esa celda. Precondición: hay una celda hacia `d`; si no la hay, falla. El contrato está
en [`skeleton.ts`](skeleton.ts).

## Revisar al agente

La respuesta del agente está en [`agent.ts`](agent.ts). **Conviene no correr el juez todavía.**

1. El comentario del agente dice que hizo la función “más robusta”. Si lo comparás con el
   contrato del esqueleto, ¿qué parte del contrato cambió el agente por su cuenta?
2. Si ejecutás en papel la versión del agente sobre una grilla de 2 por 1 con el cursor en (1, 0),
   llamando `goAndMark(c, "east", "red")`, ¿qué grilla queda? ¿Falla?
3. Pensemos en un programa que usa `goAndMark` para dibujar una figura, y que por un error suyo llega
   al borde antes de lo previsto. Con la versión del libro, ¿qué ves? Con la del agente, ¿qué ves?
   ¿Con cuál encontrás antes el error del programa?
4. Ahora sí, se juzga la versión del agente. En la versión web del libro, el bloque del agente tiene su
   botón **Juzgar**. En tu computadora, alcanza con copiar el contenido de `agent.ts` en `skeleton.ts` y
   correr:

   ```sh
   pnpm judge ejercicios/cap09-alternativas/02-ir-y-marcar
   ```

5. Por último, la tarea es corregir la función. ¿Hace falta un `if`?

## Para pensar

El agente pasa tres de los cuatro casos del juez. ¿Es una versión “casi correcta”? ¿Qué te dice
sobre contar casos aprobados como medida de qué tan bien está un programa?
