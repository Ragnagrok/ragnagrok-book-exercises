# Las esquinas de la grilla

Capítulo 4 · Valores, expresiones y tipos

## A mano

En [`skeleton.ts`](skeleton.ts), la tarea es completar las expresiones que describen las esquinas
de una grilla de 7 columnas por 5 filas, en función de `width` y `height`, y cuántas celdas tiene
una fila. Antes de escribir, conviene dibujar en papel la grilla con sus números de fila y de columna, como lo
dibuja Rune en texto.

```sh
pnpm judge ejercicios/cap04-valores/02-esquinas-de-la-grilla
```

## Revisar al agente

Le pedimos este mismo ejercicio a un agente. Su respuesta está en [`agent.ts`](agent.ts).
**Todavía no conviene correr el juez.**

1. Para empezar, podés leer las cinco expresiones del agente y escribir en papel qué valor
   describe cada una.
2. Si marcás en tu dibujo de la grilla dónde cae cada esquina del agente, ¿caen todas adentro?
3. Los comentarios del agente explican su razonamiento ("la columna número `width`"). ¿Qué
   idea equivocada tiene el agente sobre cómo se numeran las columnas? ¿Hay alguna expresión del
   agente que esté bien aunque comparta esa idea?
4. Ahora sí, es momento de correr el juez contra la versión del agente y comparar con lo que
   predijiste. En la web, se hace con el botón **Juzgar** del bloque del agente. En tu computadora,
   primero conviene guardar tu versión con un commit; después se copia la del agente encima de la
   tuya y se corre el juez:

   ```sh
   cp ejercicios/cap04-valores/02-esquinas-de-la-grilla/agent.ts ejercicios/cap04-valores/02-esquinas-de-la-grilla/skeleton.ts
   pnpm judge ejercicios/cap04-valores/02-esquinas-de-la-grilla
   ```

   Después, `git restore` te devuelve a tu versión.

5. El compilador aceptó el código del agente sin una queja. ¿Por qué no pudo ver el error?
   ¿Qué sabe el compilador de una `Position` y qué no sabe?
