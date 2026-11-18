# La ley de ir a

Capítulo 22 · Propiedades y generadores

Un ejercicio **a mano**: escribís una propiedad. El generador lo pone el juez.

## El pedido

> `goTo(c, p)` mueve el cursor a la posición `p` y no cambia nada más.
> Precondición: `p` está dentro de la grilla.

Un agente lo implementó y lo probó con tres ejemplos, todos desde la esquina suroeste de una
grilla vacía. Pasaron los tres.

## Qué hay que hacer

La tarea es escribir, en [`skeleton.ts`](skeleton.ts), `goToLaw(goTo, g, p)`: una función que dice
si `goTo`, corrido sobre la grilla `g` con destino `p`, hizo lo que promete. No hace falta ponerle
ejemplos: el juez la llama con trescientas grillas generadas, de todos los tamaños, con marcas y con
el cursor en cualquier lugar.

El juez comprueba dos cosas:

1. Que el `goTo` del libro cumple tu ley en todas las grillas.
2. Que tu ley es falsa, en alguna grilla, para cada uno de cuatro `goTo` equivocados que
   escribieron agentes.

Pistas, de a una:

- El pedido promete dos cosas. ¿Tu ley mira las dos?
- Rune tiene `run`, `withCursor` y `sameGrid`. ¿Qué grilla tendría que quedar?

Después, podés correr el juez:

```sh
pnpm judge ejercicios/cap22-propiedades/01-la-ley-de-ir-a
```

## Para pensar

- Si tu ley sólo mira dónde quedó el cursor, ¿qué versión equivocada se le escapa?
- Los tres ejemplos del agente empezaban en la esquina suroeste de una grilla vacía. ¿Cuál de
  las cuatro versiones equivocadas los pasa?
- ¿Tu ley es más corta o más larga que el `goTo` del libro? ¿Cuál de las dos te resultó más
  fácil de escribir bien?
