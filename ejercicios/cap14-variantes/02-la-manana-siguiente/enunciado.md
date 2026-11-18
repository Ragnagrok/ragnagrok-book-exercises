# La mañana siguiente

Capítulo 14 · Variantes: estados que no pueden existir

## El pedido

> `nextDay(plot)` describe la parcela a la mañana siguiente. Una planta regada crece un día; una
> que no se regó conserva sus días. En los dos casos amanece seca. La tierra vacía y los caminos
> quedan como estaban.

El tipo `Plot` y el contrato están en [`skeleton.ts`](skeleton.ts).

## Revisar al agente

La respuesta de un agente está en [`agent.ts`](agent.ts). Tiene un `switch` exhaustivo con
`never`, como en la sección 14.4, y el comentario lo hace notar: “el compilador revisa todos los
estados”. Es verdad. Y tiene un error.

1. Antes de correr nada, te proponemos leer el pedido y subrayar cada condición que menciona.
   ¿Cuántas son? El paso siguiente es buscar cada una en el código del agente.
2. El compilador acepta este código. ¿Qué parte del pedido *no* puede revisar el compilador?
   Pensemos en qué valores de `Plot` son posibles y cuáles son correctos.
3. El agente lo probó regando la huerta todos los días. ¿Qué caso habría que probar para que su
   error se notara? Vale la pena escribirlo en papel: la parcela que entra y la que tiene que salir.
4. El paso siguiente es correr el juez del libro contra la versión del agente (en la versión web,
   con **Juzgar** en el bloque del agente). Después, la tarea es arreglarla en tu esqueleto:

   ```sh
   pnpm judge ejercicios/cap14-variantes/02-la-manana-siguiente
   ```

## Para pensar

El tipo hizo imposible que la mañana siguiente devolviera “tierra vacía con 3 días”. No hizo
imposible que una planta sin regar creciera. ¿Por qué una cosa sí y la otra no? ¿Podrías escribir
un tipo que hiciera imposible también la segunda?
