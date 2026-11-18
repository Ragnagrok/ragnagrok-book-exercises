# Ir a la primera roja

Capítulo 10 · Repetición condicional y recorridos

Un ejercicio de **delegar con filtro**, todavía en papel: la parte que es tuya es el juez.

## El pedido

> Mueve el cursor hacia el este hasta la primera celda que tiene al menos una marca roja,
> contando la celda actual. Si desde la celda actual hasta el borde este no hay ninguna marca
> roja, falla. No cambia ninguna marca.

## Delegar con filtro, en papel

1. **Primero, tu juez, antes de ver ningún programa.** En una hoja, casos con su grilla
   inicial y lo que tiene que pasar: la grilla final, o falla, en el formato de texto de
   Rune.
2. Al lado de cada caso, conviene anotar qué frase del pedido comprueba. Hay cuatro frases; ¿las cubriste
   todas?
3. Si no lo tenías, vale la pena agregar un caso con la grilla más chica posible.
4. Recién ahora, [`agent.ts`](agent.ts). Si lo ejecutás en papel contra cada uno de tus casos,
   **¿alguno de tus casos lo rechaza?** Ojo: un programa que no termina no es un programa que
   falla. Rune lo corta después de muchos pasos y lo informa como colgado (`"hung"`).
5. Después, [`judge.ts`](judge.ts), el juez del libro, para compararlo con el tuyo.
6. Por último, la tarea es escribir el programa en [`skeleton.ts`](skeleton.ts) y correr el juez:

   ```sh
   pnpm judge ejercicios/cap10-recorridos/03-buscar-una-roja
   ```

   Para correrlo contra el agente: en la versión web, **Juzgar** en el bloque del agente; en tu
   computadora, alcanza con copiar `agent.ts` en `skeleton.ts` (conviene guardar antes tu versión).

## Para pensar

El comentario del agente dice, con razón, que su programa nunca se cae de la grilla. ¿Eso alcanza
para que sea correcto? ¿Qué pregunta habría que hacerle a cada `while` además de “¿se cae?”?
