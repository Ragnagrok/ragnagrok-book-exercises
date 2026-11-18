# Describir valores

Capítulo 4 · Valores, expresiones y tipos

## A mano

En [`skeleton.ts`](skeleton.ts) hay seis nombres con un valor provisorio y el comentario
`// to do`. La tarea es reemplazar, en cada uno, la expresión provisoria por una que describa el
valor que pide su comentario. **No vale escribir el valor directamente** cuando el comentario
pide usar otros nombres o funciones: `width * height` y no `24`.

Antes de escribir cada expresión, conviene anotar en papel qué valor tiene que describir.
Después podés escribirla y correr el juez:

```sh
pnpm judge ejercicios/cap04-valores/01-describir-valores
```

Si el compilador marca un error, vale la pena leerlo entero antes de cambiar nada: casi siempre dice qué tipo
esperaba y qué tipo encontró.

## Para pensar

1. Si en `northEastCorner` escribís `{ x: 5, y: 3 }`, el juez pasa igual. ¿Está bien? ¿Qué
   pasaría con esa expresión si mañana la grilla fuera de 8 por 8 y cambiaras sólo `width` y
   `height`?
2. El juez mira valores, no expresiones. ¿Hay alguna forma de que un juez distinga
   `width * height` de `24`? Vamos a volver a esta pregunta en el capítulo 8, cuando el ancho y el alto sean
   parámetros.
