# Poner varias

Capítulo 8 · Repetición simple y funciones

Este ejercicio es de **delegar con filtro**, en papel, como el de "Verde al este" del capítulo 5.
La parte que hacés vos es el juez.

## El pedido

> Pone `amount` marcas de `color` en la celda actual.
> Precondición: `amount` es un número entero mayor o igual a 0. Si no lo es, falla.

## Delegar con filtro, en papel

1. **Primero, tu juez, antes de ver ningún programa.** En una hoja, una lista de casos.
   Cada caso dice con qué argumentos se llama a `putSeveral`, sobre qué grilla, y qué tiene que
   pasar: la grilla final, o que falle.
2. Al lado de cada caso, conviene anotar qué parte del pedido comprueba.
3. Vale la pena releer el pedido palabra por palabra, con atención especial a la segunda oración: dice qué
   tiene que pasar cuando **no** se cumple la precondición. ¿Algún caso tuyo lo comprueba?
   ¿Qué números son "enteros mayores o iguales a 0", y cuáles no lo son?
4. Recién ahora, [`agent.ts`](agent.ts): es lo que escribió un agente. Si lo ejecutás en papel contra
   cada uno de tus casos, **¿alguno de tus casos lo rechaza?** Si ninguno lo rechaza, tu juez
   habría aceptado un programa que no cumple el pedido.
5. Después, [`judge.ts`](judge.ts), el juez del libro. Comparado con el tuyo,
   ¿qué casos tiene que vos no tenías? ¿Y al revés?
6. Por último, la tarea es escribir el programa en [`skeleton.ts`](skeleton.ts) y correr el juez:

   ```sh
   pnpm judge ejercicios/cap08-repeticion/04-poner-varias
   ```

   Para comprobar que la cantidad es entera, TypeScript tiene `Number.isInteger(amount)`, que
   describe `true` o `false`.

## Para pensar

¿Cuántas marcas pone el programa del agente si le pasás `2.5`? Conviene ejecutarlo en papel contando con
cuidado cada vuelta. ¿Te parece un resultado razonable para quien lo llamó así? ¿Qué es peor para
esa persona: que el programa falle o que ponga ese número de marcas?
