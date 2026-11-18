# El paso

Capítulo 31 · Sokoban: tu núcleo, la cáscara del agente

Un ejercicio **a mano**: sin agente.

## El pedido

El nivel es una grilla de celdas (`Grid<Cell>`), y el jugador es su cursor. Una celda es una pared o
piso; el piso puede tener un destino, una caja, las dos cosas o ninguna. La tarea es escribir
`step(s, d)`, la regla del juego: el estado que sigue a que el jugador intente dar un paso hacia
`d`.

- Si adelante hay una pared, o el borde de la grilla, no cambia nada.
- Si la celda de adelante está libre, el jugador camina hasta ella.
- Si adelante hay una caja, el jugador la empuja una celda hacia `d` y ocupa su lugar, pero sólo
  si la celda de atrás de la caja está libre. Una caja nunca empuja a otra caja.
- Los destinos no se mueven: una caja que sale de un destino lo deja donde estaba.

`step` es una función pura: describe el estado nuevo y no cambia el que recibe. De Rune alcanzan
`at`, `neighborIn`, `update` y `withCursor`, y en el esqueleto ya está `isFree`.

## Antes de escribir

1. Conviene dibujar en papel las tres celdas que importan: la del jugador, la de adelante y la de
   atrás de ésa. ¿Cuántas situaciones distintas hay según lo que haya en cada una? ¿En cuántas
   cambia algo?
2. ¿Qué devuelve `neighborIn` cuando la celda de adelante queda fuera de la grilla? ¿Y cuándo
   eso le pasa a la de atrás?
3. Para mover una caja hacen falta dos `update`: uno que la saque y otro que la ponga. ¿Qué tiene
   que pasar con el campo `target` en cada uno?

## Juzgar

```sh
pnpm judge ejercicios/cap31-sokoban/01-el-paso
```

El juez tiene un caso por regla, con niveles escritos a mano, y cinco invariantes del juego que
corre con fast-check sobre muchos estados generados. Si un invariante falla, el mensaje muestra
el estado de antes y el de después.

## Para pensar

- El esqueleto devuelve `s` sin cambios. ¿Qué casos del juez pasa así? ¿Y qué invariantes? ¿Qué
  dice eso de los invariantes como único chequeo?
- Si usás un `switch` sobre `cell.kind` sin `default`, ¿qué te avisa el compilador si mañana
  alguien agrega una tercera clase de celda (por ejemplo, un pozo)?
