# Primeras marcas

Capítulo 5 · Comandos y efectos: el cursor

## A mano

En [`skeleton.ts`](skeleton.ts) hay cinco programas vacíos. Cada uno tiene un comentario que
dice qué grilla tiene que describir y, cuando hace falta, su precondición. La tarea es
completarlos con los comandos del cursor: `move`, `put`, `take`.

Para cada programa, antes de escribirlo, conviene seguir tres pasos:

1. Dibujar en papel la grilla inicial de un caso y la grilla final que tiene que quedar.
2. Escribir los comandos en papel.
3. Recién ahí, pasarlos al archivo.

```sh
pnpm judge ejercicios/cap05-comandos/01-primeras-marcas
```

## Para pensar

1. `oneOfEach` se puede escribir de 24 formas distintas cambiando el orden de los cuatro
   `put`. ¿Describen todas la misma grilla? ¿Y si cambiás el orden de los comandos de
   `blueNorthAndBack`?
2. El último caso del juez de `moveOneRedEast` espera una falla. ¿Por qué un juez querría
   comprobar que un programa *falla*?
