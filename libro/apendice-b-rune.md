---
capitulo: 102
titulo: "Apéndice B. Referencia de Rune"
parte: "Apéndices"
bajada: "Todo lo que exporta Rune, agrupado por tema: la firma tal como está en el código, qué describe, qué exige y en qué capítulo aparece. Y el formato de texto de la grilla, con sus reglas."
estado: borrador
publicar: true
---

# Apéndice B. Referencia de Rune

Este apéndice es para consultar, no para leer de corrido. Lista todo lo que exporta Rune, la
biblioteca de TypeScript del libro, agrupado por tema. De cada pieza da cuatro cosas: la
**firma**, copiada del código; qué describe o qué hace, en una línea; su **precondición**, si
tiene; y el capítulo donde aparece por primera vez, para volver a la explicación larga.

Todo se importa de `"rune"`, salvo los generadores de la sección B.8, que viven aparte, en
`"rune/arbitraries"`, para que el núcleo no dependa de fast-check:

```ts
import { emptyGrid, run, toText, type Cursor } from "rune";
import * as arb from "rune/arbitraries";
```

## B.1. Cómo leer esta referencia

Las firmas están copiadas del código de `rune/src/` sin la palabra `export`, sin los comentarios
y, en las funciones, sin el cuerpo. Una línea `// …` dentro de una firma quiere decir “acá hay más
código, que no hace falta para usarla”. No son un resumen escrito a mano: un test,
`ejemplos/apendice-b/referencia.test.ts`, comprueba que cada firma de este apéndice esté escrita
así, letra por letra, en `rune/src/`; que `"rune"` (o `"rune/arbitraries"`) la exporte; y que no
haya ninguna exportación que este apéndice no liste. Si Rune cambia y el apéndice no, `check.sh`
falla.

**Una referencia que nadie chequea es una referencia que, tarde o temprano, miente.** Es la misma
idea del capítulo 23 aplicada al propio libro.

Dos convenciones valen para todo Rune:

- **Todo es un valor.** Ninguna función modifica lo que recibe. Las que “cambian” algo (una grilla,
  una celda) describen uno nuevo. La única excepción es el `Cursor`, que existe sólo mientras
  `run` ejecuta tu programa, y trabaja sobre una copia.
- **Una precondición que no se cumple es una falla.** Las funciones de Rune que tienen
  precondición tiran una `Failure` con el motivo escrito en inglés. Dentro de `run`, eso termina el
  programa con un resultado `"failure"`; fuera de `run` (en un test, por ejemplo), es una excepción
  que el test informa.

En las tablas, “Cap.” es el capítulo donde la pieza aparece y se explica. Un guion quiere decir que
ningún capítulo la usa todavía.

## B.2. Las piezas chicas: colores, direcciones, posiciones

```ts firmas
type Color = "red" | "blue" | "green" | "black";

const colors: readonly Color[] = ["blue", "black", "red", "green"];

type Direction = "north" | "east" | "south" | "west";

const directions: readonly Direction[] = ["north", "east", "south", "west"];

interface Position {
  readonly x: number;
  readonly y: number;
}

function opposite(d: Direction): Direction;

function neighbor(p: Position, d: Direction): Position;

function samePosition(a: Position, b: Position): boolean;

function sameValue(a: unknown, b: unknown): boolean;
```

| Nombre | Qué es o qué describe | Precondición | Cap. |
|---|---|---|---|
| `Color` | Los cuatro colores de las marcas: una variante sin datos | — | 4 |
| `colors` | Los cuatro colores, en el orden en que una celda los escribe (azul, negro, rojo, verde) | — | 15 (de pasada en el 7) |
| `Direction` | Las cuatro direcciones: una variante sin datos | — | 4 |
| `directions` | Las cuatro direcciones, en el sentido de las agujas del reloj desde el norte | — | 15 |
| `Position` | Un lugar de la grilla: `x` es la columna (0 a la izquierda), `y` la fila (0 abajo) | — | 4 |
| `opposite(d)` | La dirección contraria a `d` | — | 4 |
| `neighbor(p, d)` | La posición vecina de `p` hacia `d`. No mira bordes: puede describir una posición que no está en ninguna grilla | — | 4 |
| `samePosition(a, b)` | Si dos posiciones son la misma (misma `x`, misma `y`) | — | 13 |
| `sameValue(a, b)` | La igualdad de Rune: compara números, textos y booleanos, y registros, listas, diccionarios y conjuntos por contenido | — | 18 |

## B.3. La grilla

```ts firmas
interface Grid<T> {
  readonly width: number;
  readonly height: number;
  readonly rows: readonly (readonly T[])[];
  readonly cursor: Position;
}

function gridOf<T>(width: number, height: number, value: T): Grid<T>;

function inside<T>(g: Grid<T>, p: Position): boolean;

function at<T>(g: Grid<T>, p: Position): T;

function update<T>(g: Grid<T>, p: Position, f: (previous: T) => T): Grid<T>;

function withCursor<T>(g: Grid<T>, p: Position): Grid<T>;

function neighborIn<T>(g: Grid<T>, p: Position, d: Direction): Position | undefined;

function positions<T>(g: Grid<T>): Position[];

function map<T, U>(g: Grid<T>, f: (cell: T, p: Position) => U): Grid<U>;

function sameGrid<T>(a: Grid<T>, b: Grid<T>, equal: (x: T, y: T) => boolean = sameValue): boolean;
```

| Nombre | Qué es o qué describe | Precondición | Cap. |
|---|---|---|---|
| `Grid<T>` | Una grilla de `width` columnas por `height` filas, con un `T` en cada celda y un cursor. `rows[y][x]` es la celda de la columna `x`, fila `y` | El cursor está adentro (lo cuidan `gridOf` y `withCursor`; no quien arma una grilla a mano, ver capítulo 19) | 3 (como `Grid<T>`, 13) |
| `gridOf(width, height, value)` | Una grilla con `value` en todas las celdas y el cursor en (0, 0) | `width` y `height` son enteros mayores que 0 | 13 |
| `inside(g, p)` | Si la posición `p` cae adentro de `g` | — | 4 |
| `at(g, p)` | Lo que tiene la celda de `g` en `p` | `inside(g, p)` | 13 |
| `update(g, p, f)` | La misma grilla, con la celda en `p` reemplazada por `f` de lo que tenía. El cursor no se mueve | `inside(g, p)` | 13 |
| `withCursor(g, p)` | La misma grilla, con el cursor en `p` | `inside(g, p)` | 15 |
| `neighborIn(g, p, d)` | La vecina de `p` hacia `d` si está en la grilla; si no, `undefined` | — | 31 |
| `positions(g)` | Todas las posiciones de `g`, fila por fila, de abajo hacia arriba y de izquierda a derecha | — | 13 |
| `map(g, f)` | Una grilla del mismo tamaño y con el cursor en el mismo lugar, con `f` aplicada a cada celda | — | 13 |
| `sameGrid(a, b, equal)` | Si dos grillas son iguales: mismo tamaño, cursor en el mismo lugar y celdas iguales según `equal` (por defecto, `sameValue`) | — | 13 |

## B.4. Las marcas y el cursor

```ts firmas
type Marks = Readonly<Record<Color, number>>;

const noMarks: Marks = { blue: 0, black: 0, red: 0, green: 0 };

function emptyGrid(width: number, height: number): Grid<Marks>;

function sameMarks(a: Marks, b: Marks): boolean;

interface Cursor {
  move(d: Direction): void;
  goToEdge(d: Direction): void;
  put(c: Color): void;
  take(c: Color): void;
  canMove(d: Direction): boolean;
  hasMarks(c: Color): boolean;
  count(c: Color): number;
}
```

| Nombre | Qué es o qué describe | Precondición | Cap. |
|---|---|---|---|
| `Marks` | Cuántas marcas de cada color tiene una celda: un registro con un número por color | — | 13 |
| `noMarks` | Una celda sin marcas | — | 16 |
| `emptyGrid(width, height)` | Una grilla sin marcas, con el cursor en (0, 0). Es `gridOf(width, height, noMarks)` | `width` y `height` son enteros mayores que 0 | 3 |
| `sameMarks(a, b)` | Si dos celdas tienen las mismas marcas | — | — |
| `Cursor` | Lo que tu programa puede hacer y preguntar sobre la grilla. Sólo existe mientras corre `run` | — | 3 |
| `c.move(d)` | Mueve el cursor una celda hacia `d` | `c.canMove(d)` | 3 y 5 |
| `c.goToEdge(d)` | Mueve el cursor hasta el borde, hacia `d`. Nunca falla | — | 3 y 5 |
| `c.put(color)` | Pone una marca de ese color en la celda actual | — | 3 y 5 |
| `c.take(color)` | Saca una marca de ese color de la celda actual | `c.hasMarks(color)` | 3 y 5 |
| `c.canMove(d)` | Si el cursor puede moverse hacia `d` sin salir de la grilla | — | 5 |
| `c.hasMarks(color)` | Si la celda actual tiene al menos una marca de ese color | — | 5 |
| `c.count(color)` | Cuántas marcas de ese color tiene la celda actual | — | 5 |

Cada operación del cursor, sea un comando o una pregunta, cuenta como un **paso** para el límite de
`run` (sección siguiente).

## B.5. Ejecutar un programa: `run`, resultados y fallas

```ts firmas
function run(program: (c: Cursor) => void, initial: Grid<Marks>, options: Options = {}): Result;

interface Options {
  readonly maxSteps?: number;
  readonly trace?: boolean;
}

type Result =
  | { readonly kind: "ok"; readonly grid: Grid<Marks>; readonly trace: readonly Grid<Marks>[] }
  | { readonly kind: "failure"; readonly reason: string; readonly grid: Grid<Marks>; readonly trace: readonly Grid<Marks>[] }
  | { readonly kind: "hung"; readonly steps: number; readonly grid: Grid<Marks>; readonly trace: readonly Grid<Marks>[] };

class Failure extends Error {
  readonly reason: string;
  // …
}

function requires(condition: boolean, reason: string): void;
```

| Nombre | Qué es o qué describe | Precondición | Cap. |
|---|---|---|---|
| `run(program, initial, options)` | Ejecuta `program` sobre una copia de `initial` y describe qué pasó. No modifica `initial` | — | 3 (el resultado, 5) |
| `Options` | `maxSteps`: cuántos pasos se permiten antes de considerar que el programa se colgó (por defecto, 10 000). `trace`: si se guarda la grilla después de cada comando (por defecto, no) | `maxSteps`, si se da, es un número de pasos | 5 (`trace`) y 10 (el límite) |
| `Result` | Lo que pasó: una variante con datos, según `kind`. `"ok"` trae la grilla final; `"failure"`, el motivo y la grilla en el momento de fallar; `"hung"`, el límite de pasos y la grilla en ese momento. Las tres traen `trace`, que está vacía si no se pidió | — | 5 (el tipo, 14) |
| `Failure` | Una falla: el programa pidió algo que no se podía hacer. `reason` es el motivo, escrito para que lo lea una persona o un agente | — | 18 (la clase) |
| `requires(condition, reason)` | Declara una precondición: si `condition` es falsa, el programa falla con `reason` | — | 5 |

`run` no puede detectar un ciclo que no le habla al cursor, como `while (true) {}`: ese programa no
cuenta pasos y no termina nunca. Ningún programa puede decidir, en general, si otro termina; el
capítulo 10 lo cuenta.

## B.6. La grilla como texto

```ts firmas
function marksToText(m: Marks): string;

function gridToText<T>(g: Grid<T>, cell: (content: T, p: Position) => string): string;

function toText(g: Grid<Marks>): string;

function fromText(text: string): Grid<Marks>;
```

| Nombre | Qué es o qué describe | Precondición | Cap. |
|---|---|---|---|
| `marksToText(m)` | Las marcas de una celda como texto: `"B3G1"`, o `""` si no hay ninguna | — | 13 |
| `gridToText(g, cell)` | Cualquier grilla como texto, con `cell` diciendo qué escribir en cada celda y `@` donde está el cursor | Conviene que `cell` dé textos cortos | 13 |
| `toText(g)` | La grilla de marcas como texto. Es `gridToText(g, marksToText)` | — | 3 |
| `fromText(text)` | Lee una grilla escrita como la escribe `toText`, o escrita a mano con sólo las barras | Ver “Leer” más abajo | 5 |

### El formato

Ésta es una grilla de 4 por 3 con el cursor en (1, 1), escrita por `toText`:

```text salida=formato
  +------+------+------+------+
2 | B1R2 |      | B3G1 |      |
1 |      | @ K1 |      |      |
0 |      |      |      | G4   |
  +------+------+------+------+
    0      1      2      3
```
<!-- Generado por ejemplos/apendice-b/referencia.test.ts (comparación con toText). -->

Las reglas, todas visibles en el ejemplo:

- **Sólo caracteres ASCII.** El texto se puede pegar en cualquier lado, y un agente lo lee igual que
  vos. En la web se colorea, pero las letras son las mismas.
- **Filas.** Una línea por fila, con la del **norte arriba**: la primera línea de celdas es la fila
  `y = height - 1`, y la última es la fila 0. Cada línea empieza con el número de fila, alineado a la
  derecha en un margen tan ancho como el número más grande.
- **Columnas.** Debajo del borde inferior va el número de cada columna, empezando en 0 a la
  izquierda, alineado con el comienzo de su celda.
- **Bordes.** Una línea de `+` y `-` arriba y otra abajo; las celdas se separan con `|`.
- **Celdas.** Cada celda lista sus marcas con una letra y una cantidad: **B** azul (*blue*), **K**
  negro (*black*, como en CMYK, porque la B ya está tomada), **R** rojo, **G** verde (*green*),
  **siempre en ese orden**, y sólo los colores que tienen al menos una marca. Una celda sin marcas
  queda en blanco. Por eso la celda (0, 2) dice `B1R2` y no `R2B1`.
- **El cursor.** `@` marca la celda donde está: sola si la celda no tiene marcas, o seguida de un
  espacio y las marcas (`@ K1`). Hay exactamente uno.
- **Ancho.** Todas las celdas tienen el ancho del texto más largo de la grilla, con un espacio a cada
  lado.
- **Coordenadas.** `x` es la columna y `y` es la fila; (0, 0) es la esquina de abajo a la
  izquierda (el sudoeste). El norte suma 1 a `y`; el este suma 1 a `x`.

### Leer

`fromText` acepta lo que escribe `toText` y también grillas escritas a mano, porque es la manera
más cómoda de escribir una grilla en un test. Mira sólo las líneas que tienen `|`, y de cada una,
lo que está entre la primera y la última barra. Los números de fila y columna y los bordes son
opcionales, los espacios alrededor de cada celda no importan, y las marcas pueden estar en
cualquier orden. Esta grilla describe exactamente la misma que la de arriba:

```text salida=a-mano
| R2B1 |      | G1B3 |    |
|      | @K1  |      |    |
|      |      |      | G4 |
```
<!-- ejemplos/apendice-b/referencia.test.ts verifica que fromText lee esta grilla igual que la de arriba. -->

La precondición de `fromText`: que haya al menos una fila entre barras; que todas las filas tengan
la misma cantidad de celdas; que cada celda tenga marcas bien escritas (una letra de `B`, `K`, `R`,
`G` seguida de una cantidad positiva, sin ceros adelante, sin espacios entre una marca y la
siguiente y sin repetir colores); y que haya exactamente un `@`. Si no se cumple, falla diciendo
qué celda no pudo leer.

La ida y vuelta es una ley de Rune que el capítulo 22 comprueba con una propiedad: para toda grilla
de marcas `g`, `fromText(toText(g))` es `g`.

## B.7. El juez

```ts firmas
function expectGrid(r: Result, expected: Grid<Marks>): void;

function expectFailure(r: Result, reason?: string): void;

function expectEqual(what: string, actual: unknown, expected: unknown): void;

function sideBySide(left: string, right: string, titles: readonly [string, string] = ["expected", "actual"]): string;

interface Case<Implementation> {
  readonly name: string;
  readonly check: (implementation: Implementation) => void;
}

interface Judge<Implementation> {
  readonly name: string;
  readonly cases: readonly Case<Implementation>[];
}

type CaseResult =
  | { readonly name: string; readonly kind: "pass" }
  | { readonly name: string; readonly kind: "fail"; readonly message: string };

interface Report {
  readonly judge: string;
  readonly cases: readonly CaseResult[];
  readonly passed: number;
  readonly failed: number;
  readonly approved: boolean;
}

function judge<Implementation>(j: Judge<Implementation>, implementation: Implementation): Report;

function reportToText(report: Report): string;
```

| Nombre | Qué es o qué describe | Precondición | Cap. |
|---|---|---|---|
| `expectGrid(r, expected)` | Exige que el programa haya terminado bien y con exactamente la grilla `expected`. Si no, tira un error que muestra las dos grillas lado a lado | — | 5 |
| `expectFailure(r, reason)` | Exige que el programa haya fallado y, si se da `reason`, que el motivo lo contenga | — | 5 |
| `expectEqual(what, actual, expected)` | Exige que `actual` sea igual a `expected` según `sameValue`. `what` dice qué se miraba, para el mensaje | — | 13 |
| `sideBySide(left, right, titles)` | Dos textos de varias líneas uno al lado del otro, con un título arriba de cada uno | — | — (lo usan los mensajes del juez desde el 5) |
| `Case<Implementation>` | Un caso del juez: un nombre que dice qué se espera y una comprobación que tira un error si no se cumple | — | 21 |
| `Judge<Implementation>` | Un juez: un nombre y la lista de casos que deciden si un ejercicio está bien | — | 21 (nombrado en el 18) |
| `CaseResult` | Qué pasó con un caso: `"pass"`, o `"fail"` con el mensaje | — | 21 |
| `Report` | Lo que dijo el juez: los casos, cuántos pasaron, cuántos no, y si se aprueba (todos pasaron) | — | 21 |
| `judge(j, implementation)` | Corre todos los casos de `j` contra la implementación. Un caso que falla no frena a los demás | — | 21 |
| `reportToText(report)` | El informe como texto: una línea por caso y, debajo de cada falla, su mensaje | — | 21 |

Los jueces no dependen de ninguna herramienta de tests: un caso que no se cumple tira un `Error`, y
cualquier herramienta lo cuenta como un test que falló. Por eso el mismo `judge.ts` corre con
vitest en tu computadora (a través del adaptador de tres líneas `judge.test.ts`, capítulo 21) y en
el navegador, con `judge`.

## B.8. Generadores para propiedades (`rune/arbitraries`)

```ts firmas
interface Size {
  readonly max?: number;
}

const color: fc.Arbitrary<Color> = fc.constantFrom(...colors);

const direction: fc.Arbitrary<Direction> = fc.constantFrom(...directions);

const marks: fc.Arbitrary<Marks>;

function grid<T>(cell: fc.Arbitrary<T>, size: Size = {}): fc.Arbitrary<Grid<T>>;

function positionIn<T>(g: Grid<T>): fc.Arbitrary<Position>;

function gridOfMarks(size: Size = {}): fc.Arbitrary<Grid<Marks>>;
```

| Nombre | Qué es o qué describe | Precondición | Cap. |
|---|---|---|---|
| `Size` | El tamaño máximo de las grillas generadas: `max` es el ancho y el alto más grandes (por defecto, 6) | `max` es un entero mayor que 0 | 22 |
| `color` | Genera cualquiera de los cuatro colores | — | 22 |
| `direction` | Genera cualquiera de las cuatro direcciones | — | 22 |
| `marks` | Genera las marcas de una celda: de 0 a 3 de cada color, así que casi siempre pocas y a menudo ninguna | — | 22 |
| `grid(cell, size)` | Genera grillas de cualquier tamaño entre 1 y `max`, con `cell` generando cada celda y el cursor en cualquier lugar | — | 22 |
| `positionIn(g)` | Genera posiciones que caen adentro de `g` | — | 22 |
| `gridOfMarks(size)` | Genera cualquier grilla de marcas: tamaño, marcas y lugar del cursor. Es `grid(marks, size)` | — | 22 |

Lo que **no** generan también es parte de la referencia, porque el capítulo 22 insiste en que una
propiedad es tan buena como su generador: `gridOfMarks()` nunca genera una celda con más de tres
marcas de un color, ni una grilla de más de 6 por 6. Una propiedad que falla sólo con cuatro marcas
rojas no la va a encontrar.

## B.9. Mundos con reglas

```ts firmas
interface World<State, Action> {
  readonly initial: State;
  step(state: State, action: Action): State;
  draw(state: State): Grid<string>;
}

function simulate<State, Action>(world: World<State, Action>, actions: readonly Action[]): State[];
```

| Nombre | Qué es o qué describe | Precondición | Cap. |
|---|---|---|---|
| `World<State, Action>` | Un mundo con reglas: un estado inicial, una regla `step` que dice qué estado sigue a cada acción, y `draw`, que dice cómo se ve un estado (el texto de cada celda) | `step` y `draw` son funciones puras | 27 y 31 |
| `simulate(world, actions)` | Todos los estados por los que pasa el mundo con esas acciones, empezando por el inicial | — | 27 y 31 |

Un estado se dibuja con `gridToText(world.draw(state), (t) => t)`. Lo que falta, a noviembre de
2026, es la cáscara: una función que lea teclas y muestre la pantalla, en la terminal o en el
navegador. No está en Rune a propósito, porque es el tipo de código que el capítulo 27 propone
dejarle a un agente, escrito contra esta interfaz.

## Referencias

- `rune/src/` en el repositorio del libro: el código de cada pieza, con sus comentarios. Es la
  fuente de verdad; este apéndice la resume y un test comprueba que no se aparte.
- `docs/micromundo.md`: por qué Rune es como es (las cuatro etapas, las alternativas que se
  descartaron).
- fast-check, la biblioteca de los generadores: https://fast-check.dev (consultado el 16 de
  noviembre de 2026).
