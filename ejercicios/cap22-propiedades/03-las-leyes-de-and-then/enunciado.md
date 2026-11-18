# Las leyes de `andThen`

Capítulo 22 · Propiedades y generadores

Un ejercicio de **delegar con filtro**. El agente implementa; vos escribís las leyes que deciden si
lo que implementó es lo que pediste.

## El pedido que le vas a dar al agente

> `andThen(first, second)` es el programa que hace `first` y, desde donde `first` dejó la grilla,
> hace `second`. Si `first` falla, `andThen(first, second)` falla con el mismo motivo, y `second`
> no se ejecuta.

Un programa es un valor (`Program`, en el esqueleto): `andThen` toma dos piezas y devuelve una pieza
de la misma forma, que se puede volver a combinar. Es un combinador, como los de la sección 22.7.

## Delegar con filtro

1. **Primero, la ley que se le ocurre a cualquiera.** La tarea es escribir, en `andThenLaws` de
   [`skeleton.ts`](skeleton.ts), sólo la asociatividad: correr `andThen(andThen(a, b), c)` da lo
   mismo que correr `andThen(a, andThen(b, c))`. Vas a necesitar una manera de comparar dos
   resultados de `run`: el `kind`, la grilla y, si fue una falla, el motivo.
2. Después, podés correr el juez:

   ```sh
   pnpm judge ejercicios/cap22-propiedades/03-las-leyes-de-and-then
   ```

   El juez guarda tres respuestas de agentes, todas equivocadas. ¿Cuántas rechaza tu ley?
3. **Después, la ley que dice qué significa `andThen`.** Si releés el pedido, vas a ver que dice qué
   tiene que pasar cuando `first` termina bien y qué cuando falla. Se trata de escribirlo como una
   ley que compare `run(andThen(a, b), g)` con lo que da correr `a` y, después, `b`, y volver a
   correr el juez.
4. Si tenés un agente a mano, podés pedirle `andThen` con el pedido de arriba y juzgar lo que te
   devuelva con tus leyes, copiando su respuesta como una cuarta entrada de la lista del juez.

## Para pensar

- La asociatividad es verdadera para el `andThen` del libro. ¿Por qué no alcanza? ¿Qué tienen en
  común las tres respuestas que la cumplen?
- Una de las respuestas tiene una razón escrita en un comentario: que un paso que falla no
  frene todo el dibujo. ¿Es una mala idea? ¿Por qué tiene que decidirla quien pide, y no quien
  implementa?
