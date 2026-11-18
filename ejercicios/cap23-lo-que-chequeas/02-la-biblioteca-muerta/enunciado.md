# La biblioteca muerta

Capítulo 23 · Lo que chequeás, no lo que pediste

## El pedido

Es el gráfico de barras del capítulo 12, con las decisiones ya tomadas (los empates llevan verde
todos; si todos los datos son cero, no hay verde) y con un pedido más:

> Entregalo como una **biblioteca**: `drawBar` y `chart` se exportan porque otros programas (un
> gráfico de dos filas, un histograma) van a usar `drawBar` por su cuenta.

Para chequearse, el agente tenía a mano los casos del juez que miran `chart`. Los corrió mientras
trabajaba, hasta que pasaron todos.

## Revisar al agente

La respuesta está en [`agent.ts`](agent.ts). Su nota dice que todos los casos de `chart` pasan, y
es verdad. **Conviene no correr el juez todavía.**

1. Para empezar, podés buscar en el código todas las llamadas a `drawBar`. ¿Cuántas hay? ¿Qué
   dibuja, entonces, las barras de `chart`?
2. Conviene leer el contrato de `drawBar` y después su cuerpo. ¿Dónde deja el cursor? ¿Qué pasa con
   una barra que no entra?
3. Imaginemos que vaciás el cuerpo de `drawBar` (que no haga nada). ¿Cuántos casos de `chart`
   dejarían de pasar? Es el experimento que hicieron los autores del artículo de la sección 23.1.
4. Ahora sí, podés correr el juez contra la versión del agente. En la web, con **Juzgar**; en tu
   computadora, copiando `agent.ts` en `skeleton.ts` y corriendo

   ```sh
   pnpm judge ejercicios/cap23-lo-que-chequeas/02-la-biblioteca-muerta
   ```

5. Se pide arreglar `drawBar` para que cumpla su contrato, y hacer que `chart` la use. Si `markTop`
   hace falta otra vez, habrá que escribirla.

## Para pensar

- El chequeo del agente miraba por una sola ventana: el gráfico entero. ¿Qué parte de lo pedido
  quedaba fuera de esa ventana?
- ¿Por qué importa que `chart` use `drawBar`, si las dos funcionan bien por separado? Pensemos en
  qué pasa el día que alguien cambie una de las dos.
