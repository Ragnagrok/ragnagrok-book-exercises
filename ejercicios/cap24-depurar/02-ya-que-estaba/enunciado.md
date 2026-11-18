# Ya que estaba

Capítulo 24 · Depurar

## El error

Es el gráfico de barras del capítulo 12, diez commits después. El aviso dice: “con todos los
datos en cero, el gráfico pone marcas verdes en la fila de los datos”. `git bisect` encontró el
commit que lo trajo: `tidy: extract isTallest()`, un cambio que decía ordenar el código y además
cambió lo que hace (sección 24.4).

[`skeleton.ts`](skeleton.ts) es el código tal como está hoy, con el error adentro.

## Revisar al agente

Le pedimos el arreglo a un agente. Su respuesta está en [`agent.ts`](agent.ts), y su informe dice:

> Fixed: `isTallest` checks `maximum > 0` again, so a row of zeros gets no green mark. The
> reproduction passes. While I was at it, I made `drawBar` defensive: it draws only what fits,
> so it never fails. Also added a line about it to the README.

**Conviene no correr el juez todavía.**

1. Si comparás `agent.ts` con `skeleton.ts`, línea por línea (o con `git diff`, si lo copiás a un
   repositorio), ¿cuántos cambios hay? ¿Cuál arregla el aviso?
2. Vale la pena releer el contrato de `drawBar` en el código del agente. ¿Sigue diciendo la verdad?
3. En el capítulo 12, ¿qué se había decidido para una barra que no entra? ¿Dónde estaba escrita esa
   decisión?
4. Ahora sí, el juez contra la versión del agente. En la web, se corre con **Juzgar**; en tu
   computadora, copiando `agent.ts` en `skeleton.ts` y corriendo

   ```sh
   pnpm judge ejercicios/cap24-depurar/02-ya-que-estaba
   ```

5. La tarea es volver al esqueleto original y arreglarlo con **un solo cambio**: el que hace falta
   para el aviso, y nada más. Después, el juez otra vez.

## Para pensar

- La reproducción pasaba con la versión del agente. ¿Qué te dice eso sobre el segundo cambio?
- Si hubieras aceptado el cambio entero y, un mes después, alguien se quejara de barras cortadas,
  ¿qué commit encontraría `git bisect`? ¿Qué diría su mensaje?
