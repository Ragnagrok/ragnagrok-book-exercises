# La guarda

Capítulo 6 · Subtareas

## A mano

Una guarda es una fila de baldosas que se repite como adorno. Ésta tiene tres baldosas de 2 por
2: roja, azul y roja. En una grilla de 6 por 2, desde la esquina suroeste, tiene que quedar así:

```
  +------+------+------+------+------+------+
1 | R1   | R1   | B1   | B1   | R1   | R1   |
0 | R1   | R1   | B1   | B1   | @ R1 | R1   |
  +------+------+------+------+------+------+
    0      1      2      3      4      5
```

En [`skeleton.ts`](skeleton.ts) el problema ya está dividido en subtareas. Cada una tiene su
nombre, su contrato en el comentario y el cuerpo vacío. **Los nombres y los comentarios no se
cambian**: el juez revisa cada subtarea contra su contrato, por separado.

1. Para empezar, el cuerpo de `frieze`, usando sólo las otras tres subtareas: es el que arma la sección
   6.3 del capítulo, antes de que existan. Si no lo tenés a mano, podés armarlo a partir de los contratos:
   todavía no existen, pero ya sabés qué hacen, porque eso es lo que dice su comentario.
2. Después, completar `redTile`. Conviene dibujar en papel el recorrido del cursor y ver dónde termina.
3. Completar `blueTile` y `nextTile`.
4. Correr el juez:

   ```sh
   pnpm judge ejercicios/cap06-subtareas/01-guarda
   ```

## Para pensar

- `redTile` y `blueTile` son casi iguales. ¿Qué cambia entre una y otra? En el capítulo 7
  vas a poder escribir una sola.
- El juez tiene casos para cada subtarea y casos para la guarda. Si tu `frieze` saliera bien pero
  `redTile` no volviera a la esquina, ¿cómo podría pasar? ¿Qué caso lo detectaría?
