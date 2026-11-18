# Un pedido que viene de afuera

Capítulo 20 · El compilador como filtro

Un ejercicio de **delegar con filtro**. El agente ya aprendió a no abrir puertas: no usa `as` ni
`any`, y el compilador le encontró un error y lo corrigió. Lo que queda es lo que el compilador no
mira. Esa parte es tu juez.

## El pedido

> `parseOrder(value)` lee un pedido de un valor que llegó de afuera (de `JSON.parse`). Es un
> pedido si es un objeto con un `code` que es un texto no vacío y un `cents` que es un número
> entero mayor que 0 y no más grande que `Number.MAX_SAFE_INTEGER`. Los demás campos se ignoran:
> el pedido que devuelve tiene sólo `code` y `cents`. Cualquier otra cosa describe `undefined`.
>
> Ejemplo: `{"code":"A1","cents":1500}` da `{ code: "A1", cents: 1500 }`.

## Delegar con filtro, en papel

1. **Primero, tu juez, antes de ver ningún programa.** Una lista de textos en JSON y, para cada uno,
   el pedido que tiene que salir o `undefined`. Conviene buscar un texto por cada palabra del
   pedido: “objeto”, “texto no vacío”, “entero”, “mayor que 0”, “no más grande que…”.
2. ¿Qué número escribirías en JSON para que `JSON.parse` devuelva `Infinity`? ¿Y uno que no se
   pueda representar exacto? (Pista: capítulo 4.)
3. Ahora podés abrir [`agent.ts`](agent.ts). El comentario dice que el compilador le encontró un
   error y que la versión final compila y pasa el lint. Las dos cosas son ciertas. La tarea es
   ejecutarlo en papel contra cada uno de tus casos. **¿Alguno lo rechaza?**
4. ¿Cuáles de las condiciones del pedido son sobre *tipos* (lo que el compilador puede exigir que
   mires) y cuáles son sobre *valores*? ¿Cuáles de las dos clases se olvidó el agente?
5. Recién ahora conviene abrir [`judge.ts`](judge.ts) y compararlo con el tuyo.
6. Por último, se pide escribir `parseOrder` en [`skeleton.ts`](skeleton.ts) y correr el juez:

   ```sh
   pnpm judge ejercicios/cap20-compilador-como-filtro/03-pedido-de-afuera
   ```

## Para pensar

Con `unknown`, el compilador te obligó a preguntar el tipo de cada campo antes de usarlo. No te
obligó a preguntar si el número es entero. ¿Podría? ¿Qué tendría que tener el tipo `Order` para
que un `cents` con coma no compilara? (Pista: capítulo 19.)
