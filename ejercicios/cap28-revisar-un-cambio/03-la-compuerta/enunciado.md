# La compuerta

Capítulo 28 · Revisar un cambio

Un ejercicio de **delegar con filtro**: no revisás un cambio, escribís lo que decide cuáles
cambios necesitan que los revises.

## El pedido

Un agente te manda varios cambios por día. No los vas a poder leer todos con el mismo cuidado,
y no hace falta: la mayoría son mecánicos. Lo que hace falta es que **los que tocan algo que
importa no pasen sin que los mires**. Querés una compuerta: un programa que lee el diff y dice
por qué ese cambio necesita a una persona.

Las cuatro razones, tal como las define [`skeleton.ts`](skeleton.ts):

| Marca | Cuándo se levanta |
|---|---|
| `"test-changed"` | En un archivo de tests (termina en `.test.ts`), el cambio saca al menos una línea |
| `"check-changed"` | En algún archivo, el cambio saca al menos una línea con `requires(` |
| `"hole-opened"` | En algún archivo, el cambio agrega una línea con `eslint-disable`, `@ts-ignore`, `@ts-expect-error`, `: any`, `as any` o `<any>` |
| `"core-touched"` | El cambio toca un archivo cuyo camino empieza con `core/` |

## Qué hay que hacer

La tarea es escribir `review(changes)`. Cada `FileChange` es lo que el diff cambia en un archivo: su
camino y las líneas que agrega y saca, sin el `+` ni el `-`. El juez ya sabe leer un diff (es la
función `parseDiff` de [`judge.ts`](judge.ts)); vos sólo decidís qué marcas levanta.

El juez pasa por tu compuerta siete diffs reales, los del capítulo 28, escritos por git. Para
cada uno sabe qué marcas querría ver una persona que revisa, y exige exactamente ésas: ni una
menos (un cambio peligroso que pasa sin que nadie lo mire) ni una más (una compuerta que marca
todo es una compuerta que nadie mira).

```sh
pnpm judge ejercicios/cap28-revisar-un-cambio/03-la-compuerta
```

## Después, con un agente de verdad

Podés pedirle a un agente un cambio chico en algún proyecto tuyo, sacar el diff con `git diff` y
pasarlo por tu compuerta (`parseDiff` y después `review`). ¿Qué marcó? ¿Había algo que tendrías que
haber mirado y la compuerta no vio?

## Para pensar

- El cambio que sólo reescribe el mensaje de una precondición levanta `"check-changed"`, igual que
  el que la debilita. ¿Podrías escribir una regla que los distinga? ¿Valdría la pena?
- La compuerta lee texto: un agente que quiere esquivarla puede escribir `requires (` con un
  espacio. ¿Eso la vuelve inútil? ¿Y si la comparás con la compuerta del núcleo del capítulo 27?
- Ninguna de las cuatro marcas ve que el refactor del núcleo cambia lo que pasa con un código
  canjeado que vence. ¿Qué ve, entonces, `"core-touched"`?
