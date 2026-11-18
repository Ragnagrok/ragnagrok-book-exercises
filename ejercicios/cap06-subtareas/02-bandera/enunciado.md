# La bandera

Capítulo 6 · Subtareas

## El pedido

Una bandera de tres franjas horizontales de 3 celdas: verde abajo, negra en el medio y verde
arriba. La celda actual es la esquina suroeste, el cursor termina donde empezó, y tiene que
funcionar **desde cualquier celda** que tenga lugar. En [`skeleton.ts`](skeleton.ts) están las tres
subtareas con su contrato.

Al agente le mostramos como ejemplo una grilla de 3 por 3, con el cursor en (0, 0).

## Revisar al agente

La respuesta del agente está en [`agent.ts`](agent.ts). **Conviene no correr el juez todavía.**

1. Si ejecutás en papel `flag` del agente sobre la grilla del ejemplo, ¿queda la bandera? ¿Dónde
   termina el cursor?
2. Vale la pena comparar el comentario de `greenStripe` del agente con el de `skeleton.ts`. ¿Qué
   decidió el agente sobre dónde termina el cursor? ¿Quién le pidió eso?
3. Como sus franjas no vuelven, el agente tuvo que arreglarlo en `flag`. ¿Con qué? ¿Desde qué
   celdas funciona ese arreglo, y desde cuáles no? Podés ejecutarlo en papel en una grilla de 5 por 5,
   empezando en (2, 1).
4. Ahora sí, se juzga la versión del agente. En la versión web del libro, el bloque del agente tiene su
   botón **Juzgar**. En tu computadora, alcanza con copiar el contenido de `agent.ts` en `skeleton.ts` y
   correr:

   ```sh
   pnpm judge ejercicios/cap06-subtareas/02-bandera
   ```

   ¿Cuántos casos pasa? ¿El caso del ejemplo es uno de los que pasa?
5. Por último, la tarea es corregir el programa del agente. Alcanza con arreglar las subtareas para que
   cumplan su contrato; `flag` después se simplifica sola.

## Para pensar

El error no está en la línea que se ve mal. Está en una subtarea que hace otra cosa que la que
dice su contrato, y en un arreglo que lo tapa en el único caso que el agente miró. Si el juez
sólo tuviera el caso del ejemplo, ¿la bandera del agente estaría bien?
