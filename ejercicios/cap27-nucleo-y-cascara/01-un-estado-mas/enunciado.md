# Un estado más

Capítulo 27 · Núcleo y cáscara

Un ejercicio **a mano**: escribís un núcleo, sin agente.

## El pedido

El negocio de las gift cards pide algo nuevo: que un código se pueda **anular**. Un comercio vende
un código por error, o el cliente se arrepiente antes de usarlo, y el código no tiene que poder
canjearse nunca más. Hay un estado nuevo (`"cancelled"`) y un evento nuevo (`"cancellation"`).

Las reglas, completas:

- Un código disponible que se vende pasa a vendido, y se avisa (`notify "sold"`).
- Un código vendido que se canjea pasa a canjeado, y se avisa (`notify "redeemed"`).
- Un código disponible o vendido que vence pasa a vencido. No se avisa nada.
- Un código disponible o vendido que se anula pasa a anulado, y se avisa (`notify "cancelled"`).
- Cualquier otra combinación se rechaza: el código queda como estaba y el único comando es el
  rechazo del evento (`reject`).

## Qué hay que hacer

La tarea es escribir `step(code, event)` en [`skeleton.ts`](skeleton.ts). Los tipos ya tienen el
estado y el evento nuevos. El `step` del capítulo es un buen punto de partida, pero conviene no
copiarlo a ciegas y mirar qué cambia en cada estado.

La idea es escribirlo con un `switch` sobre el estado, **sin `default`**. Antes de completar el caso
nuevo, vale la pena compilar con los cuatro casos viejos: ¿qué dice el compilador? Es el aviso del
capítulo 9, y es lo que hace que un sexto estado, el día que llegue, no pase en silencio.

El juez mira las veinte combinaciones, una por una, y dos leyes sobre secuencias de eventos
generadas al azar: un código se canjea a lo sumo una vez, y un código anulado no cambia nunca
más.

```sh
pnpm judge ejercicios/cap27-nucleo-y-cascara/01-un-estado-mas
```

## Para pensar

- Si en lugar del `switch` hubieras escrito una última línea que rechaza todo lo que no es una
  regla, ¿qué pasaría el día que alguien agrega un sexto estado y se olvida de él? ¿Quién se
  daría cuenta, y cuándo?
- El núcleo decide que hay que avisar la anulación, pero no avisa. ¿Quién manda el mail? ¿Dónde
  vive el código que lo hace?
