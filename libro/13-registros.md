---
capitulo: 13
titulo: "De la grilla a los datos: registros"
parte: "III · Modelar información"
bajada: "Datos con nombre: registros, su tipo y sus campos de sólo lectura. Una huerta modelada por vos sobre una grilla cuyas celdas tienen el contenido que decidas, y el descubrimiento de que la grilla de marcas era un caso particular. Y una trampa: para el compilador, dos registros con los mismos campos son la misma cosa."
estado: borrador
publicar: true
---

# 13. De la grilla a los datos: registros

La Parte II terminó con una incomodidad. Los datos del gráfico de barras eran “días de lluvia por
semana”, pero en el programa sólo había marcas rojas en una fila. Lo que cada marca significaba
vivía en nuestra cabeza, no en el código. Este capítulo presenta la primera herramienta para
escribir ese significado en el programa: el **registro**, un valor hecho de varios datos, cada uno
con su nombre.

Al terminarlo vas a poder definir el tipo de un registro, construir registros y leer sus campos,
escribir funciones que reciben y devuelven registros sin modificarlos, y usar una grilla de Rune
cuyas celdas tienen el contenido que vos elijas. También vas a ver por qué la grilla de marcas de la
Parte II era un caso particular de esa grilla, y una trampa del compilador de TypeScript que conviene
conocer antes de que te la tienda un agente.

## 13.1. Una huerta con marcas

Vamos a modelar una huerta. Es un cantero rectangular dividido en parcelas, como una grilla. En
cada parcela puede haber algo sembrado (lechuga, tomate o zanahoria) o nada. De lo sembrado nos
interesa cuántos días creció. Y de cada parcela, si se regó hoy, porque en nuestra huerta una planta
sólo crece los días que la regaron.

Con lo que sabés de la Parte II se puede intentar. Cada parcela es una celda. El cultivo podría ser
un color: verde para la lechuga, rojo para el tomate, negro para la zanahoria. Los días podrían ser
la cantidad de marcas de ese color. Y el riego, una marca azul. Una lechuga de dos días regada sería
una celda con `G2B1`.

Funciona, en el sentido de que se puede programar. Pero veamos lo que costó:

- **El significado está afuera del programa.** `c.count("green")` no dice “días de la lechuga”.
  Dice “marcas verdes”. Quien lea el código tiene que saber, de memoria, la tabla de traducción.
- **Hay celdas que no significan nada.** ¿Qué es una celda con `G2R3`? ¿Lechuga y tomate en la
  misma parcela? ¿Y `B4`, regada cuatro veces? La grilla las acepta todas.
- **No hay lugar para crecer.** Si mañana queremos registrar cuándo se sembró cada parcela, ¿qué
  color usamos? Ya no quedan.

**Lo que el programa no puede nombrar, el compilador no lo puede cuidar.** Si “días” es “marcas
verdes”, ningún chequeo va a impedir que alguien sume las marcas rojas a los días de la lechuga. Lo
que hace falta es un valor que diga, con nombres, qué es cada cosa.

## 13.2. Un registro: datos con nombre

Así se escribe, en TypeScript, una parcela con una lechuga de dos días que se regó hoy:

```ts
{ crop: "lettuce", days: 2, watered: true }
```

Entre llaves hay tres datos separados por comas. Cada uno tiene un **nombre** (`crop`, `days`,
`watered`) y un **valor** (`"lettuce"`, `2`, `true`). El conjunto es un solo valor, igual que un
número o un texto: se le puede dar un nombre con `const`, pasar como argumento y devolver.

> **Leer con atención.** Un **registro** es un valor compuesto por varios datos, cada uno con un
> nombre. A cada dato se lo llama **campo**. Un registro se escribe entre llaves, con cada campo
> como `nombre: valor`.

Para leer un campo se escribe el registro, un punto y el nombre del campo:

```ts
const plot = { crop: "lettuce", days: 2, watered: true };
plot.days; // describes 2
plot.watered; // describes true
```

`plot.days` es una expresión, y describe el número 2. No “va a buscar” nada: es otra forma de
nombrar un valor que ya está en el registro.

Hay algo que quizás ya notaste: **no es el primer registro que ves**. En el capítulo 4 escribiste
`{ x: 0, y: 0 }` para nombrar una posición de la grilla. Esa posición es un registro con dos
campos, `x` e `y`. Lo usabas sin necesidad de saber cómo se llamaba.

## 13.3. El tipo de un registro

Los valores tienen tipo, y los registros también. El tipo de un registro dice qué campos tiene y
de qué tipo es cada uno. Para la huerta lo escribimos así:

```ts id=tipo-plot
/** What can be sown in the garden: a variant without data, like `Color`. */
export type Crop = "lettuce" | "tomato" | "carrot";

/** One square of the garden bed. */
export interface Plot {
  /** What's sown here, or "none" if the plot is empty. */
  readonly crop: Crop | "none";
  /** How many days it has grown since it was sown. */
  readonly days: number;
  /** Whether it was watered today. */
  readonly watered: boolean;
}

export const emptyPlot: Plot = { crop: "none", days: 0, watered: false };
```

Hay tres cosas nuevas.

La primera es `Crop`, que no es nueva del todo: es una **variante sin datos**, como `Color` y
`Direction` del capítulo 4. Un cultivo es uno de tres, y nada más. El campo `crop` es de tipo
`Crop | "none"`: uno de los tres cultivos, o el texto `"none"`, que quiere decir “no hay nada
sembrado”.

La segunda es `interface Plot { … }`. Define un tipo nuevo, `Plot`, cuyos valores son los registros
con exactamente esos tres campos. El nombre de un tipo de registro se elige como el de una
subtarea: por lo que representa, no por cómo está hecho. Una parcela se llama `Plot`, no
`ThreeFields`.

La tercera es `readonly`, adelante de cada campo. Dice que el campo es de **sólo lectura**: una vez
construido el registro, ese campo no cambia. Si alguien lo intenta, el compilador lo rechaza:

```ts rechazado espera=TS2540
type Crop = "lettuce" | "tomato" | "carrot";

interface Plot {
  readonly crop: Crop | "none";
  readonly days: number;
  readonly watered: boolean;
}

function water(plot: Plot): Plot {
  plot.watered = true;
  return plot;
}
```

```text
error TS2540: Cannot assign to 'watered' because it is a read-only property.
```

<!-- Verificado por check.sh: el bloque ts rechazado de arriba. -->

> **Leer con atención.** Una **`interface`** le da nombre al tipo de un registro y enumera sus
> campos con sus tipos. Un campo **`readonly`** no se puede cambiar después de construido el
> registro. En este libro todos los campos son `readonly`: un registro, como un número, no cambia;
> cuando hace falta otro, se describe otro.

TypeScript también deja escribir el mismo tipo con `type Plot = { … }`, sin `interface`. Para un
registro, las dos formas dicen casi lo mismo. En este libro usamos `interface` para los registros y
`type` para las variantes, para que se distingan a simple vista.

### El compilador revisa la forma

Con el tipo escrito, el compilador puede comprobar que cada registro que decís que es una `Plot`
lo sea. Si falta un campo:

```ts rechazado espera=TS2741
type Crop = "lettuce" | "tomato" | "carrot";

interface Plot {
  readonly crop: Crop | "none";
  readonly days: number;
  readonly watered: boolean;
}

const young: Plot = { crop: "tomato", days: 0 };
```

```text
error TS2741: Property 'watered' is missing in type '{ crop: "tomato"; days: number; }' but required in type 'Plot'.
```

<!-- Verificado por check.sh: el bloque ts rechazado de arriba. -->

Si sobra uno, porque alguien creyó que las parcelas tenían color:

```ts rechazado espera=TS2353
type Crop = "lettuce" | "tomato" | "carrot";

interface Plot {
  readonly crop: Crop | "none";
  readonly days: number;
  readonly watered: boolean;
}

const young: Plot = { crop: "tomato", days: 0, watered: false, color: "red" };
```

```text
error TS2353: Object literal may only specify known properties, and 'color' does not exist in type 'Plot'.
```

<!-- Verificado por check.sh: el bloque ts rechazado de arriba. -->

Y si se lee un campo con el nombre mal escrito:

```ts rechazado espera=TS2339
type Crop = "lettuce" | "tomato" | "carrot";

interface Plot {
  readonly crop: Crop | "none";
  readonly days: number;
  readonly watered: boolean;
}

function age(plot: Plot): number {
  return plot.dyas;
}
```

```text
error TS2339: Property 'dyas' does not exist on type 'Plot'.
```

<!-- Verificado por check.sh: el bloque ts rechazado de arriba. -->

Comparemos con la huerta de marcas. Ahí, contar las marcas rojas en lugar de las verdes era un
programa válido que daba otro número. Acá, pedir un campo que no existe es un programa que no
compila. **El nombre de un campo es parte del tipo, y el compilador lo vigila en cada uso.**

## 13.4. Registros que entran y registros que salen

Un registro se puede devolver. Esta función describe una parcela recién sembrada:

```ts id=sembrar
/** A plot with `crop` just sown: no days grown, not watered yet. */
export function sow(crop: Crop): Plot {
  return { crop: crop, days: 0, watered: false };
}
```

`crop: crop` se lee “el campo `crop` vale lo que valga el parámetro `crop`”. Cuando el campo y la
variable se llaman igual, TypeScript acepta la forma corta `{ crop, days: 0, watered: false }`. Los
agentes la usan mucho; es lo mismo.

Un registro también se puede recibir. Regar una parcela:

```ts id=regar
/** The same plot, watered. */
export function water(plot: Plot): Plot {
  return { crop: plot.crop, days: plot.days, watered: true };
}
```

Conviene observar qué hace y qué no. `water` no riega la parcela que recibe: **describe otra
parcela**, igual a la primera salvo en `watered`. La que recibió queda como estaba. Es lo mismo que
`run` hacía con la grilla desde el capítulo 5: no la modificaba, describía una nueva. Con
`readonly`, además, no hay otra forma de hacerlo.

Copiar los campos uno por uno se vuelve largo cuando hay muchos. Para eso está la **expansión**
(*spread*), que se escribe con tres puntos:

```ts id=regar-corto
/** The same plot, watered (written with a spread: copy everything, change one field). */
export function waterShort(plot: Plot): Plot {
  return { ...plot, watered: true };
}
```

`{ ...plot, watered: true }` se lee “todos los campos de `plot`, y `watered` en `true`”. Los campos
se escriben en orden, y si uno se repite gana el último. Es cómodo y es peligroso por la misma
razón: copia todo lo que no nombraste. Volvemos sobre eso en la sección 13.8, con un agente.

### Una función que pregunta por un campo

Cada cultivo tarda distinto en estar listo. Es una regla de nuestra huerta de juguete, no de la
botánica, y se escribe con una alternativa indexada del capítulo 9:

```ts id=dias-para-cosechar
/** How many days of growth a crop needs to be ready. It's our garden's rule, not botany's. */
export function daysToHarvest(crop: Crop): number {
  switch (crop) {
    case "lettuce":
      return 3;
    case "carrot":
      return 4;
    case "tomato":
      return 5;
  }
}

/** Whether there's something sown that has grown enough to be harvested. */
export function isReady(plot: Plot): boolean {
  return plot.crop !== "none" && plot.days >= daysToHarvest(plot.crop);
}
```

En `isReady` pasa algo que vale la pena mirar. `daysToHarvest` recibe un `Crop`, y `plot.crop` es
un `Crop | "none"`. Si escribieras `daysToHarvest(plot.crop)` solo, el compilador lo rechazaría:
`"none"` no es un cultivo. Pero después de `plot.crop !== "none" &&`, el compilador sabe que, si
la evaluación llegó hasta ahí, `plot.crop` ya no puede ser `"none"`. Es el mismo razonamiento del
`never` del capítulo 9, aplicado a un campo. En el capítulo 14 lo vas a usar todo el tiempo.

Y la mañana siguiente:

```ts id=dia-siguiente
/** The next morning: a watered plant grows one day, and nothing is watered anymore. */
export function nextDay(plot: Plot): Plot {
  if (plot.crop !== "none" && plot.watered) {
    return { crop: plot.crop, days: plot.days + 1, watered: false };
  }
  return { ...plot, watered: false };
}
```

```prediccion
pregunta: "¿Qué registro describe `nextDay(water(sow(\"tomato\")))`?"
opciones:
  - "`{ crop: \"tomato\", days: 1, watered: false }`"
  - "`{ crop: \"tomato\", days: 1, watered: true }`"
  - "`{ crop: \"tomato\", days: 0, watered: false }`"
  - "No compila: `water` no devuelve nada, modifica la parcela"
correcta: "`{ crop: \"tomato\", days: 1, watered: false }`"
explicacion: |
  Se lee de adentro hacia afuera. `sow("tomato")` describe un tomate de 0 días sin regar.
  `water` describe el mismo tomate regado. `nextDay` ve un tomate regado: crece un día y amanece
  seco. La última opción es el error de pensar que `water` cambia algo: describe otra parcela.
```

### Dos registros iguales no son el mismo

Hay una pregunta que parece trivial: ¿son iguales `sow("lettuce")` y `sow("lettuce")`? Tienen los
mismos campos con los mismos valores. Pero si las comparás con `===`, la respuesta es `false`.

```ts id=comparar-registros
const a = sow("lettuce");
const b = sow("lettuce");
const same = a === b; // false
```

<!-- Verificado por ejemplos/cap13/registros.test.ts. -->

Con números y textos, `===` compara valores. Con registros, compara otra cosa: si son **el mismo
registro**, el mismo objeto construido una sola vez. `a` y `b` se construyeron por separado, así que
no lo son, aunque tengan el mismo contenido. Cuando la comparación es entre dos registros escritos
ahí mismo, el compilador avisa que el resultado ya se sabe:

```ts rechazado espera=TS2839
const same = { x: 0, y: 0 } === { x: 0, y: 0 };
```

```text
error TS2839: This condition will always return 'false' since JavaScript compares objects by reference, not value.
```

<!-- Verificado por check.sh: el bloque ts rechazado de arriba. -->

Pero con `a === b` no avisa, porque no tiene forma de saber, en general, si dos nombres hablan del
mismo registro. **Para preguntar si dos registros tienen el mismo contenido, hay que comparar campo
por campo.** Por eso Rune trae `samePosition`, que compara las `x` y las `y`, y `sameGrid`, que
compara dos grillas celda por celda. Y por eso los jueces de este capítulo usan `expectEqual`, que
compara contenidos. Un juez que comparara registros con `===` rechazaría todas las soluciones
correctas, o, peor, aprobaría sólo las que devuelven el mismo objeto que recibieron.

```prediccion
pregunta: "Con la `water` de esta sección, ¿qué describe `water(emptyPlot) === water(emptyPlot)`?"
opciones:
  - "`false`"
  - "`true`: los dos registros tienen los mismos campos"
  - "No compila: no se pueden comparar registros"
correcta: "`false`"
explicacion: |
  Cada llamada a `water` construye un registro nuevo. Tienen el mismo contenido, pero `===`
  pregunta si son el mismo registro, y no lo son. El compilador sólo avisa (TS2839) cuando los
  dos lados son registros escritos ahí mismo; acá son llamadas a una función, y lo acepta.
```

## 13.5. La grilla es tuya

Hasta acá, una parcela. La huerta es una grilla de parcelas, y Rune tiene esa grilla. Así está
definida, en `rune/src/grid.ts`:

```ts id=tipo-grid
/** A grid of `width` columns by `height` rows, with a `T` in each cell and a cursor. */
export interface Grid<T> {
  readonly width: number;
  readonly height: number;
  /** `rows[y][x]` is the cell at column `x`, row `y`. Row 0 is the bottom one. */
  readonly rows: readonly (readonly T[])[];
  /** Where the cursor stands. Always inside the grid. */
  readonly cursor: Position;
}
```

Si la leés con lo que acabás de aprender, vas a ver que **la grilla es un registro**. Tiene un
ancho, un alto, las filas y la posición del cursor, todos de sólo lectura. El campo `rows` guarda
las celdas en listas, que son el tema del capítulo 15; para usar la grilla no hace falta tocarlo,
porque Rune tiene funciones para eso.

Lo nuevo es la `T` entre `<` y `>`. Es un **parámetro de tipo**: un hueco en el tipo, igual que un
parámetro es un hueco en un procedimiento (capítulo 7). `Grid<T>` es “una grilla con un `T` en cada
celda”. Cada vez que se usa, se dice qué va en el hueco: `Grid<Plot>` es una grilla con una parcela
en cada celda.

> **Leer con atención.** Un **tipo genérico** es un tipo con un hueco para otro tipo, que se escribe
> entre `<` y `>`. `Grid<T>` describe grillas de cualquier contenido; `Grid<Plot>` es el caso
> particular de las grillas de parcelas.

Las funciones de Rune para grillas son todas puras: ninguna modifica la grilla que recibe, y las que
“cambian” algo describen una grilla nueva.

| Función | Qué describe |
|---|---|
| `gridOf(width, height, value)` | Una grilla con `value` en todas las celdas y el cursor en (0, 0) |
| `at(g, p)` | El contenido de la celda en la posición `p` |
| `update(g, p, f)` | La misma grilla, con la celda en `p` reemplazada por `f` de lo que tenía |
| `map(g, f)` | La misma grilla, con `f` aplicada a cada celda |
| `positions(g)` | Todas las posiciones de la grilla, de abajo hacia arriba y de izquierda a derecha |
| `gridToText(g, cell)` | La grilla como texto, usando `cell` para escribir cada celda |

### Sembrar

`update` recibe una función: qué hacer con lo que había en la celda. No es la primera vez que le
pasás una función a otra. `run(program, grid)` recibía un procedimiento desde el capítulo 3. Para
sembrar no importa lo que había, así que la función ignora su argumento:

```ts id=sembrar-en
/** The garden, with `crop` just sown at `p`. */
export function sowAt(garden: Grid<Plot>, p: Position, crop: Crop): Grid<Plot> {
  return update(garden, p, () => sow(crop));
}

/** The chapter's garden: 4 columns by 3 rows, four plots sown. */
export function exampleGarden(): Grid<Plot> {
  let garden = gridOf(4, 3, emptyPlot);
  garden = sowAt(garden, { x: 0, y: 2 }, "lettuce");
  garden = sowAt(garden, { x: 1, y: 2 }, "lettuce");
  garden = sowAt(garden, { x: 3, y: 1 }, "tomato");
  garden = sowAt(garden, { x: 2, y: 0 }, "carrot");
  return garden;
}
```

`() => sow(crop)` es una función sin nombre y sin parámetros que describe una parcela recién
sembrada. La variable `garden` va acumulando la huerta, como los acumuladores del capítulo 11: cada
línea describe una huerta nueva a partir de la anterior.

### Dibujar

Para ver la huerta hace falta decir cómo se escribe una parcela. Elegimos un punto para la tierra
vacía y, para lo sembrado, la inicial del cultivo, los días y una `~` si está regada:

```ts id=dibujar
/** A plot as text: "." if empty; otherwise the crop's letter, its days and "~" if it's watered. */
export function plotToText(plot: Plot): string {
  if (plot.crop === "none") {
    return ".";
  }
  const wet = plot.watered ? "~" : "";
  return `${cropLetter(plot.crop)}${plot.days}${wet}`;
}

/** The garden as text. */
export function gardenToText(garden: Grid<Plot>): string {
  return gridToText(garden, plotToText);
}
```

(`cropLetter` es un `switch` que da `"L"`, `"T"` o `"C"`.) Esta es la huerta del ejemplo:

```text salida=huerta-del-ejemplo
  +-----+-----+-----+-----+
2 | L0  | L0  | .   | .   |
1 | .   | .   | .   | T0  |
0 | @ . | .   | C0  | .   |
  +-----+-----+-----+-----+
    0     1     2     3
```

<!-- Generado por ejemplos/cap13/registros.test.ts. -->

El `@` de la esquina es el cursor. Toda grilla de Rune tiene uno, también la huerta, aunque por
ahora no lo usemos para nada. `gridToText` lo marca siempre, igual que `toText` en la Parte II.

### Pasar los días

`map` aplica una función a cada celda y describe la grilla que resulta. Con `water` y `nextDay`,
que ya trabajan sobre una parcela, un día entero de la huerta se escribe en dos líneas:

```ts id=un-dia
/** Waters every plot of the garden. */
export function waterAll(garden: Grid<Plot>): Grid<Plot> {
  return map(garden, water);
}

/** A day in the garden: water everything, then the next morning. */
export function oneDay(garden: Grid<Plot>): Grid<Plot> {
  return map(waterAll(garden), nextDay);
}
```

En `map(garden, water)`, vale la pena notar que el segundo argumento es `water`, sin paréntesis. No
es una llamada: es la función misma, que `map` va a usar en cada celda. Después de tres días de
riego, las lechugas están listas:

```text salida=huerta-tres-dias
  +-----+-----+-----+-----+
2 | L3  | L3  | .   | .   |
1 | .   | .   | .   | T3  |
0 | @ . | .   | C3  | .   |
  +-----+-----+-----+-----+
    0     1     2     3
```

<!-- Generado por ejemplos/cap13/registros.test.ts. -->

**La lógica de la huerta está en las funciones de una parcela; la grilla sólo las reparte.** Ése es
el reparto que conviene buscar: `nextDay` se puede leer, probar y discutir sin pensar en grillas, y
`oneDay` no sabe nada de lechugas.

### Recorrer

¿Cuántas parcelas están listas para cosechar? Es un acumulador del capítulo 11 sobre un recorrido de
todas las celdas. Sin cursor, se recorre por coordenadas, con dos `for` del capítulo 8:

```ts id=contar-listas
/** How many plots are ready to harvest, walking the grid column by column, row by row. */
export function readyCount(garden: Grid<Plot>): number {
  let count = 0;
  for (let y = 0; y < garden.height; y++) {
    for (let x = 0; x < garden.width; x++) {
      if (isReady(at(garden, { x: x, y: y }))) {
        count = count + 1;
      }
    }
  }
  return count;
}
```

Sobre la huerta de tres días, `readyCount` describe 2: las dos lechugas.

<!-- Verificado por ejemplos/cap13/registros.test.ts. -->

Rune ofrece un atajo, `positions(g)`, que describe la lista de todas las posiciones. Con él, el
recorrido se escribe “para cada posición `p` de la grilla”, con `for (const p of positions(garden))`
en lugar de los dos `for`. Las listas son el tema del capítulo 15; por ahora alcanza con saber que
las dos versiones describen el mismo número.

## 13.6. La grilla de marcas era un caso particular

Volvamos a la Parte II con lo que sabés ahora. Toda la grilla con la que trabajó el cursor era una
`Grid<Marks>`, y `Marks` está definido así en Rune:

```ts id=tipo-marks
export type Marks = Readonly<Record<Color, number>>;
```

`Record<Color, number>` es un registro con un campo por cada color, todos de tipo `number`.
`Readonly<…>` los hace a todos de sólo lectura. Si le pedís a Rune la celda de la esquina de una
grilla vacía, `at(emptyGrid(2, 2), { x: 0, y: 0 })`, describe este registro:

```text salida=celda-de-marcas
{ blue: 0, black: 0, red: 0, green: 0 }
```

<!-- Generado por ejemplos/cap13/registros.test.ts. -->

Cada celda de la Parte II era un registro de cuatro números. Y `toText`, la función que dibujó
todas las grillas que viste, está escrita así:

```ts id=to-text
/** The grid of marks as text. See the example at the top of this file. */
export function toText(g: Grid<Marks>): string {
  return gridToText(g, marksToText);
}
```

Es exactamente lo que hiciste con la huerta: `gridToText` más una función que escribe una celda.
`marksToText` escribe `B1R2` (los colores van siempre en el mismo orden: azul, negro, rojo,
verde); `plotToText` escribe `L0`. La grilla es la misma pieza.

> **Leer con atención.** La grilla de marcas de la Parte II es `Grid<Marks>`: un caso particular de
> `Grid<T>` en el que cada celda es un registro con la cantidad de marcas de cada color. Lo que
> aprendiste con el cursor sigue valiendo; ahora sabés de qué está hecho.

Es un movimiento que vale la pena notar: los tipos que usabas desde el principio ya eran
abstracciones, y al aprender a definir las tuyas podés mirar lo conocido como un caso entre otros.
Y como la grilla siempre fue un valor, ahora la podés llenar con lo que quieras.

> **Para reflexionar.** `run` devuelve un resultado que tiene un campo `kind` y, según el caso,
> `grid`, `reason` o `steps`. ¿Es un registro? ¿Qué tipo de registro tiene un campo `reason` sólo a
> veces? La pregunta queda para el capítulo 14.

## 13.7. El compilador mira la forma

Hay una consecuencia del modo en que TypeScript compara tipos que todavía no dijimos, y es
importante. Cuando escribís `{ x: 1, y: 2 }` y se lo pasás a `at`, que espera una `Position`, el
compilador no pregunta si ese registro “fue hecho como” una `Position`. Pregunta si **tiene la
forma** de una: un campo `x` numérico y un campo `y` numérico. Si la tiene, es una.

> **Leer con atención.** TypeScript compara los tipos de registros por su **estructura**: un
> registro es de un tipo si tiene los campos que ese tipo pide, con los tipos que pide. El nombre
> del tipo no cuenta. A esto se lo llama **tipado estructural**.

La mayor parte del tiempo es una comodidad. No hace falta pedirle a Rune que fabrique posiciones:
cualquier registro con `x` e `y` sirve. Pero tiene un precio, y lo vas a pagar con agentes.

### Dos coordenadas con la misma forma

Imaginemos que la huerta tiene un plan de siembra en una planilla. En una planilla las filas se
cuentan desde arriba, como se lee una hoja. Un agente al que le pedimos leer el plan definió esto:

```ts id=lugar-del-plan
/** A spot as the seed plan writes it: rows counted from the top, the way you read a sheet. */
export interface Spot {
  readonly x: number;
  readonly y: number;
}

/** What the plan says goes on the top row, second column. */
export const planned: Spot = { x: 1, y: 0 };
```

El plan dice: “en la fila de arriba, segunda columna”. En la huerta del ejemplo ahí hay una lechuga.
Pero en Rune las filas se cuentan desde abajo. Si el agente escribe `at(garden, planned)`, el
compilador no se queja: un `Spot` tiene `x` e `y` numéricos, así que tiene la forma de una
`Position`. El programa compila, corre, y describe la parcela de la fila de abajo:

```text salida=lugar-equivocado
{ crop: "none", days: 0, watered: false }
```

<!-- Generado por ejemplos/cap13/registros.test.ts. -->

Tierra vacía, en lugar de la lechuga. **Para el compilador, dos registros con los mismos campos son
el mismo tipo, aunque signifiquen cosas distintas.** Es el problema de los parámetros del mismo tipo
del capítulo 7, un piso más arriba: allá el compilador no podía saber si dos colores estaban en el
orden que querías; acá no puede saber si una `y` cuenta desde arriba o desde abajo.

```prediccion
pregunta: "El agente escribió `at(garden, planned)`, con `planned` de tipo `Spot`. ¿Qué pasa?"
opciones:
  - "Compila, y describe la parcela de la fila de abajo, no la del plan"
  - "No compila: `at` espera una `Position` y recibe un `Spot`"
  - "Compila y describe la lechuga: Rune convierte las coordenadas"
  - "Compila, pero falla al ejecutar porque la posición no existe"
correcta: "Compila, y describe la parcela de la fila de abajo, no la del plan"
explicacion: |
  `Spot` y `Position` tienen los mismos campos, con los mismos tipos. Para TypeScript son el
  mismo tipo, y el nombre no importa. La posición (1, 0) existe en la grilla: es la fila de
  abajo. Nadie convierte nada, porque nadie sabe que hay algo que convertir.
```

### Que la forma diga el significado

El arreglo no está en el código que usa el `Spot`, sino en el tipo. Si los campos se llaman por lo
que significan, las formas dejan de coincidir:

```ts id=lugar-con-nombres
/** The same idea, with fields named after what they mean. */
export interface PlanSpot {
  readonly column: number;
  readonly rowFromTop: number;
}

/** Where a spot of the plan is on the grid, whose rows count from the bottom. */
export function toPosition(garden: Grid<Plot>, spot: PlanSpot): Position {
  return { x: spot.column, y: garden.height - 1 - spot.rowFromTop };
}
```

Ahora el error del agente no compila:

```ts rechazado espera=TS2345
import { at, gridOf } from "rune";

interface PlanSpot {
  readonly column: number;
  readonly rowFromTop: number;
}

const garden = gridOf(4, 3, ".");
const planned: PlanSpot = { column: 1, rowFromTop: 0 };
const there = at(garden, planned);
```

```text
error TS2345: Argument of type 'PlanSpot' is not assignable to parameter of type 'Position'.
  Type 'PlanSpot' is missing the following properties from type 'Position': x, y
```

<!-- Verificado por check.sh: el bloque ts rechazado de arriba. -->

Y la única forma de pasar del plan a la grilla es `toPosition`, que hace la cuenta en un solo lugar,
donde se puede leer y probar. Con `toPosition(garden, planned)`, el plan encuentra su lechuga.

<!-- Verificado por ejemplos/cap13/registros.test.ts. -->

Nombrar bien no siempre alcanza. A veces dos cosas distintas tienen, de verdad, los mismos campos:
dos tablas de una base de datos cuyas filas tienen las mismas columnas, por ejemplo. Para esos casos
TypeScript permite agregar una marca propia a cada tipo, y es un tema del capítulo 19.

> **Para ampliar.** El artículo “El arte de construir con piezas inteligentes”, en
> blog.ragnagrok.com, tiene una corrección del 2 de noviembre de 2026 sobre exactamente esto:
> combinadores que, según el texto original, no dejaban mezclar consultas de dos tablas distintas.
> Los dejaban, cuando las filas de las dos tablas tenían la misma forma. Su repositorio tiene el
> caso que compila y no debería (`examples/SameShape.ts`).

## 13.8. Registros y agentes

Los agentes escriben registros con mucha soltura. Definen interfaces, construyen literales, copian
con `...` y leen campos sin dudar. Esa soltura tiene tres puntos débiles, y los tres aparecen en los
ejercicios de este capítulo.

**La copia que se lleva de más.** `{ ...plot, crop: "none" }` parece “vaciar la parcela”. Pero
copia `days` y `watered` tal como estaban. El resultado es un registro que dice “no hay nada
sembrado, y creció cinco días”. Y `plotToText` lo dibuja como un punto, igual que la tierra vacía:
**el dibujo no lo muestra**. Sólo lo ve un juez que compare el registro entero con el que esperaba.

**El número cómodo.** Un agente que prueba “después de seis días” elige un número en el que todos
los cultivos ya pasaron su día de cosecha. Si confundió `>=` con `>`, esa prueba no lo va a delatar.
Lo delata el caso del borde: la lechuga con exactamente tres días.

**La forma que coincide.** Un agente reutiliza nombres de campo que ya existen (`x`, `y`, `days`)
porque son los más probables. Si dos conceptos terminan con la misma forma, el compilador los va a
dejar mezclar, como en la sección anterior.

De los tres, el primero merece una pregunta más. El registro `{ crop: "none", days: 5, watered:
true }` no es un error del agente solamente. **Es un valor que el tipo `Plot` permite.** El tipo dice
que `crop` es un cultivo o `"none"`, que `days` es un número y que `watered` es un booleano, y no
dice nada de cómo se combinan. Para el compilador, “nada sembrado con cinco días” es una parcela tan
válida como cualquier otra.

> **Para reflexionar.** ¿Cuántos registros de tipo `Plot` describen una parcela vacía? ¿Cuántos
> deberían? Si la respuesta a las dos preguntas es distinta, el tipo permite estados que no pueden
> existir. ¿Se podría escribir un tipo en el que una parcela vacía no tenga días? El capítulo 14
> empieza ahí.

## 13.9. Los tres momentos de este capítulo

> **A mano.** Cuidar una parcela: `daysLeft`, `sowIfEmpty` y `tend`, sobre registros y usando las
> funciones de la sección 13.4. Ninguna función cambia lo que recibe.

```ejercicio ruta=cap13-registros/01-cuidar-una-parcela
```

> **Revisar al agente.** Cosechar. El agente escribió `harvest` en una línea y la probó mirando el
> dibujo, que sale bien. Antes de juzgarla, te proponemos escribir en papel qué registro deja en una
> parcela cosechada.

```agente ruta=cap13-registros/02-cosechar
```

> **Delegar con filtro.** Cuántas parcelas de un cultivo están listas. La tarea es escribir tu juez
> en papel, antes de mirar la respuesta del agente, y pensar qué número de días elegirías para
> probar.

```ejercicio ruta=cap13-registros/03-listas-para-cosechar
```

```agente ruta=cap13-registros/03-listas-para-cosechar
```

## Ejercitación

1. **Leer campos.** Con `const p: Plot = { crop: "carrot", days: 4, watered: true }`, ¿qué
   describe cada expresión? `p.days + 1`; `p.crop === "carrot"`; `isReady(p)`; `nextDay(p).days`;
   `water(nextDay(p)).watered`.

2. **Expansión.** ¿Qué registro describe `{ ...p, days: 0, ...{ days: 7 } }`? ¿Y
   `{ days: 0, ...p }`? ¿Cómo explicarías la regla con tus palabras?

3. **Un registro nuevo.** Se pide definir una `interface Harvest` para anotar una cosecha: qué
   cultivo, en qué posición y cuántos días había crecido. Y escribir `harvestOf(garden, p)`, que
   describe ese registro para la parcela en `p`. ¿Qué precondición tiene? ¿Cómo la declararías con
   `requires`?

4. **Una huerta que no es cuadrada.** La tarea es escribir `waterColumn(garden, x)`, que riega sólo
   las parcelas de la columna `x`, usando `map` y el segundo parámetro de la función que recibe
   `map` (la posición), y después tres casos de juez. ¿Cuál atrapa a quien confunda `p.x` con `p.y`?
   ¿Lo atrapa en una huerta de 3 por 3?

5. **Marcas como registros.** El ejercicio consiste en escribir `totalMarks(m: Marks): number`, la
   cantidad total de marcas de una celda, leyendo los cuatro campos. Después, con `map`, una función
   que convierta una `Grid<Marks>` en una `Grid<number>` con el total de cada celda, y dibujarla con
   `gridToText`.

6. **Misma forma.** Te proponemos inventar dos tipos de registro de la huerta que tengan los mismos
   campos y signifiquen cosas distintas, escribir una función que reciba uno y mostrar que acepta
   el otro. Después, cambiar los nombres de los campos hasta que el compilador los distinga.

7. **Pedirle un tipo a un agente.** Para empezar, podés pedirle a un agente “un tipo de TypeScript
   para las parcelas de una huerta”, sin más detalles. Para el tipo que te dé, la tarea es escribir
   tres registros válidos para el compilador que no tengan sentido en una huerta. ¿Cuántos
   encontraste? ¿El agente los mencionó?

## Lo que el agente no decide por vos

Qué campos tiene un registro y cómo se llaman. Un agente va a elegir nombres probables, y dos
nombres probables pueden coincidir en lugares donde los conceptos no coinciden; el compilador sólo
compara formas. También es tuyo decidir qué es igual a qué: si un juez compara dibujos, compara
dibujos, y una parcela vacía con cinco días se dibuja igual que una vacía de verdad. Y es tuya la
pregunta con la que cierra el capítulo: cuántos de los valores que tu tipo permite tienen sentido.
El compilador va a cuidar exactamente lo que el tipo diga, ni más ni menos.

## Referencias

- **Microsoft (2025).** *The TypeScript Handbook*. “Object Types”.
  https://www.typescriptlang.org/docs/handbook/2/objects.html
- **Microsoft (2025).** *TypeScript Documentation*. “Type Compatibility” (tipado estructural).
  https://www.typescriptlang.org/docs/handbook/type-compatibility.html
- **Sawady O'Connor, F. (2026).** “El arte de construir con piezas inteligentes”.
  https://blog.ragnagrok.com/es/2026-04-29-el-arte-de-construir-con-piezas-inteligentes (y su
  repositorio, https://github.com/Ragnagrok/the-art-of-building-with-smart-pieces, con
  `examples/SameShape.ts`).
