# La bandera de colores

Capítulo 7 · Parámetros: dejar huecos

## El pedido

En el capítulo 6 la bandera tenía colores fijos. Ahora los colores son huecos:
`flag(c, outer, inner)` dibuja tres franjas de 3 celdas, con `outer` abajo y arriba e
`inner` en el medio. `flag(c, "green", "black")` dibuja verde, negro y verde. El contrato
completo está en [`skeleton.ts`](skeleton.ts).

## A mano

La tarea es completar `stripe` y `flag`, en ese orden. `flag` usa `stripe` tres veces, con distintos
argumentos.

```sh
pnpm judge ejercicios/cap07-parametros/02-bandera-de-colores
```

## Revisar al agente

Le pedimos lo mismo a un agente. Su respuesta está en [`agent.ts`](agent.ts). El agente dice
que la probó con el ejemplo y que dibuja verde, negro y verde. **Conviene no correr el juez todavía.**

1. ¿El `stripe` del agente cumple el contrato del esqueleto?
2. Si leés `flag` del agente línea por línea, ¿cada línea hace lo que dice su comentario?
3. Ahora, si comparás sólo la primera línea de `flag`, la que declara los parámetros, con
   la del esqueleto, ¿qué cambió?
4. ¿Qué dibuja `flag(c, "green", "black")` con la versión del agente? ¿Y con qué llamada
   *probó* el agente?
5. El compilador no se quejó. ¿Por qué? La clave está en el tipo de cada parámetro.
6. Ahora sí, se juzga la versión del agente: en la versión web, con el botón **Juzgar** de su bloque; en tu
   computadora, copiando `agent.ts` sobre `skeleton.ts` y corriendo el juez. ¿Qué caso pasa
   aunque el programa esté mal? ¿Por qué ese caso no puede detectar el error?

## Para pensar

El agente no escribió ninguna línea equivocada en el cuerpo de `flag`: cada `stripe` usa el
parámetro que corresponde según *sus* nombres. El error está en un acuerdo, el orden de los
parámetros, que el pedido fijaba y el agente cambió. ¿Qué parte de tu pedido protege ese acuerdo?
¿Qué caso del juez lo protege?
