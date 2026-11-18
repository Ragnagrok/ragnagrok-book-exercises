# La definición de `unique`

Capítulo 23 · Lo que chequeás, no lo que pediste

Un ejercicio de **delegar con filtro**. El agente implementa; vos escribís la definición que decide
si lo que implementó es lo que pediste, sobre listas que el agente nunca vio.

## El pedido que le vas a dar al agente

> `unique(xs)` describe la lista `xs` sin números repetidos: de cada número queda sólo su primera
> aparición, y quedan en el orden en que aparecen por primera vez.
> `unique([3, 1, 3, 2, 1])` es `[3, 1, 2]`.

Junto con el pedido, el agente recibe cuatro ejemplos: el de arriba, la lista vacía, `[1, 1, 1]`
y `[2, 1]`.

## Delegar con filtro

1. **Antes de escribir código, en papel.** ¿Qué tiene que ser verdad de la salida, para cualquier
   entrada? Conviene buscar condiciones que no nombren ningún caso, como las dos del ordenamiento de
   la sección 23.3. Después, vale la pena pensar, para cada condición, qué respuesta equivocada se
   escaparía si la sacaras.
2. La tarea es escribir `uniqueSpec` en [`skeleton.ts`](skeleton.ts). Una regla: **no se vale
   calcular `unique` adentro para comparar**. Una definición que repite el código repite también sus
   errores (es el ejercicio 6 del capítulo 22).
3. Después, podés correr el juez:

   ```sh
   pnpm judge ejercicios/cap23-lo-que-chequeas/03-la-definicion-de-unique
   ```

   El juez guarda ocho respuestas de agentes: tres correctas, escritas de maneras distintas, y cinco
   equivocadas. Una de las equivocadas pasa los cuatro ejemplos del pedido sin hacer nada más.
   Tu definición tiene que aceptar las correctas y atrapar las otras, en 300 listas que ninguna
   respuesta vio.
4. Si tenés un agente a mano, podés darle el pedido y los cuatro ejemplos, y juzgar su respuesta con
   tu definición agregándola a la lista del juez.

## Para pensar

- ¿Cuál de las cinco equivocadas te costó más atrapar? ¿Qué condición tuviste que agregar?
- Si el juez usara siempre las mismas 300 listas, ¿podría una respuesta aprender a pasarlas?
  ¿Qué tendría que cambiar en el juez para que no?
