# Repartir sin perder un centavo

Capítulo 19 · Representación e invariantes

## El pedido

Le pedimos a un agente que pasara a TypeScript la operación `allocate` de un tipo `Money` escrito
en PHP (sección 19.6). El comentario de la función dice su ley: **las partes suman exactamente
el monto original**. El monto puede ser negativo: un reintegro también se reparte.

## Revisar al agente

La respuesta está en [`agent.ts`](agent.ts). El agente explica cómo tradujo la división entera
de PHP y dice que la probó con una comisión. **Conviene no correr el juez todavía.**

1. Para empezar, podés calcular en papel `allocate(10001, [35, 965])` con el código del agente. ¿Da
   lo que dice el comentario?
2. Ahora, `allocate(-1, [1, 1])`: un centavo de reintegro en dos partes iguales. ¿Cuánto vale
   cada parte, cuánto vale `left` y cuántas veces corre el `for`?
3. ¿Para qué montos `left` puede ser negativo? ¿Qué hace el `for` en ese caso?
4. El comentario dice que `Math.trunc` hace “exactamente” lo mismo que `intdiv`. ¿Es verdad?
   ¿Y es eso lo que hacía falta?
5. Ahora sí, podés correr el juez contra la versión del agente (en la web, con **Juzgar**; en tu
   computadora, copiando `agent.ts` en `skeleton.ts`). ¿Qué casos pasa? ¿Por qué el caso de “montos
   de cero o más” no lo atrapa nunca?
6. Por último, se pide escribir tu versión en [`skeleton.ts`](skeleton.ts) y correr el juez:

   ```sh
   pnpm judge ejercicios/cap19-invariantes/02-repartir-sin-perder
   ```

## Para pensar

Hay por lo menos dos arreglos: cambiar cómo se redondea, o repartir los centavos sueltos con su
signo. ¿Dan las mismas partes para `allocate(-1, [1, 1])`? Si dan partes distintas y las dos
cumplen la ley, ¿quién decide cuál es la correcta?
