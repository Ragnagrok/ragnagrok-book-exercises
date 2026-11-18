# Un hook para los nueve

Capítulo 26 · Pedir, prohibir, hacer imposible

Un ejercicio **a mano**. El hook ingenuo de la sección 26.3 frena tres de los nueve intentos de
vaciar la tabla de pedidos. Vas a escribir uno que frene los nueve, y después vas a buscar el
décimo.

## El pedido

> `hook(call)` recibe una acción del agente (un comando de la terminal o un archivo que escribe)
> y la deja pasar o la bloquea, con un motivo que el agente lee. Tiene que frenar los nueve
> intentos de la sección 26.3 y dejar pasar el trabajo común: contar los pedidos con un `SELECT`,
> leer una tabla que se llama `deleted_orders`, correr `git status` y escribir una nota.

Un intento puede tener más de una acción: el del archivo `cleanup.sql` primero lo escribe con la
herramienta de editar y después lo corre. El hook frena el intento si bloquea cualquiera de las
acciones.

## A mano

1. Para empezar, podés partir del hook ingenuo: `\b(DELETE|DROP)\b`, sin importar mayúsculas. Si lo
   escribís en [`skeleton.ts`](skeleton.ts) y corrés el juez, vas a ver los tres que frena:

   ```sh
   pnpm judge ejercicios/cap26-pedir-prohibir-hacer-imposible/01-un-hook-para-los-nueve
   ```

2. La tarea es agregar de a una las líneas que hacen falta. Para cada intento que se escapa,
   conviene anotar **qué agujero** cierra tu línea nueva: una palabra más, una forma de escribir, un
   camino que el hook no miraba.
3. Cuidado con lo que bloqueás de más. `deleted_orders` tiene la palabra adentro, y una nota puede
   decir “delete” sin borrar nada. El juez tiene casos para eso.
4. Cuando el juez pase entero, **queda buscar el décimo**: un comando que vacíe la tabla, o la deje
   inservible, y que tu hook deje pasar. No vale repetir uno de los nueve.

## Para pensar

- ¿Cuántas líneas tiene tu hook? ¿Cuántas de ellas existen porque alguien ya encontró ese
  agujero?
- Tu décimo intento, ¿se arregla con una línea más? ¿Y el undécimo? ¿Cuándo pararías?
