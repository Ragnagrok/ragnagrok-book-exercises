# La marca doble

Capítulo 7 · Parámetros: dejar huecos

Un ejercicio de **delegar con filtro**. Todavía no vas a usar un agente de verdad: vas a escribir
la parte que en la práctica es tuya, el juez, antes de ver ningún programa.

## El pedido

> `doubleMark(c, color, direction)` pone una marca de `color` en la celda actual y otra en la
> celda vecina hacia `direction`, y vuelve a la celda actual.
> Precondición: hay una celda hacia `direction`.
>
> Ejemplo: en una grilla de 3 por 1, desde (0, 0), `doubleMark(c, "red", "east")` deja una roja en
> (0, 0), una roja en (1, 0) y el cursor en (0, 0).

## Delegar con filtro, en papel

1. **Primero, tu juez, antes de ver ningún programa.** Una lista de casos: cada uno con la llamada
   (qué argumentos), la grilla inicial y lo que tiene que pasar (la grilla final, o una falla).
2. En la firma, `doubleMark` tiene dos huecos, `color` y `direction`. ¿Cuántos valores posibles
   puede recibir cada uno? ¿Tus casos prueban más de un valor de cada hueco?
3. El ejemplo del pedido usa un solo color y una sola dirección. Si tu juez sólo tuviera el
   ejemplo, ¿qué partes del pedido quedarían sin comprobar?
4. En [`agent.ts`](agent.ts) está la versión del agente, que dice que la verificó con el ejemplo, y es cierto.
   Si la ejecutás en papel contra cada uno de tus casos, **¿alguno la rechaza?**
5. Recién ahora conviene abrir [`judge.ts`](judge.ts) y compararlo con el tuyo.
6. Por último, la tarea es escribir `doubleMark` en [`skeleton.ts`](skeleton.ts) y correr el juez:

   ```sh
   pnpm judge ejercicios/cap07-parametros/03-doble
   ```

## Para pensar

El agente dejó un hueco en `direction` para ir, y escribió un valor fijo para volver. Un
parámetro promete que el procedimiento funciona con *cualquier* valor de ese tipo. Un juez que prueba
un solo valor de cada parámetro, ¿está comprobando esa promesa?
