# Marcar según la dirección

Capítulo 9 · Alternativas y booleanos

Este ejercicio es de **delegar con filtro**, en papel. La parte que hacés vos es el juez.

## El pedido

> `markByDirection(c, d)` pone en la celda actual una marca del color que corresponde a la dirección
> `d`: `"blue"` para `"north"`, `"red"` para `"east"`, `"green"` para `"south"` y `"black"` para
> `"west"`. No mueve el cursor.

## Delegar con filtro, en papel

1. **Primero, tu juez, antes de ver ningún programa.** Una lista de casos: cada uno con la llamada,
   la grilla inicial y la grilla final esperada.
2. ¿Cuántos valores posibles tiene el parámetro `d`? ¿Tu juez tiene un caso para cada uno?
3. En [`agent.ts`](agent.ts) está la versión del agente, que dice que la probó con el norte y con el este, y es
   cierto: con esos dos funciona. Si la ejecutás en papel contra cada uno de tus casos, **¿alguno la
   rechaza?**
4. El programa del agente compila sin errores, y el lint del libro tampoco se queja. A la luz de la
   sección 9.4, ¿por qué ninguno de los dos lo vio? ¿Qué forma de escribirlo habría hecho que el
   lint lo rechazara?
5. Recién ahora conviene abrir [`judge.ts`](judge.ts), el juez del libro, y compararlo con el tuyo.
6. Por último, la tarea es escribir `markByDirection` en [`skeleton.ts`](skeleton.ts) con un `switch` y correr el juez:

   ```sh
   pnpm judge ejercicios/cap09-alternativas/03-marcar-segun
   ```

## Para pensar

“Lo probé con el norte y con el este” es una muestra de dos casos de cuatro. Cuando el parámetro
puede tomar pocos valores, ¿cuánto cuesta probarlos todos? ¿Y cuánto cuesta no hacerlo?
