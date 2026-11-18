# Cuidar una parcela

Capítulo 13 · De la grilla a los datos: registros

## A mano

La huerta del capítulo es una grilla de parcelas, y cada parcela es un registro `Plot` con tres
campos: qué hay sembrado (`crop`), cuántos días creció (`days`) y si se regó hoy (`watered`). En
[`skeleton.ts`](skeleton.ts) están el tipo y las funciones de la sección 13.4: `daysToHarvest`,
`sow`, `water` e `isReady`. La idea es usarlas. Se pide completar, en este orden:

1. `daysLeft(plot)`: cuántos días de crecimiento le faltan. Conviene leer el contrato: dice qué pasa
   con lo que ya está listo y con la tierra vacía.
2. `sowIfEmpty(plot, crop)`: siembra sólo si no hay nada.
3. `tend(plot, crop)`: lo que hace quien cuida la huerta a la mañana. Son tres casos. ¿Podés
   escribirlo usando `sowIfEmpty`? ¿Conviene?

Antes de escribir cada función, vale la pena anotar en papel dos ejemplos: el registro que entra y
lo que sale. Ninguna función cambia el registro que recibe: todas describen uno nuevo (o devuelven
el mismo). Si intentás escribir `plot.watered = true`, el compilador te va a recordar por qué
(sección 13.3).

```sh
pnpm judge ejercicios/cap13-registros/01-cuidar-una-parcela
```

## Para pensar

El contrato de `daysLeft` tuvo que decidir qué hacer con la tierra vacía, y eligió 0. ¿Es una buena
respuesta? ¿Quién podría confundir una parcela vacía con una lista para cosechar, si las dos dan 0?
¿Y qué describe `daysLeft({ crop: "none", days: 9, watered: true })`? El tipo `Plot` permite
escribir ese registro. La respuesta queda para el capítulo 14.
