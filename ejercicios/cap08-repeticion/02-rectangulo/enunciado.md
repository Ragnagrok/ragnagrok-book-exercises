# Rectángulo

Capítulo 8 · Repetición simple y funciones

## A mano

En [`skeleton.ts`](skeleton.ts) hay dos procedimientos con huecos. La tarea es completarlos **sin cambiar
sus nombres, sus parámetros ni lo que dice su comentario**: el comentario es el contrato, y el
juez lo revisa al pie de la letra.

1. `row(c, color, length)` pone una marca de `color` en `length` celdas seguidas hacia el este,
   empezando por la actual, y **vuelve** a la celda donde empezó.

   Precondición: `length` es al menos 1, y hay `length` celdas hacia el este contando la actual.

2. `rectangle(c, color, width, height)` pinta un rectángulo **relleno** de `width` por `height`
   celdas, con la celda actual como esquina suroeste. El cursor termina donde empezó.

   Precondición: `width` y `height` son al menos 1, y el rectángulo entra en la grilla.

`rectangle` usa `row` como subtarea.

Antes de escribir, conviene contar en papel, para una fila de 4 celdas: ¿cuántas marcas hay que poner?
¿Cuántas veces hay que moverse al este? ¿Y al oeste para volver? Si las tres respuestas te dan
el mismo número, vale la pena revisarlas: el juez tiene un caso pensado para eso.

Para correr el juez contra tu esqueleto:

```sh
pnpm judge ejercicios/cap08-repeticion/02-rectangulo
```
