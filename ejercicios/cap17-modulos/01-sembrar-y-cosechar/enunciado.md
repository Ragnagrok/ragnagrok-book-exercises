# Sembrar y cosechar

Capítulo 17 · Módulos, interfaces y ocultamiento

## A mano

[`skeleton.ts`](skeleton.ts) es el módulo de la huerta del capítulo, con dos huecos: `sow` y
`harvest`. Son las dos puertas por donde se cambia lo que hay en una parcela, y las reglas de la
huerta se cuidan ahí:

- Sólo se siembra en tierra vacía, y adentro de la huerta.
- Sólo se cosecha lo que está listo. Cosechar deja la tierra vacía y suma uno al canasto.

Antes de escribir, vale la pena anotar en papel:

1. Qué funciones del módulo ya existen y te sirven (conviene mirar también las que **no** se
   exportan: adentro del módulo podés usarlas).
2. Qué motivo de falla va a ver quien use mal cada función. Tiene que poder entenderlo sin leer
   tu código.
3. Por qué el juez de este ejercicio no mira nunca `garden.plots`. ¿Qué tendría que cambiar en el
   juez si mañana la huerta se guardara de otra manera?

```sh
pnpm judge ejercicios/cap17-modulos/01-sembrar-y-cosechar
```
