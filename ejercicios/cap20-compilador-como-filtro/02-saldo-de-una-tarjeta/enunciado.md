# El saldo de una tarjeta

Capítulo 20 · El compilador como filtro

## El pedido

> `balanceOf(code, cards)` describe el saldo de la tarjeta con ese código, o `undefined` si
> ninguna tarjeta tiene ese código. Una tarjeta que existe y se gastó entera tiene saldo 0, y eso
> no es lo mismo que una tarjeta que no existe.

Es el segundo caso del repositorio de la sección 20.4: buscar una tarjeta y usar su saldo.

## Revisar al agente

La respuesta está en [`agent.ts`](agent.ts). Su comentario cuenta la historia: la primera
versión no compilaba, el lint le prohibió `!` y `as`, y encontró una tercera salida que sí pasa.
**Conviene no correr el juez todavía.**

1. ¿Qué devuelve la versión del agente para un código que no existe? ¿Y para la tarjeta `"B2"`,
   que tiene saldo 0? ¿Quién llama a `balanceOf` puede distinguir los dos casos?
2. La firma del agente dice `: number` y la del esqueleto dice `: number | undefined`. ¿Por qué el
   compilador acepta la del agente como respuesta al ejercicio?
3. El comentario dice “callers don't have to handle undefined” (quien la llama no tiene que
   ocuparse de `undefined`). ¿Es una ventaja? Pensemos en un programa que cobra una compra con esa
   tarjeta.
4. Ahora sí, podés correr el juez contra la versión del agente. ¿Qué casos pasa? ¿Cuál de ellos es
   el ejemplo que dice el comentario?
5. Por último, se pide escribir tu versión en [`skeleton.ts`](skeleton.ts) y correr el juez:

   ```sh
   pnpm judge ejercicios/cap20-compilador-como-filtro/02-saldo-de-una-tarjeta
   ```

## Para pensar

El agente no usó ninguna de las puertas que el lint cierra. El error no está en los tipos: está
en un valor, el 0, que significa dos cosas distintas. ¿Qué filtro de los que conocés puede ver un
error así?
