# Dos turneros

Capítulo 18 · Objetos

## Revisar al agente

Le pedimos al agente el turnero del capítulo: `take`, `takeMany`, `call` y `waiting`, con los
contratos de [`skeleton.ts`](skeleton.ts). Su respuesta está en [`agent.ts`](agent.ts). Dice que
lo probó: tres `take`, un `call` que da 1, y quedan 2 esperando. Es verdad.

1. Antes de correr nada, conviene leer los campos de la clase del agente. ¿De quién es cada uno: de
   cada turnero, o de la clase?
2. Imaginemos la panadería y la farmacia, cada una con su turnero. La panadería ya dio cinco
   números. ¿Qué número le da el turnero de la farmacia a la primera persona que llega?
3. ¿Por qué la prueba del agente no lo puede ver? ¿Cuántos turneros construyó?
4. Podés correr el juez del libro contra la versión del agente y ver qué casos fallan y en qué
   orden: ¿algún caso que usa un solo turnero falla igual? ¿Por qué?
5. Se pide arreglarlo con el menor cambio posible.

```sh
pnpm judge:agent ejercicios/cap18-objetos/02-dos-turneros
```
