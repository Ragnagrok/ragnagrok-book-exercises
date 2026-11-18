# La esquina noreste

Capítulo 5 · Comandos y efectos: el cursor

## A mano

La tarea es completar `markNorthEastCorner` en [`skeleton.ts`](skeleton.ts). Conviene leer su
comentario con cuidado: tiene que funcionar **en una grilla de cualquier tamaño y desde cualquier celda**, sin
fallar nunca.

```sh
pnpm judge ejercicios/cap05-comandos/02-esquina-noreste
```

## Revisar al agente

Le pedimos lo mismo a un agente, y le mostramos como ejemplo una grilla de 5 por 5 con el
cursor en (0, 0). Su respuesta está en [`agent.ts`](agent.ts). **Todavía no conviene correr el juez.**

1. Si ejecutás en papel el programa del agente sobre la grilla del ejemplo, ¿qué grilla queda?
2. ¿Y sobre una grilla de 3 por 2, desde (0, 0)? ¿En qué comando se corta? ¿Qué
   resultado devuelve `run`?
3. Volvamos al comentario del agente. ¿Qué supuso que el enunciado no decía? ¿De dónde sacó ese
   supuesto?
4. Ahora sí, podés correr el juez contra la versión del agente:

   ```sh
   pnpm judge:agent ejercicios/cap05-comandos/02-esquina-noreste
   ```

   ¿Cuántos casos pasa? ¿Cuál es el único caso que habrías probado si sólo miraras el ejemplo?
5. Si el juez sólo tuviera el primer caso, ¿el programa del agente estaría bien? ¿Qué te dice
   eso sobre los ejemplos que le das a un agente?
