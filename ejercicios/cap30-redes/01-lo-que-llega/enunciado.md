# Lo que llega

Capítulo 30 · Redes y la web

## A mano

El servidor del taller recibe entregas por `POST /submissions`. El cuerpo del pedido es un texto
que alguien mandó desde algún lugar: un formulario, un script, un agente. `JSON.parse` lo
convierte en *algo*, y ese algo puede ser cualquier cosa.

La tarea es escribir `parseNewSubmission` en [`skeleton.ts`](skeleton.ts). Recibe un `unknown` y
devuelve la entrega o el motivo por el que no lo es. Sin `as` y sin `any`: el capítulo 20 muestra
cómo se mira un `unknown` hasta saber qué es, y el capítulo 19, cómo se devuelve un valor o un
motivo.

Antes de escribir, conviene anotar en papel cinco cuerpos que tu función tiene que rechazar.
Pensemos en lo que mandaría alguien distraído y en lo que mandaría alguien que quiere romperla.

Después podés correr el juez:

```sh
pnpm judge ejercicios/cap30-redes/01-lo-que-llega
```

## Para pensar

El juez pide que los campos de más queden afuera del resultado. Si tu función devolviera el
objeto que llegó, tal cual, después de revisarlo, ¿qué pasaría con un cuerpo que trae
`"admin": true`? ¿Y si más adelante alguien agrega un campo `admin` a las entregas guardadas?
