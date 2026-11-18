# Dos sucursales

Capítulo 27 · Núcleo y cáscara

Un ejercicio de **revisar al agente**: la cáscara la escribió un agente, y tiene un error.

## El pedido

El núcleo de las gift cards ya está escrito y probado: `step` decide, para cada estado y cada
evento, a qué estado pasa el código y qué hay que hacer. Le pedimos a un agente la parte de la
cáscara que escribe la decisión en la base de datos:

> `commit(store, d, branch)` lleva a cabo la decisión `d`, que se tomó en la sucursal `branch`:
> escribe el estado nuevo y, si el núcleo dijo que hay que avisar un canje, entrega el regalo.
> Devuelve si entregó un regalo.

La cáscara trabaja en dos pasos a propósito: `decide` lee el código y le pregunta al núcleo,
`commit` escribe. Entre uno y otro, otra sucursal puede haber escrito el mismo código.

## Revisar al agente

La versión del agente está en [`agent.ts`](agent.ts). **Conviene no correr el juez todavía.**

1. Empecemos por el comentario que dejó el agente arriba del `update`. ¿Es verdad lo que dice? ¿Con
   qué información decidió el núcleo?
2. Te proponemos seguir en papel lo que pasa cuando dos sucursales canjean el mismo código vendido
   al mismo tiempo: las dos leen, las dos deciden, las dos escriben. ¿Cuántos regalos se entregan?
3. ¿El núcleo se equivocó en alguna de las dos decisiones?
4. Llegó el momento de juzgar la versión del agente (en la web, con **Juzgar**; en tu computadora,
   copiando `agent.ts` en `skeleton.ts`):

   ```sh
   pnpm judge ejercicios/cap27-nucleo-y-cascara/02-dos-sucursales
   ```

5. La tarea es arreglar `commit`. No hace falta tocar el núcleo ni `decide`: la herramienta está en
   la firma de `update`, que sólo escribe si una condición vale para la fila **como está ahora**.

## Para pensar

- En una base de datos de verdad, tu arreglo es un `UPDATE ... WHERE redeemed_at IS NULL`. ¿Por
  qué no alcanza con que el núcleo esté bien?
- El caso de la venta y el vencimiento al mismo tiempo no entrega ningún regalo. ¿Qué se rompe,
  entonces, si la escritura es la del agente?
