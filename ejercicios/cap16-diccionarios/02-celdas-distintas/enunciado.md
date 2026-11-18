# Celdas distintas

Capítulo 16 · Diccionarios y conjuntos

## El pedido

> `distinctCells(path)` describe por cuántas celdas distintas pasa un camino. Un camino es la
> lista de posiciones que visitó un cursor, en orden; puede pasar más de una vez por la misma
> celda, y esa celda cuenta una sola vez.

## Revisar al agente

La respuesta del agente está en [`agent.ts`](agent.ts). Es una sola línea, y su comentario dice
que la probó con un camino que vuelve al principio.

1. Antes de correr nada, te proponemos predecir qué describe la versión del agente para el camino
   `[{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 0 }]`, y escribir tu razonamiento.
2. Ahora pensemos cómo pudo haberla probado el agente para que le diera bien. La tarea es
   escribir un camino,
   *con las mismas posiciones*, donde la versión del agente dé 2. (Pista: sección 16.5.)
3. El paso siguiente es correr el juez del libro contra el agente: en la versión web, con **Juzgar**
   en el bloque del agente; en tu computadora, copiando `agent.ts` en `skeleton.ts` (conviene
   guardar antes tu versión):

   ```sh
   pnpm judge ejercicios/cap16-diccionarios/02-celdas-distintas
   ```

4. Queda arreglarlo sin cambiar la idea del agente: un conjunto sigue siendo la herramienta
   correcta. ¿Qué tiene que tener adentro?

## Para pensar

Un camino real se construye con una posición nueva en cada paso (`neighbor(p, d)` describe un
objeto nuevo). ¿En qué programas podría pasar que el mismo objeto aparezca dos veces en un
camino? ¿Te parece un buen caso para un juez, o uno que esconde el error?
