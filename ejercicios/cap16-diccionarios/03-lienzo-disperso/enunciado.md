# El lienzo disperso

Capítulo 16 · Diccionarios y conjuntos

Un ejercicio de **delegar con filtro**: vos escribís el juez; el programa lo escribió un agente.

## El pedido

> Un lienzo sin bordes: sólo se guardan las celdas pintadas, cada una con su color, en un
> diccionario cuyas claves son posiciones escritas como texto.
>
> - `paint(canvas, p, color)` describe el mismo lienzo con la celda `p` pintada de `color` (si ya
>   estaba pintada, el color nuevo reemplaza al viejo). Valen cualquier `x` e `y` enteros, también
>   negativos o grandes. El lienzo que recibe queda como estaba.
> - `colorAt(canvas, p)` describe el color de la celda `p`, o `undefined` si no está pintada.

El tipo `Canvas` y el lienzo vacío `blank` están en [`skeleton.ts`](skeleton.ts). Cómo se
escriben las claves lo decide quien implementa.

## Delegar con filtro, en papel

1. **Tu juez se escribe antes de ver ningún programa.** Cada caso: qué se pinta, en qué orden, qué
   se lee, y qué tiene que dar. Entre cinco y ocho casos.
2. Tu juez sólo puede usar `blank`, `paint` y `colorAt`, porque no sabe cómo son las claves. ¿Hay
   algo del pedido que no podés comprobar así?
3. Conviene releer la sección 16.5: una clave tiene que ser distinta para posiciones distintas. La
   tarea es escribir un caso que lo ponga a prueba. ¿Tus posiciones tienen todas coordenadas de una
   cifra? Pensemos qué pasa con las de dos.
4. Ahora sí, podés abrir [`agent.ts`](agent.ts) y ejecutarlo en papel contra cada uno de tus casos.
   **¿Alguno lo rechaza?**
5. Recién ahora llega el momento de abrir [`judge.ts`](judge.ts) y compararlo con el tuyo.
6. Por último, se pide escribir `paint` y `colorAt` en el esqueleto y correr el juez:

   ```sh
   pnpm judge ejercicios/cap16-diccionarios/03-lienzo-disperso
   ```

## Para pensar

En una grilla de 10 por 10, todas las coordenadas tienen una sola cifra, y la clave del agente
nunca confunde dos celdas. ¿Cuántos de los ejemplos que se te ocurren primero para un lienzo son
así de chicos? ¿Qué te dice eso sobre los casos que hay que agregar *a propósito*?
