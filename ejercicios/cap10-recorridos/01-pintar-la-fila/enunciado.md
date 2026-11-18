# Pintar la fila

Capítulo 10 · Repetición condicional y recorridos

## A mano

La tarea es completar `paintRow` en [`skeleton.ts`](skeleton.ts). Como dice el comentario, tiene que funcionar en
una fila de cualquier largo y desde cualquier celda, sin fallar nunca.

Antes de escribir, conviene anotar en papel las cuatro partes del recorrido (sección 10.3): cómo
empieza, qué hace con cada celda, cómo sabe si quedan celdas y cómo pasa a la siguiente.

```sh
pnpm judge ejercicios/cap10-recorridos/01-pintar-la-fila
```

## Para pensar

Uno de los casos del juez es una grilla de una sola celda. Si tu primera versión no lo pasaba,
¿qué parte del recorrido estaba mal? ¿Cuántas veces se ejecuta el cuerpo del `while` en ese caso?
