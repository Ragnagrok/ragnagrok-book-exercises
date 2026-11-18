# Dibujar la huerta

Capítulo 14 · Variantes: estados que no pueden existir

## A mano

La huerta del capítulo 14 tiene tres clases de parcela: tierra vacía, camino y algo creciendo. Sólo
la tercera tiene datos. El tipo `Plot` y las funciones de los cultivos están en
[`skeleton.ts`](skeleton.ts). Se pide completar, en este orden:

1. `isReady(plot)`. Una línea alcanza. Vale la pena ver qué pasa si escribís `plot.days` antes de
   preguntar por `plot.kind`.
2. `water(plot)`. Conviene probar primero con `return { ...plot, watered: true };` y leer el error
   del compilador: te está diciendo que no se riega un camino. Después, la versión final va con un
   `switch`.
3. `plotToText(plot)`, con un `switch` sobre `plot.kind` y un `default` con `never`. Cuando
   compile, podés borrar un caso y mirar qué dice el compilador.

```sh
pnpm judge ejercicios/cap14-variantes/01-dibujar-la-huerta
```

## Para pensar

En el capítulo 13, regar tierra vacía describía `{ crop: "none", days: 0, watered: true }`: un
registro raro pero válido. ¿Qué describe ahora `water({ kind: "empty" })`? ¿Quién tomó esa
decisión: vos, el juez o el tipo?
