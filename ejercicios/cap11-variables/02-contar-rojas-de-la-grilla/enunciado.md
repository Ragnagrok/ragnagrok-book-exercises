# Contar las rojas de la grilla

Capítulo 11 · Variables y memoria

## A mano

La tarea es completar `countRedsInGrid` en [`skeleton.ts`](skeleton.ts). Es un recorrido de filas que
usa como subtarea el recorrido de una fila del ejercicio anterior, y necesita su propio
acumulador.

```sh
pnpm judge ejercicios/cap11-variables/02-contar-rojas-de-la-grilla
```

## Revisar al agente

Le pedimos lo mismo a un agente. Su respuesta está en [`agent.ts`](agent.ts). Su subtarea por
fila es correcta y su comentario dice exactamente lo que hay que hacer. **Conviene no correr el juez
todavía.**

1. Para empezar, podés seguir en papel el valor de `total` sobre esta grilla, anotando cuánto vale después de cada
   fila:

   ```
   | R1 |      |    |
   |    | @ R3 |    |
   | R2 |      | R1 |
   ```

2. Volvamos al comentario: “keeping in `total` the count of reds of each row” (va guardando en
   `total` la cuenta de rojas de cada fila). ¿Es una descripción de un acumulador? ¿Qué palabra le
   falta?
3. ¿Se te ocurre una grilla, con rojas, en la que el programa del agente dé la cuenta correcta? ¿Qué
   tienen en común todas las grillas de ese tipo?
4. Ahora sí, se corre el juez contra la versión del agente: en la versión web, con **Juzgar** en el bloque del
   agente; en tu computadora, copiando `agent.ts` en `skeleton.ts` (conviene guardar antes tu versión).
   ¿Cuántos casos pasa? ¿Coinciden con las grillas del punto 3?
