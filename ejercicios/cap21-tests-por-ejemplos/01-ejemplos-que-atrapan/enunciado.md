# Ejemplos que atrapan

Capítulo 21 · Tests por ejemplos

Un ejercicio **a mano**, con una vuelta: no escribís la función, escribís sus ejemplos.

## El pedido

> `tallestColumn(data)` describe la posición del dato más grande: 0 para el primero, 1 para el
> segundo, y así. Si hay un empate, la del primero de los más grandes. Los datos son
> temperaturas: pueden ser negativos. Precondición: hay al menos un dato; si no hay, falla.

Es la columna más alta del capítulo 12, pero sobre una lista en lugar de una fila de la grilla.

## Qué hay que hacer

La tarea es completar la lista `examples` en [`skeleton.ts`](skeleton.ts). Cada ejemplo dice, para
unos datos, qué tiene que dar `tallestColumn`: una posición o `"failure"`.

El juez no mira ninguna implementación tuya. Mira tus ejemplos y comprueba dos cosas:

1. **Que digan la verdad.** Para cada ejemplo, la versión del libro da lo que el ejemplo dice.
2. **Que atrapen.** El juez tiene guardadas cinco versiones equivocadas, cada una con un error
   que aparece en código real. Para cada una, alguno de tus ejemplos tiene que dar distinto.

Antes de escribir nada, conviene hacer en papel la lista de errores que te imaginás que alguien
podría cometer con esta función y, para cada uno, anotar los datos más chicos que lo delatarían.
Después, podés correr el juez:

```sh
pnpm judge ejercicios/cap21-tests-por-ejemplos/01-ejemplos-que-atrapan
```

Cada caso que falla te dice qué versión equivocada se te escapó, sin mostrarte el código.

## Para pensar

- ¿Cuántos ejemplos necesitaste? ¿Alguno atrapa más de una versión equivocada?
- Si sacás un ejemplo y el juez sigue pasando, ¿ese ejemplo sobraba? ¿O atrapa un error que el
  juez no tiene guardado?
- Tus ejemplos atrapan a estas cinco versiones. ¿Atrapan a *todas* las versiones equivocadas
  posibles? ¿Cómo lo sabrías?
