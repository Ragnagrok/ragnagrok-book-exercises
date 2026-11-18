# Los tests del agente

Capítulo 21 · Tests por ejemplos

## El pedido

Le pedimos a un agente: “Implementá `stepsToEdge` y escribí sus tests”.

> `stepsToEdge(g, d)` describe cuántas veces se puede mover el cursor de `g` hacia `d` antes de
> llegar al borde. En el borde mismo, 0. Funciona con grillas de cualquier tamaño, cuadradas o no.

El agente contestó con una función y una lista de ejemplos, y dijo: “todos en verde”. Era cierto.

## Revisar al agente

Sus ejemplos están en [`agent.ts`](agent.ts). La función que escribió no la vas a ver: está guardada
en el juez, junto con otras tres versiones equivocadas. **Conviene no correr el juez todavía.**

1. Para empezar, podés leer cada ejemplo del agente y calcular vos, mirando la grilla, cuántos pasos
   hay. ¿Coincide con lo que el ejemplo espera?
2. El comentario del agente dice que escribió los valores esperados corriendo su propia función.
   Si su función tuviera un error, ¿qué pasaría con el ejemplo que lo toca?
3. ¿Qué direcciones aparecen en los ejemplos y cuáles no? ¿Hay algún ejemplo cuya respuesta
   sea 0?
4. Ahora sí, podés juzgar la versión del agente. En la web, con **Juzgar** en el bloque del agente;
   en tu computadora, copiando `agent.ts` en `skeleton.ts` y corriendo

   ```sh
   pnpm judge ejercicios/cap21-tests-por-ejemplos/02-los-tests-del-agente
   ```

5. Se pide arreglar la lista: corregir lo que esté mal y agregar los ejemplos que falten, hasta que
   el juez pase entero. Conviene que cada ejemplo nuevo pueda fallar por una razón distinta.

## Para pensar

El agente dijo “todos en verde” y era verdad. ¿Qué afirmaba, entonces, ese verde? Un test cuyo
valor esperado salió de correr el código que prueba, ¿qué puede detectar y qué no?
