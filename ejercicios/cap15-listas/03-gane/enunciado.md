# ¿Gané?

Capítulo 15 · Listas y recorridos sobre listas

Un ejercicio de **delegar con filtro**: vos escribís el juez; el programa lo escribió un agente.

## El pedido

> `won(level)` dice si el nivel está ganado: **cada caja está sobre un destino**. En nuestros
> niveles puede haber más destinos que cajas; los destinos que sobran no importan. Dónde está el
> jugador tampoco importa. Un nivel sin cajas está ganado.

El nivel se describe con listas, una por clase de objeto, como en la sección 15.7. El tipo
`Level` y la función `isIn` ya están en [`skeleton.ts`](skeleton.ts).

## Delegar con filtro, en papel

1. **Tu juez se escribe antes de ver ningún programa.** Cada caso: las listas de cajas y de
   destinos, y si el nivel está ganado o no. Entre cuatro y seis casos.
2. Conviene releer el pedido y subrayar las frases que no son la primera. Cada una es una decisión
   que alguien ya tomó. ¿Tenés un caso para cada una?
3. Pensemos en otra lectura posible de “ganar”: “cada destino tiene una caja”. ¿Hay niveles donde
   las dos lecturas den lo mismo? ¿Y alguno donde den distinto? Si tu juez no tiene uno de esos,
   conviene agregarlo.
4. Ahora sí, podés abrir [`agent.ts`](agent.ts) y ejecutarlo en papel contra cada uno de tus casos.
   **¿Alguno lo rechaza?**
5. Recién ahora llega el momento de abrir [`judge.ts`](judge.ts) y compararlo con el tuyo.
6. Por último, se pide escribir `won` en el esqueleto y correr el juez:

   ```sh
   pnpm judge ejercicios/cap15-listas/03-gane
   ```

## Para pensar

En un nivel con tantas cajas como destinos, y sin dos cajas en el mismo lugar, “cada caja está
sobre un destino” y “cada destino tiene una caja” son la misma condición. El agente eligió la
segunda y la probó en niveles así. ¿Cuántos de tus casos tenían tantas cajas como destinos?
