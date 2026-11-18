# La columna más alta

Capítulo 12 · Puesta en común

## A mano

El gráfico de barras pinta de verde la punta de *todas* las barras más altas. Ahora queremos otra
cosa: saber **en qué columna** está el dato más alto, para poder usarlo después. La tarea es completar
`tallestColumn` en [`skeleton.ts`](skeleton.ts).

Antes de escribir, conviene anotar en papel:

1. El esquema de recorrido de la fila, con sus cuatro partes.
2. Cuántos acumuladores necesitás, y para cada uno sus tres decisiones: dónde empieza, cómo se
   actualiza y cuándo se lee.
3. Qué pasa con los empates. El contrato ya lo decidió: gana la de más al oeste. ¿En qué línea de
   tu programa se nota esa decisión? ¿Qué cambiarías para que ganara la de más al este?

```sh
pnpm judge ejercicios/cap12-puesta-en-comun/02-la-columna-mas-alta
```
