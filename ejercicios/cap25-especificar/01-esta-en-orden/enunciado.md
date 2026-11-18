# ¿Está en orden?

Capítulo 25 · Especificar: decir qué tiene que ser verdad

Un ejercicio **a mano**. No vas a escribir `rank`, la función que ordena: vas a escribir la pieza
de su especificación que dice si un resultado está en el orden prometido. Es código, pero no
resuelve el problema: lo juzga.

## El pedido

> `isRanked(students)` dice si la lista está en el orden que promete `rank`:
>
> - por nota, de mayor a menor;
> - con la misma nota, por nombre en orden alfabético (`a.name.localeCompare(b.name)`);
> - los que no tienen nota (`grade` es `undefined`), al final, también por nombre.
>
> Sólo mira el orden, no quiénes están. No tiene precondición: la lista vacía y la de un solo
> alumno están en orden.

## A mano

1. Antes de escribir nada, conviene contestar en papel: para dos alumnos `a` y `b`, ¿cuándo puede ir
   `a` justo antes de `b`? Son cuatro casos, según quién tenga nota. Se pueden escribir como una
   tabla.
2. Una lista está en orden si **cada par de vecinos** lo está. ¿Por qué alcanza con mirar los
   vecinos, y no hace falta comparar cada alumno con todos los demás?
3. La tarea es escribir `isRanked` en [`skeleton.ts`](skeleton.ts). Conviene una función auxiliar
   para un par. El compilador te va a pedir que digas qué pasa cuando `students[i]` es `undefined`.
4. El juez se corre así:

   ```sh
   pnpm judge ejercicios/cap25-especificar/01-esta-en-orden
   ```

## Para pensar

- `isRanked` acepta `[Ana 8, Ana 8]`. ¿Es un problema? ¿Qué parte de la especificación de `rank`
  tendría que decir algo sobre los nombres repetidos?
- `isRanked` no mira quiénes están. Una función que devuelve siempre la lista vacía produce
  resultados que `isRanked` acepta. ¿Qué otra propiedad hace falta para que eso no pase?
