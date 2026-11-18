# La definición

Capítulo 23 · Lo que chequeás, no lo que pediste

Un ejercicio **a mano**. No vas a ordenar nada: vas a escribir qué quiere decir que algo esté
ordenado.

## El pedido

> `isSortingOf(input, output)` dice si `output` es una versión ordenada de `input`: sus números
> están en orden, de menor a mayor, y son exactamente los números de `input`, cada uno tantas veces
> como aparece en `input`.

Es la especificación de la sección 23.3, la que no enumera ningún caso. Con ella, cualquier
función que diga ordenar se puede juzgar sobre cualquier lista, incluidas las que nadie anotó.

## Qué hay que hacer

1. Antes de escribir, en papel: para cada una de estas funciones, ¿qué condición de la definición
   rompe? Una que devuelve siempre `[]`. Una que devuelve la lista tal como llegó. Una que ordena
   pero saca los repetidos. Una que ordena y cambia un 2 por un 3.
2. Después, la tarea es escribir `isSortingOf` en [`skeleton.ts`](skeleton.ts). Conviene dividirla
   en dos subtareas con nombre: una para “está en orden” y otra para “tiene los mismos números”.
3. Por último, podés correr el juez:

   ```sh
   pnpm judge ejercicios/cap23-lo-que-chequeas/01-la-definicion
   ```

El juez prueba tu definición con pares elegidos a mano y con 500 pares generados: cada vez, tu
función tiene que decir la verdad.

## Para pensar

- “Tiene los mismos números” es más difícil de lo que parece. ¿Alcanza con que tengan el mismo
  largo? ¿Con que cada número de una esté en la otra? ¿Qué par de listas engaña a cada una
  de esas dos ideas?
- Tu definición mira cualquier par de listas. ¿Hay alguna lista para la que no sepa qué decir?
  Conviene compararlo con los doce ejemplos de la sección 23.3, que sólo saben qué decir de doce.
