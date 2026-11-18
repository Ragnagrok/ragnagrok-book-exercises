# Alternar

Capítulo 9 · Alternativas y booleanos

## A mano

En [`skeleton.ts`](skeleton.ts) está el contrato de `alternate`. La tarea es completarlo **sin cambiar su
nombre, sus parámetros ni lo que dice su comentario**.

`alternate(c)` cambia el color de **una** marca de la celda actual: si hay rojas, saca una roja y
pone una verde; si hay verdes, saca una verde y pone una roja. No toca las marcas de otros
colores y no mueve el cursor.

Precondición: en la celda actual hay marcas rojas o verdes, pero no de los dos colores. Si no se
cumple, falla (con `requires`).

Antes de escribir, conviene anotar en papel las cuatro situaciones posibles de la celda según tenga o no
rojas y tenga o no verdes, y qué tiene que pasar en cada una. ¿Cuáles de las cuatro son las
que la precondición deja afuera? Con eso se puede escribir una condición que describa `true` exactamente en las
otras dos. Hay una forma de escribirla con una sola comparación entre dos booleanos.

Para correr el juez contra tu esqueleto:

```sh
pnpm judge ejercicios/cap09-alternativas/01-alternar
```
