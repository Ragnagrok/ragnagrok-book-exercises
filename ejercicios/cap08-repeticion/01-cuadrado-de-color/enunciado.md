# Cuadrado de color

Capítulo 8 · Repetición simple y funciones

## A mano

En [`skeleton.ts`](skeleton.ts) hay dos procedimientos con huecos. La tarea es completarlos **sin cambiar
sus nombres, sus parámetros ni lo que dice su comentario**: el comentario es el contrato, y el
juez lo va a revisar al pie de la letra.

1. `line(c, color, direction, length)` pone una marca de `color` en `length` celdas seguidas,
   empezando por la celda actual y avanzando hacia `direction`, y deja el cursor en la celda
   *siguiente* a la última que marcó.

   Precondición: hay `length` celdas hacia `direction` desde la actual, sin contarla.

2. `square(c, color, size)` dibuja el **borde** de un cuadrado de `size` celdas por lado, con
   la celda actual como esquina suroeste. Cada celda del borde termina con **exactamente una**
   marca de `color`, y el cursor termina donde empezó.

   Precondición: `size` es al menos 2, y hay lugar hacia el este y hacia el norte.
   Si `size` es menor que 2, tiene que fallar con un motivo que mencione el lado
   (con `requires`).

`square` usa `line` como subtarea. Pista: un cuadrado de lado 3 son cuatro líneas, pero
no de largo 3.

Para correr el juez contra tu esqueleto:

```sh
pnpm judge ejercicios/cap08-repeticion/01-cuadrado-de-color
```

## Revisar al agente

Le pedimos este mismo ejercicio a un agente. Su respuesta está en [`agent.ts`](agent.ts). Antes
de correr nada:

1. Según el código del agente, ¿qué dibuja `square(c, "red", 3)`? Conviene dibujarlo en papel con el
   formato de texto de Rune.
2. ¿Se *ve* bien? ¿*Está* bien? ¿Qué parte del enunciado no cumple?
3. Ahora sí, se juzga la versión del agente y se compara con lo que predijiste. En la versión web del libro,
   el bloque del agente tiene su botón **Juzgar**. En tu computadora, alcanza con copiar el contenido de
   `agent.ts` en `skeleton.ts` y correr:

   ```sh
   pnpm judge ejercicios/cap08-repeticion/01-cuadrado-de-color
   ```

4. El agente no cambió el nombre ni los parámetros de `line`. ¿Qué cambió? La respuesta está
   en el comentario de su `line`, comparado con el contrato del esqueleto: es la tercera parte
   del contrato del capítulo 6, la que más se olvida.

## Para pensar

Cada `line` del agente, mirada sola, dibuja una línea correcta de `length` celdas. El error no
está en ninguna línea: está en cómo encajan. ¿Qué tendría que haber probado el agente para darse
cuenta, si sólo probaba `line`?

Y uno sobre el orden de los argumentos, del capítulo 7: `line` recibe un color, una dirección y un
número. Si alguien invierte el color y la dirección en una llamada, ¿quién se da cuenta: el
compilador o el juez? ¿Y si invierte dos argumentos del mismo tipo?
