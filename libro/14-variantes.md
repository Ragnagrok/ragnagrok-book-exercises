---
capitulo: 14
titulo: "Variantes: estados que no pueden existir"
parte: "III · Modelar información"
bajada: "Variantes con datos: un caso por estado, y en cada caso sólo los datos que ese estado tiene. Preguntar de qué caso es un valor antes de leerlo, no olvidarse de ninguno, y hacer que los estados imposibles ni siquiera se puedan escribir. Lo que el compilador cierra así, y lo que deja abierto."
estado: borrador
publicar: true
---

# 14. Variantes: estados que no pueden existir

El capítulo 13 terminó con una parcela que no debería existir: `{ crop: "none", days: 5, watered:
true }`, nada sembrado y cinco días de crecimiento. El tipo `Plot` la permitía, y un agente la
produjo sin que el compilador dijera nada. Este capítulo presenta la herramienta para que ese valor
**no se pueda escribir**: la variante con datos, en la que cada estado posible es un caso con sus
propios campos.

Al terminarlo vas a poder definir variantes con datos, preguntar de qué caso es un valor antes de
leer sus campos, escribir alternativas que el compilador comprueba que no se olvidan de ningún caso,
y diseñar tipos que dejan afuera, por construcción, los estados que no tienen sentido. También vas a
ver qué no cierra un tipo así, porque eso sigue siendo trabajo del juez.

## 14.1. Una parcela vacía con cinco días

Volvamos al tipo del capítulo 13:

```ts
interface Plot {
  readonly crop: Crop | "none";
  readonly days: number;
  readonly watered: boolean;
}
```

Una parcela vacía, según el comentario que acompañaba al tipo, es `{ crop: "none", days: 0,
watered: false }`. Pero eso lo dice el comentario, no el tipo. El tipo dice que `crop`, `days` y
`watered` pueden tomar cualquier valor de sus tipos, en cualquier combinación. Con `crop` en
`"none"` hay infinitos registros válidos (uno por cada número de días, por dos de riego), y sólo
uno de ellos es una parcela vacía de verdad.

Cuando el tipo permite estados que no pueden existir, alguien tiene que evitarlos. Y ese alguien es
**cada línea de código que construye una parcela**. `sow` tiene que acordarse de poner los días en
cero. `harvest` tiene que acordarse de borrarlos. Quien escriba mañana una función nueva, también.
Basta que una sola se olvide, como la cosecha del agente en el capítulo 13, para que el estado
imposible aparezca, y aparece en silencio: el dibujo de la huerta lo muestra como un punto.

**Un tipo que permite un estado imposible reparte la tarea de evitarlo entre todas las líneas que
lo usan.** Hay dos maneras de responder a eso. Una es revisar: escribir chequeos y tests que
busquen parcelas raras. La otra es cambiar el tipo para que esas parcelas no se puedan escribir.
Este capítulo es sobre la segunda.

## 14.2. Variantes con datos

En el capítulo 4 viste las variantes **sin datos**: `Color` es uno de cuatro nombres, y nada más.
Una variante **con datos** es lo mismo, pero cada caso puede traer campos propios. La parcela, de
nuevo:

```ts id=tipo-plot-variante
/** One square of the garden bed: empty soil, a stone path, or something growing. */
export type Plot =
  | { readonly kind: "empty" }
  | { readonly kind: "path" }
  | { readonly kind: "growing"; readonly crop: Crop; readonly days: number; readonly watered: boolean };

export const emptyPlot: Plot = { kind: "empty" };
export const path: Plot = { kind: "path" };
```

Se lee igual que `Color`: una parcela es **una de tres cosas**. Tierra vacía. Un camino de piedras,
donde no se siembra (lo agregamos para que la huerta tenga un caso más sin datos). O algo creciendo,
y sólo en ese caso hay un cultivo, unos días y un riego. Cada caso es un registro, y todos tienen un
campo `kind` con un texto distinto, que dice de qué caso se trata.

> **Leer con atención.** Una **variante con datos** es un tipo cuyos valores son uno de varios
> casos, cada uno con sus propios campos. En este libro, cada caso es un registro con un campo
> `kind` que lo distingue de los demás. TypeScript llama a esto **unión discriminada**, y al campo
> `kind`, **discriminante**.

Veamos qué pasó con la parcela vacía. Ya no es una convención: es **un solo valor**,
`{ kind: "empty" }`. No tiene días, porque el caso `"empty"` no tiene un campo `days`. Si alguien
intenta escribir la parcela del capítulo 13, el compilador la rechaza:

```ts rechazado espera=TS2353
type Crop = "lettuce" | "tomato" | "carrot";

type Plot =
  | { readonly kind: "empty" }
  | { readonly kind: "path" }
  | { readonly kind: "growing"; readonly crop: Crop; readonly days: number; readonly watered: boolean };

const ghost: Plot = { kind: "empty", days: 5 };
```

```text
error TS2353: Object literal may only specify known properties, and 'days' does not exist in type '{ readonly kind: "empty"; }'.
```

<!-- Verificado por check.sh: el bloque ts rechazado de arriba. -->

Y al revés: algo creciendo sin días tampoco existe.

```ts rechazado espera=TS2322
type Crop = "lettuce" | "tomato" | "carrot";

type Plot =
  | { readonly kind: "empty" }
  | { readonly kind: "path" }
  | { readonly kind: "growing"; readonly crop: Crop; readonly days: number; readonly watered: boolean };

const seedling: Plot = { kind: "growing", crop: "tomato" };
```

```text
error TS2322: Type '{ kind: "growing"; crop: "tomato"; }' is not assignable to type 'Plot'.
  Type '{ kind: "growing"; crop: "tomato"; }' is missing the following properties from type '{ readonly kind: "growing"; readonly crop: Crop; readonly days: number; readonly watered: boolean; }': days, watered
```

<!-- Verificado por check.sh: el bloque ts rechazado de arriba. -->

También vale la pena notar lo que desapareció. `Crop | "none"` ya no hace falta: “no hay nada
sembrado” no es un cultivo especial, es otro caso. Sembrar se escribe así:

```ts id=sembrar-variante
/** A plot with `crop` just sown. */
export function sow(crop: Crop): Plot {
  return { kind: "growing", crop: crop, days: 0, watered: false };
}
```

## 14.3. Leer una variante: preguntar primero

Con el tipo nuevo, una parcela puede no tener días. Entonces no se le pueden pedir los días sin
saber antes de qué caso es:

```ts rechazado espera=TS2339
type Crop = "lettuce" | "tomato" | "carrot";

type Plot =
  | { readonly kind: "empty" }
  | { readonly kind: "path" }
  | { readonly kind: "growing"; readonly crop: Crop; readonly days: number; readonly watered: boolean };

function age(plot: Plot): number {
  return plot.days;
}
```

```text
error TS2339: Property 'days' does not exist on type 'Plot'.
  Property 'days' does not exist on type '{ readonly kind: "empty"; }'.
```

<!-- Verificado por check.sh: el bloque ts rechazado de arriba. -->

El mensaje tiene dos renglones, y el segundo es el que explica: `days` no existe en el caso
`"empty"`. El compilador no te está prohibiendo leer los días; te está diciendo que primero tenés
que preguntar.

Preguntar es mirar el campo `kind`. Después de `plot.kind === "growing"`, el compilador sabe de qué
caso es `plot`, y deja leer sus campos:

```ts id=lista-variante
/** Whether something is growing here and has grown enough to be harvested. */
export function isReady(plot: Plot): boolean {
  return plot.kind === "growing" && plot.days >= daysToHarvest(plot.crop);
}
```

Es el mismo razonamiento que en `isReady` del capítulo 13, con una diferencia que lo cambia todo:
allá la pregunta era opcional. Podías leer `plot.days` de una parcela vacía, y te daba un número
sin sentido. Acá **la pregunta es obligatoria**: sin ella, el programa no compila.

> **Leer con atención.** Para leer los campos de un caso de una variante, primero hay que comprobar
> el `kind`, con un `if` o con un `switch`. Después de la comprobación, el compilador sabe de qué
> caso es el valor. A esto se lo llama **estrechar** el tipo.

### Regar un camino

Con varias preguntas, un `switch` sobre `kind` las ordena, como en el capítulo 9. Antes, veamos qué
pasa si intentás regar con la expansión del capítulo 13, sin preguntar:

```ts rechazado espera=TS2322
type Crop = "lettuce" | "tomato" | "carrot";

type Plot =
  | { readonly kind: "empty" }
  | { readonly kind: "path" }
  | { readonly kind: "growing"; readonly crop: Crop; readonly days: number; readonly watered: boolean };

function water(plot: Plot): Plot {
  return { ...plot, watered: true };
}
```

```text
error TS2322: Type '{ watered: true; kind: "empty"; } | { watered: true; kind: "path"; } | { watered: true; kind: "growing"; crop: Crop; days: number; }' is not assignable to type 'Plot'.
  Object literal may only specify known properties, and 'watered' does not exist in type '{ readonly kind: "empty"; }'.
```

<!-- Verificado por check.sh: el bloque ts rechazado de arriba. -->

El mensaje es largo, pero dice algo concreto: si `plot` fuera tierra vacía o un camino, el
resultado sería un camino regado, y ese caso no existe. El compilador te obliga a decidir qué
significa regar algo que no está creciendo. Decidimos que no le pasa nada:

```ts id=regar-variante
/** The same plot, watered. Only what's growing gets watered. */
export function water(plot: Plot): Plot {
  switch (plot.kind) {
    case "empty":
    case "path":
      return plot;
    case "growing":
      return { ...plot, watered: true };
  }
}
```

Dos casos seguidos sin nada entre ellos (`case "empty":` y `case "path":`) comparten los comandos
que siguen. No es el caso que “se cae en el siguiente” del capítulo 9: ahí había comandos en el
primero. Acá los dos casos dicen, juntos, lo mismo.

En el capítulo 13, regar tierra vacía describía un registro raro pero válido, `{ crop: "none",
days: 0, watered: true }`, y nadie se tuvo que preguntar si tenía sentido. **Un buen tipo no sólo
rechaza valores: también obliga a tomar decisiones que de otro modo se toman sin darse cuenta.**

```prediccion
pregunta: "Con la variante `Plot`, ¿cuál de estas funciones compila?"
opciones:
  - "`function f(p: Plot): boolean { return p.kind === \"growing\" && p.watered; }`"
  - "`function f(p: Plot): boolean { return p.watered && p.kind === \"growing\"; }`"
  - "`function f(p: Plot): number { return p.kind === \"empty\" ? 0 : p.days; }`"
  - "Las tres"
correcta: "`function f(p: Plot): boolean { return p.kind === \"growing\" && p.watered; }`"
explicacion: |
  El orden importa. En la segunda se lee `p.watered` antes de preguntar el `kind`. En la tercera
  la pregunta deja afuera sólo la tierra vacía: después del `?` el compilador sabe que `p` no es
  `"empty"`, pero todavía puede ser un camino, y un camino no tiene días.
```

<!-- Verificado por ejemplos/cap14/rechazados/leer-antes-de-preguntar.ts y camino-sin-dias.ts (check.sh). -->

### La mañana siguiente

`nextDay`, la mañana siguiente, también se escribe con un `switch` sobre `kind`, un caso por vez.
No la mostramos: es el ejercicio de revisar al agente de la sección 14.9, y conviene que la
escribas vos antes de leer la del agente.

La huerta del capítulo 13, con un camino de piedras en la fila del medio:

```text salida=huerta-con-camino
  +-----+-----+-----+-----+
2 | L0  | L0  | .   | .   |
1 | #   | #   | #   | T0  |
0 | @ . | .   | C0  | .   |
  +-----+-----+-----+-----+
    0     1     2     3
```

<!-- Generado por ejemplos/cap14/variantes.test.ts. -->

## 14.4. Que no falte ningún caso

Para dibujar la huerta, `plotToText` necesita un texto para cada caso. Con el `default` y `never`
del capítulo 9, el compilador comprueba que no falte ninguno:

```ts id=dibujar-variante
/** A plot as text: "." for empty soil, "#" for a path, and for a plant its letter, days and "~" if watered. */
export function plotToText(plot: Plot): string {
  switch (plot.kind) {
    case "empty":
      return ".";
    case "path":
      return "#";
    case "growing": {
      const wet = plot.watered ? "~" : "";
      return `${cropLetter(plot.crop)}${plot.days}${wet}`;
    }
    default: {
      const impossible: never = plot;
      return impossible;
    }
  }
}
```

En el capítulo 9 ese `default` parecía un truco. Con variantes con datos se ve para qué sirve.
Imaginemos que, meses después, alguien agrega un caso: una planta que se secó, que recuerda qué era.

```ts rechazado espera=TS2322
type Crop = "lettuce" | "tomato" | "carrot";

type Plot =
  | { readonly kind: "empty" }
  | { readonly kind: "path" }
  | { readonly kind: "growing"; readonly crop: Crop; readonly days: number; readonly watered: boolean }
  | { readonly kind: "withered"; readonly crop: Crop };

function plotToText(plot: Plot): string {
  switch (plot.kind) {
    case "empty":
      return ".";
    case "path":
      return "#";
    case "growing":
      return `${plot.crop}${plot.days}`;
    default: {
      const impossible: never = plot;
      return impossible;
    }
  }
}
```

```text
error TS2322: Type '{ readonly kind: "withered"; readonly crop: Crop; }' is not assignable to type 'never'.
```

<!-- Verificado por check.sh: el bloque ts rechazado de arriba. -->

El mensaje nombra el caso nuevo, con sus campos. Y no lo hace sólo en `plotToText`: lo hace en
**cada `switch` del programa** que tenga ese `default`. Agregar un caso a una variante se convierte
en una lista de lugares que hay que revisar, escrita por el compilador. El artículo “Sistemas de
tipos para máquinas que programan” lo llama refactorización guiada por el tipo: la herramienta te
lleva por todos los sitios afectados.

```prediccion
pregunta: "En `ejemplos/cap14/plot.ts` agregás el caso `\"withered\"` a `Plot` y no cambiás nada más. ¿Qué funciones rechaza el compilador?"
opciones:
  - "`water`, `nextDay` y `plotToText`: las que tienen un `switch` sobre `kind`"
  - "Sólo `plotToText`, la única que tiene el `default` con `never`"
  - "Todas las que reciben una `Plot`, incluidas `isReady` y `harvest`"
  - "Ninguna: el caso nuevo todavía no se usa en ningún lado"
correcta: "`water`, `nextDay` y `plotToText`: las que tienen un `switch` sobre `kind`"
explicacion: |
  `plotToText` falla en el `never` (TS2322). `water` y `nextDay` no tienen `default`, pero
  devuelven una `Plot`, y para el caso nuevo llegan al final sin `return` (TS2366, como en el
  capítulo 9). `isReady` y `harvest` sólo preguntan si la parcela es `"growing"`: siguen
  compilando, y que eso esté bien o mal para una planta seca lo tenés que decidir vos.
```

<!-- Verificado por ejemplos/cap14/rechazados/planta-seca.ts (check.sh). -->

Hay otras dos redes, más finas. Una función que devuelve algo y se olvida un caso ya es rechazada
sin el `default`, por TS2366, como viste en el capítulo 9. Y el lint del libro exige que todo
`switch` sobre una variante cubra todos los casos, aun en un procedimiento. Esa regla del lint
tiene un detalle que importa con agentes: **un `default` no la conforma**. Este `switch` sobre los
estados de una factura compila, pero tapa con el `default` dos casos distintos, y el lint lo
rechaza:

```ts
type Status = "draft" | "issued" | "paid" | "voided";

export function label(status: Status): string {
  switch (status) {
    case "draft":
      return "draft";
    case "issued":
      return "to be paid";
    default:
      return "paid";
  }
}
```

```text
error  Switch is not exhaustive. Cases not matched: "paid" | "voided"  @typescript-eslint/switch-exhaustiveness-check
```

<!-- Verificado por ejemplos/cap14/rechazados/default-que-tapa.ts (check.sh). -->

Una factura anulada se mostraría como pagada. Es un error que se escribe con naturalidad (“el resto
son las cerradas”) y que el `default` esconde. El lint no acepta el `default` como respuesta: pide
que cada caso se nombre.

## 14.5. Las variantes que ya conocías

`Color` y `Direction` son variantes sin datos: cada caso es un nombre, y nada más. Se escriben como
una unión de textos, sin `kind`, porque no hay campos que distinguir. Son el caso particular de una
variante en el que ningún caso trae datos.

Y hay una variante con datos que usaste desde el capítulo 5 sin que se llamara así. Esto es lo que
devuelve `run`, tal como está en `rune/src/cursor.ts`:

```ts id=tipo-result
/** What happened when running a program. It always carries a grid: the final one, or the one at the moment it stopped. */
export type Result =
  | { readonly kind: "ok"; readonly grid: Grid<Marks>; readonly trace: readonly Grid<Marks>[] }
  | { readonly kind: "failure"; readonly reason: string; readonly grid: Grid<Marks>; readonly trace: readonly Grid<Marks>[] }
  | { readonly kind: "hung"; readonly steps: number; readonly grid: Grid<Marks>; readonly trace: readonly Grid<Marks>[] };
```

Tres casos, distinguidos por `kind`. Los tres tienen la grilla y la película (`trace`). Sólo la falla
tiene un motivo, y sólo el programa colgado tiene la cantidad de pasos. Es la respuesta a la
pregunta del capítulo 13: un registro que tiene un campo `reason` “sólo a veces” es un caso de una
variante. Por eso, pedirle el motivo a cualquier resultado no compila:

```ts rechazado espera=TS2339
function reasonOf(r: Result): string {
  return r.reason;
}
```

```text
error TS2339: Property 'reason' does not exist on type 'Result'.
  Property 'reason' does not exist on type '{ readonly kind: "ok"; readonly grid: Grid<Readonly<Record<Color, number>>>; readonly trace: readonly Grid<Readonly<Record<Color, number>>>[]; }'.
```

<!-- Verificado por check.sh: el bloque ts rechazado de arriba. -->

Un programa que terminó bien no tiene motivo de falla. Así describen los jueces de Rune un
resultado, en `rune/src/judge.ts`:

```ts id=describir-result
function describe(r: Result): string {
  switch (r.kind) {
    case "ok":
      return "it ended fine";
    case "failure":
      return `it failed: ${r.reason}`;
    case "hung":
      return `it didn't end within ${r.steps} steps (a loop that doesn't advance?)`;
  }
}
```

Cada mensaje de “it failed: …” que leíste en un juez salió de ese `case "failure"`, el único lugar
donde hay un `reason` para leer.

## 14.6. Hacer irrepresentable lo ilegal

Lo que hicimos con la parcela tiene un nombre, que se le atribuye a Yaron Minsky: *make illegal
states unrepresentable*, hacer que los estados ilegales no se puedan representar. Minsky lo escribió
en 2011 como título de una sección de “Effective ML Revisited”, en el blog de Jane Street, y su
ejemplo era una conexión de red. El artículo “Sistemas de tipos para máquinas que programan” retoma
la idea con una conexión parecida, en Haskell. Acá la portamos a TypeScript.

### La conexión con banderas

Así modelaría casi cualquiera, la primera vez, una conexión:

```ts id=conexion-con-banderas
/** The connection as almost anyone would model it at first: a flag and two optional fields. */
export interface ConnectionFlags {
  readonly isConnected: boolean;
  readonly socket?: Socket;
  readonly lastError?: NetError;
}
```

El `?` después del nombre de un campo lo hace **opcional**: el registro puede tenerlo o no. Si no
lo tiene, leerlo describe `undefined`, el valor de “no hay”. `Socket` es un número y `NetError` es
`"timeout"` o `"refused"`.

Contemos. `isConnected` puede ser verdadero o falso; `socket` puede estar o no; `lastError` puede
estar o no. Son 2 × 2 × 2 = 8 formas. ¿Cuántas tienen sentido?

```text salida=formas-de-conexion
isConnected  socket  lastError  legal
false        -       -          yes
false        -       yes        yes
false        yes     -          no
false        yes     yes        no
true         -       -          no
true         -       yes        no
true         yes     -          yes
true         yes     yes        no
```

<!-- Generado por ejemplos/cap14/variantes.test.ts, con isLegal de ejemplos/cap14/connection.ts. -->

Tres de ocho. Las otras cinco son estados que no pueden existir: conectado sin socket, conectado y
fallado a la vez, desconectado con un socket vivo. Y hay algo peor, que la tabla no muestra: el
registro **no puede decir** “conectando, intento número 2”. Para eso no hay campo. Desconectado y
conectando se escriben igual.

```prediccion
pregunta: "Si a `ConnectionFlags` se le agrega un campo opcional más, `readonly attempt?: number`, para poder decir “conectando, intento n”, ¿cuántas formas tiene el registro?"
opciones:
  - "16"
  - "9"
  - "4"
  - "8: los campos opcionales no cuentan"
correcta: "16"
explicacion: |
  Cada campo opcional duplica las formas: puede estar o no, en combinación con todo lo demás.
  2 × 2 × 2 × 2 = 16. Los estados legales pasan de 3 a 4. Cada campo opcional que se agrega
  para representar un estado nuevo agrega, también, varios estados ilegales.
```

### La conexión como variante

```ts id=conexion-variante
/** The same connection as a variant: one case per state, each with only the data it has. */
export type Connection =
  | { readonly kind: "disconnected" }
  | { readonly kind: "connecting"; readonly attempt: number }
  | { readonly kind: "connected"; readonly socket: Socket }
  | { readonly kind: "failed"; readonly error: NetError };
```

Cuatro casos, y cada uno tiene exactamente los datos de ese estado. “Conectando, intento 2” existe.
“Conectado sin socket” no:

```ts rechazado espera=TS2322
type Socket = number;
type NetError = "timeout" | "refused";

type Connection =
  | { readonly kind: "disconnected" }
  | { readonly kind: "connecting"; readonly attempt: number }
  | { readonly kind: "connected"; readonly socket: Socket }
  | { readonly kind: "failed"; readonly error: NetError };

const bad: Connection = { kind: "connected" };
```

```text
error TS2322: Type '{ kind: "connected"; }' is not assignable to type 'Connection'.
  Property 'socket' is missing in type '{ kind: "connected"; }' but required in type '{ readonly kind: "connected"; readonly socket: number; }'.
```

<!-- Verificado por check.sh: el bloque ts rechazado de arriba. -->

Y “conectado y fallado a la vez”, tampoco:

```ts rechazado espera=TS2353
type Socket = number;
type NetError = "timeout" | "refused";

type Connection =
  | { readonly kind: "disconnected" }
  | { readonly kind: "connecting"; readonly attempt: number }
  | { readonly kind: "connected"; readonly socket: Socket }
  | { readonly kind: "failed"; readonly error: NetError };

const bad: Connection = { kind: "connected", socket: 3, error: "timeout" };
```

```text
error TS2353: Object literal may only specify known properties, and 'error' does not exist in type '{ readonly kind: "connected"; readonly socket: number; }'.
```

<!-- Verificado por check.sh: el bloque ts rechazado de arriba. -->

No hay un chequeo que los rechace en el momento de ejecutar, ni un test que los busque. **No existen
en el espacio de lo que se puede escribir.** Eso es lo que quiere decir “irrepresentable”.

Pasar de la variante al registro viejo siempre se puede: cada estado tiene un registro legal (y
conectando vuelve a ser indistinguible de desconectado, porque el registro no tiene cómo decirlo).
El camino inverso, del registro a la variante, sólo existe para los tres registros legales. Escribir
esa función, y sobre todo su juez, es el ejercicio de delegar de este capítulo.

```ts id=a-banderas
/** Every state has a legal record... */
export function toFlags(c: Connection): ConnectionFlags {
  switch (c.kind) {
    case "disconnected":
    case "connecting":
      return { isConnected: false };
    case "connected":
      return { isConnected: true, socket: c.socket };
    case "failed":
      return { isConnected: false, lastError: c.error };
  }
}
```

### La factura: las transiciones son las funciones

El artículo “El espejismo de la velocidad” plantea el mismo problema en un sistema de facturación.
Una factura pasa por cuatro estados: borrador, emitida, pagada y anulada. La versión con banderas
tendría un estado y varios campos opcionales (un número, una fecha de pago, un motivo de anulación),
y con ellos todas las combinaciones absurdas: un borrador con número, una factura pagada sin fecha,
una anulada que además está pagada. Con una variante, cada estado tiene lo suyo:

```ts id=factura
/** An invoice being written: it has no number yet. */
export interface Draft {
  readonly kind: "draft";
  readonly customer: string;
  readonly cents: number;
}

/** An issued invoice: it has a number, and it can be paid or voided. */
export interface Issued {
  readonly kind: "issued";
  readonly customer: string;
  readonly cents: number;
  readonly number: number;
}

/** A paid invoice: it remembers when. */
export interface Paid {
  readonly kind: "paid";
  readonly customer: string;
  readonly cents: number;
  readonly number: number;
  readonly paidOn: string;
}

/** A voided invoice: it remembers why. */
export interface Voided {
  readonly kind: "voided";
  readonly customer: string;
  readonly cents: number;
  readonly number: number;
  readonly reason: string;
}

export type Invoice = Draft | Issued | Paid | Voided;
```

Esta vez cada caso tiene su propio nombre de tipo (`Draft`, `Issued`…), escrito con `interface`, y
`Invoice` es la unión de los cuatro. Es la misma variante; tener los nombres sueltos sirve para lo
que sigue. (El monto va en centavos, un número entero; por qué el dinero no se guarda con decimales
es tema del capítulo 19.)

El artículo dice que, con este diseño, **las transiciones válidas son las únicas funciones que
existen**. Se emite un borrador, se paga una emitida, se anula una emitida:

```ts id=transiciones
/** Issuing gives a draft its number. Only a draft can be issued. */
export function issue(draft: Draft, number: number): Issued {
  return { kind: "issued", customer: draft.customer, cents: draft.cents, number: number };
}

/** Only an issued invoice can be paid. */
export function pay(invoice: Issued, paidOn: string): Paid {
  return { kind: "paid", customer: invoice.customer, cents: invoice.cents, number: invoice.number, paidOn: paidOn };
}

/** Only an issued invoice can be voided. */
export function voidInvoice(invoice: Issued, reason: string): Voided {
  return { kind: "voided", customer: invoice.customer, cents: invoice.cents, number: invoice.number, reason: reason };
}
```

Vale la pena mirar los tipos de los parámetros. `pay` no recibe una `Invoice` cualquiera: recibe una
`Issued`. No hay que escribir, adentro de `pay`, un chequeo de que la factura esté emitida, porque
una factura que no lo está no puede llegar. Pagar un borrador no compila:

```ts rechazado espera=TS2345
interface Draft { readonly kind: "draft"; readonly customer: string; readonly cents: number }
interface Issued { readonly kind: "issued"; readonly customer: string; readonly cents: number; readonly number: number }
interface Paid { readonly kind: "paid"; readonly customer: string; readonly cents: number; readonly number: number; readonly paidOn: string }

function pay(invoice: Issued, paidOn: string): Paid {
  return { kind: "paid", customer: invoice.customer, cents: invoice.cents, number: invoice.number, paidOn: paidOn };
}

const draft: Draft = { kind: "draft", customer: "Ana", cents: 150000 };
const paid = pay(draft, "2026-11-16");
```

```text
error TS2345: Argument of type 'Draft' is not assignable to parameter of type 'Issued'.
  Property 'number' is missing in type 'Draft' but required in type 'Issued'.
```

<!-- Verificado por check.sh: el bloque ts rechazado de arriba. -->

Tampoco hay forma de pagar una factura anulada, ni de anular una pagada: no existe ninguna función
que lo haga. El artículo lo resume con una cuenta: la función de validación de cien líneas que no
hace falta escribir tiene mantenimiento cero. Y cada estado se puede mostrar con un `switch` que lee,
en cada caso, sólo lo que ese caso tiene:

```text salida=lineas-de-facturas
draft for Ana
#17 for Ana: to be paid
#17 for Ana: paid on 2026-11-16
#17 for Ana: voided (duplicated)
```

<!-- Generado por ejemplos/cap14/variantes.test.ts, con statusLine de ejemplos/cap14/invoice.ts. -->

> **Leer con atención.** **Hacer irrepresentable lo ilegal** es diseñar los tipos de modo que los
> estados que no pueden existir no se puedan escribir. Una variante con un caso por estado, y en
> cada caso sólo los datos de ese estado, es la herramienta principal. Las funciones que reciben un
> caso en particular, y no la variante entera, hacen lo mismo con las transiciones.

## 14.7. Lo que el tipo no cierra

Sería fácil salir de este capítulo creyendo que una variante bien hecha resuelve todo. No. Hay
tres cosas que conviene tener claras.

**Los valores posibles pero equivocados.** `{ kind: "growing", crop: "lettuce", days: 2, watered:
false }` es una parcela legal. Si `harvest` la recibe y devuelve tierra vacía, el resultado también
es legal, y está mal: la lechuga no estaba lista. El tipo no puede ver ese error, porque no está en
la forma de los valores sino en la relación entre el que entra y el que sale. El agente del
ejercicio de revisar de este capítulo tiene un error de esta clase, y lo atrapa un juez, no el
compilador. Lo mismo vale para `days: -3`: es un número, y el tipo dice `number`. Que los días
no puedan ser negativos se puede llevar al tipo también, pero con otras herramientas, en el capítulo
19.

**La expansión que cruza casos.** La cosecha descuidada del capítulo 13, escrita sobre la variante,
compila:

```ts id=cosecha-descuidada
/** What chapter 13's agent wrote, ported to the variant: it compiles, and it isn't empty soil. */
export function sloppyHarvest(plot: Plot): Plot {
  if (plot.kind === "growing" && plot.days >= daysToHarvest(plot.crop)) {
    return { ...plot, kind: "empty" };
  }
  return plot;
}
```

El compilador revisa los campos de más en un registro escrito con todos sus campos a la vista, pero
no los que llegan por una expansión. Para una lechuga lista, el resultado es este valor:

```text salida=cosecha-descuidada
{ kind: "empty", crop: "lettuce", days: 3, watered: true }
```

<!-- Generado por ejemplos/cap14/variantes.test.ts. -->

El tipo dice que es tierra vacía, y ningún programa puede leerle los días sin que el compilador lo
rechace: en ese sentido, el daño está contenido. Pero el valor no es `{ kind: "empty" }`, y un juez
que compare contenidos lo va a notar. Conviene escribir `emptyPlot` cuando se quiere tierra vacía,
no una copia de otra cosa con el `kind` cambiado.

**Las salidas de emergencia.** `as` le dice al compilador “confiá en mí”, y `any` le dice “no mires”.
Con cualquiera de los dos se puede escribir un camino regado. Por eso el lint del libro los prohíbe
desde el capítulo 3, y por eso esa prohibición no puede ser opcional: un agente que no logra que algo
compile tiende a usar justamente esas salidas. El capítulo 20 vuelve sobre esto.

> **Para reflexionar.** El libro distingue tres clases de chequeo: la muestra (un test), la lista
> (una regla que enumera lo que imaginaste) y la garantía (un tipo o una propiedad que cubre todo el
> espacio). ¿Qué cubre, exactamente, la garantía de la variante `Plot`? ¿Qué queda afuera de ese
> espacio?

## 14.8. Por qué importa más con agentes

El artículo “Sistemas de tipos para máquinas que programan” describe al compilador como el oráculo
que un agente necesita: **rápido**, porque contesta en lo que tarda en compilar; **total**, porque se
pronuncia sobre todos los valores posibles de la clase de error que el tipo captura, no sobre una
muestra; y **determinista**, porque el mismo error da siempre el mismo mensaje. Un test es rápido y
determinista, pero no total. Una revisión humana puede ser total, pero no es rápida.

Con variantes, eso tiene consecuencias concretas.

- **El tipo es un filtro que el agente no puede saltear.** Una instrucción (“nunca dejes una parcela
  vacía con días”) se puede olvidar o interpretar. Un tipo en el que esa parcela no existe no se
  negocia: el código que la escribe no compila, y el agente recibe el mensaje en segundos, con el
  nombre del campo que sobra.
- **Un caso nuevo trae su lista de tareas.** Si le pedís a un agente que agregue la planta seca,
  el compilador le marca cada `switch` que se la olvida. No depende de que el agente sepa dónde
  buscar.
- **El tipo es la parte de la especificación que se lee más rápido.** Una variante de cuatro casos
  se revisa en un minuto. Las cien líneas de validación que la reemplazan, no.

Y una advertencia que se desprende de lo anterior: **si el tipo es el filtro, cambiar el tipo es
cambiar el filtro**. Un agente al que el compilador le rechaza un estado puede “arreglarlo”
agregando un campo opcional a un caso, o un caso nuevo a la variante. El código compila, y el
estado imposible vuelve a ser posible. Por eso, en una revisión, los cambios a los tipos se miran
primero y con más cuidado que el resto: no son detalles de implementación, son la especificación.

## 14.9. Los tres momentos de este capítulo

> **A mano.** Dibujar la huerta de variantes: `isReady`, `water` y `plotToText`, con un `switch`
> exhaustivo. Conviene probar primero la versión con expansión de `water` y leer el error.

```ejercicio ruta=cap14-variantes/01-dibujar-la-huerta
```

> **Revisar al agente.** La mañana siguiente. El agente escribió `nextDay` con un `switch`
> exhaustivo y `never`, y lo hace notar. El compilador está conforme. Te proponemos leer el pedido y
> contar las condiciones.

```agente ruta=cap14-variantes/02-la-manana-siguiente
```

> **Delegar con filtro.** De banderas a estados: `fromFlags`, del registro viejo de la conexión a
> la variante. Tu juez es la tabla de las ocho formas. El agente dice que lo probó con todos los
> estados, y es verdad.

```ejercicio ruta=cap14-variantes/03-de-banderas-a-estados
```

```agente ruta=cap14-variantes/03-de-banderas-a-estados
```

## Ejercitación

1. **Contar estados.** Para la `Plot` del capítulo 13, ¿cuántos valores distintos hay con `days`
   entre 0 y 9? ¿Y para la variante de este capítulo, con la misma restricción? ¿Cuántos de cada uno
   describen tierra vacía?

2. **Un caso nuevo.** Se pide agregar a la variante `Plot` el caso `{ kind: "withered"; crop: Crop
   }`, la planta seca, y arreglar las tres funciones que marca el compilador. Después, conviene
   mirar las que no marcó: `isReady`, `harvest`, `oneDay`. ¿Alguna tenía que cambiar igual? ¿Se
   cosecha una planta seca? ¿Qué caso de juez deja escrita tu decisión?

3. **Secarse.** La tarea es cambiar `nextDay` para que una planta que pasó dos mañanas sin riego se
   seque. ¿Qué dato nuevo necesita el caso `"growing"`? ¿Qué funciones cambian?

4. **Facturas con banderas.** Te proponemos escribir la versión con banderas de la factura: un
   `status` (una variante sin datos) y campos opcionales para el número, la fecha de pago y el
   motivo, y contar sus formas, como en la sección 14.6, considerando sólo si cada campo opcional
   está o no. ¿Cuántas son legales?

5. **Una transición que falta.** Hay facturas emitidas por error que se quieren volver a borrador.
   La tarea es escribir `reopen(invoice: Issued): Draft`. ¿Qué dato se pierde? ¿Debería poder
   reabrirse una factura pagada? Una vez decidido, se pide escribir el tipo que lo deja claro.

6. **El `default` que tapa.** El ejercicio consiste en escribir `isClosed(invoice: Invoice):
   boolean` (pagada o anulada) de dos maneras: con un `switch` que nombra los cuatro casos, y con un
   `if` que compara con `"draft"` y `"issued"`. Después, agregar un quinto estado, `"overdue"`.
   ¿Cuál de las dos versiones te avisa? ¿Cuál queda silenciosamente mal?

7. **Pedirle un modelo a un agente.** Para empezar, podés pedirle a un agente un tipo de TypeScript
   para un turno médico (pedido, confirmado, atendido, cancelado), sin decirle cómo. Si te da un
   registro con campos opcionales, el paso siguiente es contar sus formas ilegales y pedirle la
   variante. Si te da una variante, la tarea es buscar un estado ilegal que todavía se pueda
   escribir.

## Lo que el agente no decide por vos

Qué estados existen. Un agente puede escribir una variante impecable, pero los casos y sus datos
salen de entender el problema: si un turno cancelado recuerda quién lo canceló, si una conexión que
falló sabe cuántas veces lo intentó. Eso no está en el código; está en el dominio, y lo decidís
vos. También es tuyo mirar cada cambio a un tipo como un cambio a la especificación, porque es la
forma más corta que tiene un agente de hacer compilar un estado imposible. Y es tuyo el juez para
todo lo que el tipo no ve: los valores legales que están mal.

## Referencias

- **Minsky, Y. (2011).** “Effective ML Revisited”. *Jane Street Tech Blog*, 9 de marzo de 2011. La
  sección “Make illegal states unrepresentable”, con el ejemplo de una conexión.
  https://blog.janestreet.com/effective-ml-revisited/
- **Microsoft (2025).** *The TypeScript Handbook*. “Narrowing”, secciones “Discriminated unions” y
  “Exhaustiveness checking”. https://www.typescriptlang.org/docs/handbook/2/narrowing.html
- **Sawady O'Connor, F. (2026).** “El espejismo de la velocidad”.
  https://blog.ragnagrok.com/es/2026-04-09-el-espejismo-de-la-velocidad (la factura de cuatro
  estados con las transiciones como únicas funciones).
- **Sawady O'Connor, F. (2026).** “Sistemas de tipos para máquinas que programan”.
  https://blog.ragnagrok.com/es/2026-06-18-sistemas-de-tipos-para-maquinas-que-programan (y su
  repositorio, https://github.com/Ragnagrok/type-systems-for-machines-that-program, de donde sale la
  conexión de la sección 14.6, portada de Haskell a TypeScript).
