# Gráfico de barras

Capítulo 12 · Puesta en común

## El pedido

> En la fila de abajo de la grilla hay datos: cada celda tiene una cantidad de marcas rojas.
> Dibujá un gráfico de barras: arriba de cada dato, una barra de marcas azules de esa altura.
> Marcá con verde la punta de la barra más alta. El cursor empieza en la esquina suroeste y tiene
> que terminar ahí.

Los contratos de `maxHeight`, `drawBar` y `chart` están en
[`skeleton.ts`](skeleton.ts).

## Revisar al agente

La respuesta de un agente está en [`agent.ts`](agent.ts). Funciona con los datos del ejemplo del
capítulo (1, 3, 2 y 0)… casi. Tiene **tres errores de tres clases distintas**, y además toma
algunas decisiones que el pedido no tomaba.

1. Antes de correr nada, conviene armar en papel la tabla de contratos de la sección 12.3: para cada
   subtarea, qué promete y dónde deja el cursor, señalando las que no cumplen lo que prometen.
2. Después, los casos de tu juez en papel (sección 12.6), cada uno con el error que atraparía.
3. Ahora sí, se corre el juez del libro contra la versión del agente: en la versión web, con **Juzgar** en el
   bloque del agente; en tu computadora, copiando `agent.ts` en `skeleton.ts` (conviene guardar antes tu
   versión) y corriendo

   ```sh
   pnpm judge ejercicios/cap12-puesta-en-comun/01-grafico-de-barras
   ```

4. La tarea es arreglar los errores **de a uno**, corriendo el juez después de cada arreglo y anotando qué casos
   pasan con cada uno.
5. Por último, se pide una lista separada con las decisiones que tomó el agente y que no son errores, y
   para cada una, el caso del juez que la deja escrita.
