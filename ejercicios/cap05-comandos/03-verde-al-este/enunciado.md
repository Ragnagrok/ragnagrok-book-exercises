# Verde al este

Capítulo 5 · Comandos y efectos: el cursor

Éste es el primer ejercicio de **delegar con filtro**. Todavía no vas a usar un agente de
verdad: vas a hacer, en papel, la parte que en la práctica es tuya.

## El pedido

> Pone una marca verde en la celda que está al este de la actual y vuelve a la actual.
> Precondición: hay una celda al este.

## Delegar con filtro, en papel

1. **Primero, tu juez, antes de ver ningún programa.** La tarea es escribir en una hoja una
   lista de casos. Cada caso tiene una grilla inicial y lo que tiene que pasar: la grilla final, o
   falla. Se trata de escribir todos los casos que te parezcan necesarios para estar seguro de que
   un programa cumple el pedido, en el formato de texto de Rune.
2. Al lado de cada caso, conviene anotar qué parte del pedido comprueba.
3. Si revisás el pedido palabra por palabra, ¿hay alguna parte que ninguno de tus casos
   compruebe?
4. Ahora sí, podés abrir [`agent.ts`](agent.ts): es lo que escribió un agente. El paso siguiente
   es ejecutarlo en papel contra cada uno de tus casos. **¿Alguno de tus casos lo rechaza?** Si ninguno lo rechaza, tu juez
   habría aceptado un programa equivocado.
5. Recién ahora conviene abrir [`judge.ts`](judge.ts), el juez del libro, y compararlo con el
   tuyo.
   ¿Qué casos tiene que vos no tenías? ¿Y al revés?
6. Por último, la tarea es escribir el programa en [`skeleton.ts`](skeleton.ts) y correr el juez:

   ```sh
   pnpm judge ejercicios/cap05-comandos/03-verde-al-este
   pnpm judge:agent ejercicios/cap05-comandos/03-verde-al-este
   ```

## Para pensar

El programa del agente hace exactamente lo que dice *su* comentario. ¿Qué parte del pedido se
perdió entre el pedido y el comentario? Si el agente te hubiera mostrado sólo la grilla final,
sin el cursor, ¿te habrías dado cuenta?
