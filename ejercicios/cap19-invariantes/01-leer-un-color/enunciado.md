# Leer un color

Capítulo 19 · Representación e invariantes

## A mano

En el capítulo 3 quedó una promesa pendiente: hay formas correctas de convertir un texto en un
color, y no consisten en prometerle al compilador que el texto ya es uno (`text as Color`). La tarea
es completar `parseColor` en [`skeleton.ts`](skeleton.ts). Recibe cualquier texto y describe el
color, si el texto es exactamente uno de los cuatro nombres, o `undefined` si no.

Antes de escribir:

1. Conviene hacer en papel una lista de textos que *no* son colores y que alguien podría escribir
   creyendo que sí. ¿Cuántos se te ocurren en un minuto?
2. Hay que elegir cómo vas a hacer que el compilador sepa que lo que devolvés es un `Color`. Hay al
   menos dos maneras sin `as`: un `switch` sobre el texto, o buscar el texto en la lista `colors` de
   Rune. Las dos funcionan porque, adentro de la comparación, el compilador ya sabe más que antes.

```sh
pnpm judge ejercicios/cap19-invariantes/01-leer-un-color
```

## Para pensar

El juez no acepta `"Red"`. ¿Te parece bien? Si quisieras aceptar mayúsculas, ¿dónde iría ese
cambio: adentro de `parseColor` o antes de llamarla? ¿Qué cambiaría para el resto del programa?
