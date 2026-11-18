# El ranking de lluvia

Capítulo 15 · Listas y recorridos sobre listas

## El pedido

> `rankByRain(weeks)` describe las mismas semanas, de la más lluviosa a la más seca. Las semanas
> con la misma cantidad de días de lluvia quedan en el orden que tenían. La lista que recibe
> queda como estaba.

La firma vino así en el pedido, con `weeks: Week[]` y no con `readonly Week[]`. Está en
[`skeleton.ts`](skeleton.ts).

## Revisar al agente

La respuesta del agente está en [`agent.ts`](agent.ts). Su comentario dice que la probó con las
cuatro semanas del capítulo, y es verdad: da W2, W3, W1, W4.

1. Antes de correr nada, te proponemos leer el pedido y subrayar cada cosa que promete. Son tres.
2. Para cada promesa, la tarea es buscar en el código del agente la línea que la cumple. ¿Hay alguna
   que no tenga línea?
3. Se pide escribir en papel un caso que muestre la promesa que falta. ¿Qué tiene que hacer el caso
   *después* de llamar a `rankByRain` para que el error se vea?
4. El paso siguiente es correr el juez del libro contra el agente: en la versión web, con **Juzgar**
   en el bloque del agente; en tu computadora, copiando `agent.ts` en `skeleton.ts` (conviene
   guardar antes tu versión):

   ```sh
   pnpm judge ejercicios/cap15-listas/02-ranking
   ```

5. Queda arreglar el error. ¿Y si después se cambia la firma a `weeks: readonly Week[]` y se
   vuelve a poner la versión del agente? ¿Qué dice el compilador?

## Para pensar

El agente devolvió una lista con el orden correcto. Si todo el programa usa sólo lo que
devuelve `rankByRain`, el error no se ve nunca. ¿En qué programa se vería? ¿Cuánto tiempo
después, y lejos de qué línea?
