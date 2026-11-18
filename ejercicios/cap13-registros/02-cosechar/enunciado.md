# Cosechar

Capítulo 13 · De la grilla a los datos: registros

## El pedido

> `harvest(garden)` describe la huerta después de cosechar: cada parcela que estaba lista queda
> vacía (exactamente `emptyPlot`), y todas las demás quedan como estaban. El cursor no se mueve.

El tipo `Plot`, `isReady`, `emptyPlot` y el dibujo (`gardenToText`) están en
[`skeleton.ts`](skeleton.ts).

## Revisar al agente

La respuesta de un agente está en [`agent.ts`](agent.ts). Es una sola línea, y el comentario dice
que la probó sobre la huerta del capítulo mirando el dibujo. Es cierto: el dibujo sale bien.

1. Antes de correr nada, te proponemos leer la línea del agente y escribir en papel qué registro
   describe para una lechuga lista con 3 días y regada: `{ crop: "lettuce", days: 3, watered: true
   }`.
2. Comparemos ese registro con `emptyPlot`: ¿son iguales? ¿Qué muestra `plotToText` para cada uno?
3. La tarea es escribir el caso del juez que distingue los dos. Pista: no compara dibujos.
4. El paso siguiente es correr el juez del libro contra la versión del agente (en la versión web,
   con **Juzgar** en el bloque del agente). ¿Qué casos pasa? ¿Por qué el del dibujo pasa?
5. Por último, se pide arreglar la línea y correr el juez contra tu esqueleto:

   ```sh
   pnpm judge ejercicios/cap13-registros/02-cosechar
   ```

## Para pensar

Después de la cosecha del agente queda una parcela `{ crop: "none", days: 3, watered: true }`.
¿Es una parcela vacía? El tipo `Plot` dice que sí, que es un valor válido. ¿Qué tendría que pasar
para que el compilador mismo rechazara ese registro? Es la pregunta del capítulo 14.
