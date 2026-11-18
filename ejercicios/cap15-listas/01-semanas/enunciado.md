# Semanas

Capítulo 15 · Listas y recorridos sobre listas

## A mano

En [`skeleton.ts`](skeleton.ts) está el registro `Week` de la sección 15.7 y tres funciones para
completar sobre una lista de semanas. La idea es escribirlas sin agente, en este orden:

1. `daysWithoutRain`: cuántos días sin lluvia hubo en total. Cada semana tiene 7 días.
2. `labelsAbove`: las etiquetas de las semanas con una máxima **mayor** que `temp`, en el orden
   de la lista.
3. `coldest`: la semana más fría. Si hay empate, la primera; si la lista está vacía, `undefined`.

Antes de escribir cada una, conviene responder en papel:

- ¿Qué recorrido con nombre es (`map`, `filter`, `reduce`, una búsqueda, o ninguno)?
- Si es un acumulador: ¿dónde empieza, cómo se actualiza, qué da con la lista vacía?
- ¿Qué caso de prueba la rompería si te equivocaras en el primer elemento, en el último o en el
  empate?

Te proponemos escribir al menos una de las tres de dos maneras: con un `for … of` y con un método
de las listas. Después, podés correr el juez:

```sh
pnpm judge ejercicios/cap15-listas/01-semanas
```

## Para pensar

1. Para `coldest`, ¿por qué no sirve empezar el acumulador en `0`? ¿Y en el primer elemento,
   `weeks[0]`? (Pensemos en el tipo que te da el compilador y en lo que vale con la lista vacía.)
2. Si escribís `coldest` con `reduce`, ¿qué valor inicial le das? ¿Qué cambia si no le das
   ninguno?
