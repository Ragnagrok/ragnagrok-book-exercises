# La cruz

Capítulo 6 · Subtareas

## A mano

Esta vez el esqueleto no trae las subtareas: decidirlas es parte del ejercicio. En
[`skeleton.ts`](skeleton.ts) está sólo el contrato de `cross`:

> Dibuja una cruz roja con centro en la celda actual: exactamente una marca roja en la celda
> actual y exactamente una en cada una de sus cuatro vecinas. El cursor termina en el centro.
> Precondición: la celda actual tiene las cuatro vecinas.

1. Antes de escribir código, conviene dibujar en papel la cruz en una grilla de 3 por 3 y escribir, en
   castellano, en qué partes se divide el problema. Cada parte va a ser una subtarea.
2. Para cada subtarea, se pide su contrato: qué dibuja, dónde empieza y dónde termina el cursor,
   y su precondición. **Dónde termina el cursor es parte del contrato**, no un detalle.
3. Después, `cross` usando sólo tus subtareas, y recién entonces cada subtarea.
4. Por último, correr el juez:

   ```sh
   pnpm judge ejercicios/cap06-subtareas/03-cruz
   ```

## Para pensar

- ¿Cuántas subtareas usaste? Podés comparar tu división con la de otra persona, o con la que te
  proponga un agente si le pedís sólo la división, sin el código. ¿Hay una división correcta?
- Tus subtareas son casi iguales entre sí: cambia la dirección. En el capítulo 7 vas a poder
  escribir una sola.
- El juez tiene un caso en el que la celda del centro ya tenía una marca azul. ¿Por qué ese caso
  está? ¿Qué programa equivocado rechaza?
