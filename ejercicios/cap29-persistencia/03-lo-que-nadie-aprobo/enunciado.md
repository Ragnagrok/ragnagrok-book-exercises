# Lo que nadie aprobó

Capítulo 29 · Persistencia y bases de datos

Un ejercicio de **delegar con filtro**. Antes de que el agente escriba una línea de SQL, vos
escribís la especificación, en forma de ejemplos.

## El pedido que le vas a dar al agente

> Escribí la consulta SQL que lista los ejercicios que todavía no aprobó nadie: el `id` de cada
> ejercicio de la tabla `exercises` que no tiene ninguna entrega con `passed = 1`, incluidos los
> que nadie entregó. Cada `id` una sola vez, ordenados por `id`.

## Delegar con filtro

1. **Para empezar, tus ejemplos** van en [`skeleton.ts`](skeleton.ts), antes de pedirle nada a
   nadie. Cada ejemplo es una tabla `exercises` chica (sus ids), una tabla `submissions` chica (de
   qué ejercicio es cada entrega y si aprobó) y la lista que tiene que dar la consulta. Tienen que
   respetar la precondición: ids sin repetir, y cada entrega de un ejercicio que esté en la tabla.
2. Para cada ejemplo, conviene anotar en papel **qué consulta equivocada rechazaría**. Si no se te
   ocurre ninguna, el ejemplo es igual a otro que ya tenés.
3. Después, podés correr el juez:

   ```sh
   pnpm judge ejercicios/cap29-persistencia/03-lo-que-nadie-aprobo
   ```

   El juez guarda cuatro consultas que se escriben de verdad para este pedido. Ninguna está bien,
   y cada una se equivoca de una manera distinta. Cada caso del juez te dice si tus ejemplos
   rechazan una de ellas.
4. Si alguna se te escapa, todavía no conviene abrir `judge.ts`. Es mejor leer el nombre del caso y
   pensar qué tablas harían que esa consulta dé otra cosa.
5. Si tenés un agente a mano, podés pasarle el pedido y tus ejemplos, y correr lo que te devuelva
   con `node:sqlite` sobre cada ejemplo. ¿Lo rechazó alguno?

## Para pensar

Una de las cuatro consultas está bien salvo por una cláusula que falta, y con las tablas de la
mayoría de los ejemplos da el resultado correcto por casualidad. ¿Qué tienen que tener tus tablas
para que la casualidad no alcance?
