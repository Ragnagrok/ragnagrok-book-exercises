# Los colores de la grilla

Capítulo 16 · Diccionarios y conjuntos

## A mano

En [`skeleton.ts`](skeleton.ts) hay dos funciones sobre una grilla de marcas, para escribir sin
agente:

1. `colorsUsed(g)`: el **conjunto** de los colores que aparecen en alguna celda.
2. `cellsPerColor(g)`: un **diccionario** que a cada color que aparece le asocia en cuántas
   celdas aparece. Se cuentan celdas, no marcas: una celda con `R3` cuenta una vez. Un color que
   no aparece no es clave del diccionario.

Las dos son recorridos de todas las posiciones (`positions(g)`), y en cada posición, de todos los
colores (`colors`). Antes de escribir, conviene responder en papel:

- ¿Qué acumulador lleva cada una? ¿Dónde empieza?
- En `cellsPerColor`, ¿qué describe `counts.get(c)` la primera vez que aparece un color? ¿Cómo
  lo resolvés?
- ¿Qué cambiaría si el pedido dijera “con un 0 para los colores que no aparecen”? ¿Qué tipo
  usarías entonces? (Pista: `Marks`.)

Después, podés correr el juez:

```sh
pnpm judge ejercicios/cap16-diccionarios/01-colores-de-la-grilla
```

## Para pensar

El juez compara los conjuntos y los diccionarios convirtiéndolos en listas ordenadas. ¿Por qué no
los compara directamente? ¿Qué tendría que pasar para que dos diccionarios con las mismas claves
y los mismos valores, cargados en distinto orden, se consideren iguales?
