# Celdas con rojas

Capítulo 11 · Variables y memoria

Un ejercicio de **delegar con filtro**, en papel: vos escribís el juez; el programa lo escribió
un agente.

## El pedido

> Describe cuántas celdas de la fila del cursor tienen al menos una marca roja. No cambia
> ninguna marca; el cursor puede terminar en cualquier celda de la fila.

## Delegar con filtro, en papel

1. **Primero, tu juez, antes de ver ningún programa.** Casos con su grilla inicial y el número que
   tiene que describir la función.
2. En el pedido hay una palabra que decide qué se cuenta. ¿Cuál es? ¿Alguno de tus casos
   distinguiría entre contar *celdas* y contar *marcas*? Si no, vale la pena agregarlo.
3. También conviene un caso con la grilla más chica posible.
4. Recién ahora, [`agent.ts`](agent.ts). Si lo ejecutás en papel contra cada uno de tus casos,
   **¿alguno lo rechaza?**
5. Después, [`judge.ts`](judge.ts), el juez del libro, para compararlo con el tuyo.
6. Por último, la tarea es escribir el programa en [`skeleton.ts`](skeleton.ts) y correr el juez:

   ```sh
   pnpm judge ejercicios/cap11-variables/03-celdas-con-rojas
   ```

   Para correrlo contra el agente: en la versión web, **Juzgar** en el bloque del agente; en tu
   computadora, alcanza con copiar `agent.ts` en `skeleton.ts` (conviene guardar antes tu versión).

## Para pensar

El comentario del agente dice “cuenta las rojas”. El pedido dice “cuántas celdas tienen”. Si tus
casos sólo tenían celdas con una marca roja como mucho, las dos lecturas dan siempre lo mismo.
¿Qué te dice eso sobre los ejemplos que elegís para un juez?
