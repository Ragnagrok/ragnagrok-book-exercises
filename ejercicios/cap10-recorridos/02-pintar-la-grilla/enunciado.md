# Pintar la grilla

Capítulo 10 · Repetición condicional y recorridos

## A mano

La tarea es completar `paintGrid` en [`skeleton.ts`](skeleton.ts). Es un recorrido de filas, y cada
fila es a su vez un recorrido de celdas: podés usar como subtarea lo que escribiste en
`01-pintar-la-fila`.

```sh
pnpm judge ejercicios/cap10-recorridos/02-pintar-la-grilla
```

## Revisar al agente

Le pedimos lo mismo a un agente. Su respuesta está en [`agent.ts`](agent.ts). Su comentario
describe bien lo que hay que hacer, y su subtarea `paintRow` es correcta. **Conviene no correr el juez
todavía.**

1. Si ejecutás en papel el programa del agente sobre una grilla vacía de 3 por 2, ¿qué grilla queda?
   ¿Dónde termina el cursor?
2. ¿Y sobre una grilla de 4 por 1? ¿Cuántas veces se ejecuta el cuerpo del `while`?
3. Si comparás el `while` del agente con el esquema de recorrido de la sección 10.3, ¿qué parte del
   esquema falta, o está en otro orden?
4. Ahora sí, se corre el juez contra la versión del agente: en la versión web, con **Juzgar** en el bloque del
   agente; en tu computadora, copiando el contenido de `agent.ts` en `skeleton.ts` (conviene guardar antes
   tu versión) y corriendo `pnpm judge` como arriba. ¿Cuántos casos pasa? En los casos de una sola
   fila, ¿qué pinta el agente?
5. Si sólo hubieras mirado dónde termina el cursor, ¿te habrías dado cuenta del error?
