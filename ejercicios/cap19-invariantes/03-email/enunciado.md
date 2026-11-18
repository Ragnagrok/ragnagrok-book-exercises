# Un email que ya se revisó

Capítulo 19 · Representación e invariantes

Un ejercicio de **delegar con filtro**. Vas a escribir la parte que es tuya, el juez, antes de
ver ningún programa.

## El pedido

> `parseEmail(text)` lee un email de un texto. La regla es simple a propósito: exactamente una
> `@`, algo antes, y después un dominio con un punto que no sea su primer carácter. Si el texto
> cumple la regla, describe `{ kind: "ok", email }`, donde `email` es el mismo texto con el tipo
> `Email`; si no, `{ kind: "error", reason }`.
>
> Ejemplos: `"ada@example.com"` es un email; `"@example.com"` no.

`Email` es un tipo con marca (sección 19.5): ningún texto es un `Email` hasta que `parseEmail`
dice que lo es.

## Delegar con filtro, en papel

1. **Primero, tu juez, antes de ver ningún programa.** Una lista de textos y, para cada uno, si
   tiene que ser un email o no. Conviene buscar un texto para cada parte de la regla: uno que falle
   sólo por la `@`, uno que falle sólo por lo que hay antes, uno que falle sólo por el dominio.
2. La regla habla del punto *en el dominio*. ¿Alguno de tus casos tiene un punto en otro lado?
3. Ahora podés abrir [`agent.ts`](agent.ts). El agente dice que lo probó con los dos ejemplos del
   pedido, y es cierto. La tarea es ejecutarlo en papel contra cada uno de tus casos. **¿Alguno lo
   rechaza?**
4. Pensemos en la función `isEmail` del agente. Compila y el lint no dice nada. ¿Qué parte del
   programa confía en lo que esa función contesta? ¿Quién controla que conteste bien?
5. Recién ahora conviene abrir [`judge.ts`](judge.ts) y compararlo con el tuyo.
6. Por último, se pide escribir `parseEmail` en [`skeleton.ts`](skeleton.ts) y correr el juez:

   ```sh
   pnpm judge ejercicios/cap19-invariantes/03-email
   ```

## Para pensar

La marca garantiza que nadie fabrique un `Email` sin pasar por `parseEmail`. No garantiza que
`parseEmail` esté bien. ¿Cuántas funciones del programa tenés que revisar para confiar en todos
los `Email` que circulan por él?
