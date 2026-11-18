# El marco

Capítulo 21 · Tests por ejemplos

Un ejercicio de **delegar con filtro**. Antes de que el agente escriba una línea, vos escribís la
especificación, en forma de ejemplos.

## El pedido que le vas a dar al agente

> `frame(c, color)` pone exactamente una marca de `color` en cada celda del borde de la grilla
> (las de la primera y la última fila y columna) y ninguna en las demás. Funciona con grillas de
> cualquier tamaño. Precondición: el cursor está en la esquina suroeste. Termina ahí.

## Delegar con filtro

1. **Primero, tus ejemplos**, en [`skeleton.ts`](skeleton.ts), antes de pedirle nada a nadie. Cada
   ejemplo dice: desde una grilla vacía de `width` por `height`, con el cursor en (0, 0),
   `frame(c, "red")` tiene que dejar la grilla `expected`.
2. Para cada ejemplo, conviene anotar en papel **qué error atraparía**. Si no se te ocurre ninguno,
   el ejemplo es igual a otro que ya tenés.
3. Después, podés correr el juez:

   ```sh
   pnpm judge ejercicios/cap21-tests-por-ejemplos/03-el-marco
   ```

   El juez guarda cinco respuestas que dieron agentes a este mismo pedido. Ninguna está bien,
   y cada una se equivoca de una manera distinta. Cada caso del juez te dice si tus ejemplos
   rechazan una de ellas.
4. Si alguna se te escapa, conviene no abrir `judge.ts` todavía. Pensemos: ¿qué grilla haría que esa
   respuesta, tal como el caso la describe, deje algo distinto?
5. Si tenés un agente a mano, podés pasarle el pedido y tus ejemplos, y juzgar lo que te devuelva
   con tu lista. ¿Lo rechazó? ¿Por qué ejemplo?

## Para pensar

Tres de las cinco respuestas recorren el borde dando la vuelta. Es la idea más natural, y funciona
en cualquier grilla de 2 por 2 o más. ¿Qué tienen de especial las grillas donde no funciona?
¿Cuántas de tus grillas eran cuadradas?
