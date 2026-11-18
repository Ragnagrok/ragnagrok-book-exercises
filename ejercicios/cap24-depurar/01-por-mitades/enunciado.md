# Por mitades

Capítulo 24 · Depurar

Un ejercicio **a mano**: la búsqueda que hace `git bisect`, escrita por vos.

## El pedido

> `firstBad(count, isGood)` describe el número de la primera versión mala entre `count` versiones,
> numeradas desde 0. `isGood(v)` contesta si la versión `v` funciona. Precondición: hay al menos dos
> versiones, la 0 es buena, la última es mala y, una vez que una versión es mala, todas las que
> siguen también.

Preguntar cuesta: cada llamada a `isGood` es armar una versión y probarla. Mirarlas todas, de la
primera a la última, encuentra la respuesta, pero con mil versiones puede hacer mil preguntas.
Partiendo por la mitad cada vez, alcanzan diez.

## Qué hay que hacer

1. En papel, con 16 versiones y la primera mala en la 11: ¿qué versión preguntarías primero? ¿Y
   después, si te contesta que funciona? La idea es anotar las preguntas hasta encontrarla. ¿Cuántas
   fueron?
2. La tarea es escribir `firstBad` en [`skeleton.ts`](skeleton.ts). Te va a servir tener dos
   variables, `good` y `bad`, y escribir en un comentario qué es siempre verdad de ellas (un
   invariante, como en el capítulo 19): `good` es una versión que funciona y `bad` una que no.
3. Antes de correr, conviene contestar las tres preguntas del capítulo 10 para tu `while`: ¿termina?
   ¿Qué pasa cuando `good` y `bad` son vecinas? ¿Devolvés la buena o la mala?
4. El juez se corre así:

   ```sh
   pnpm judge ejercicios/cap24-depurar/01-por-mitades
   ```

## Para pensar

- La precondición dice que, una vez mala, todas las que siguen son malas. ¿Qué devuelve tu
  función si eso no se cumple, por ejemplo si un error aparece en la versión 4, desaparece en la 6
  y vuelve en la 9? ¿Y `git bisect`, en ese caso?
- El juez cuenta también las preguntas por la versión 0 y por la última. ¿Hace falta hacerlas, si
  la precondición ya dice qué contestan? ¿Qué ganarías haciéndolas igual?
