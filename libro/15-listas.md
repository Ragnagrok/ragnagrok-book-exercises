---
capitulo: 15
titulo: "Listas y recorridos sobre listas"
parte: "III · Modelar información"
bajada: "Muchos valores en orden, con un solo nombre. Índices y largo, la pregunta que el tipo no hace, el recorrido del capítulo 10 sobre una lista, y map, filter y reduce como recorridos con nombre, no como magia."
estado: borrador
publicar: true
---

# 15. Listas y recorridos sobre listas

El capítulo 12 terminó con un registro de lluvias que no entraba en la grilla: cada dato era una
pila de marcas rojas, y para saber cuánto valía el tercero había que caminar hasta él. Este
capítulo presenta la forma de guardar muchos valores en orden con un solo nombre: la **lista**.
Al terminarlo vas a poder construir listas, leer un elemento sabiendo cuándo esa lectura puede
fallar, recorrerlas con el esquema del capítulo 10, reconocer en `map`, `filter` y `reduce` tres
recorridos con nombre, y revisar las tres maneras en que un agente suele romper una lista que no
es suya.

## 15.1. Muchos valores, un nombre

Los días de lluvia de cuatro semanas, en TypeScript:

```ts
const rain: readonly number[] = [1, 3, 2, 0];
```

Se lee “`rain` es una lista de números de sólo lectura, y describe la lista 1, 3, 2, 0”. La
expresión de la derecha es una **lista literal**: valores separados por comas entre corchetes.
El tipo `readonly number[]` dice dos cosas. `number[]` dice que cada elemento es un número; el
`readonly`, que esta lista no se va a modificar. Volvemos sobre esa palabra en la sección 15.3.

> **Leer con atención.** Una **lista** (en TypeScript, un *arreglo*) es un valor que contiene una
> cantidad finita de valores del mismo tipo, en orden. El tipo `T[]` es el de las listas cuyos
> elementos son de tipo `T`; `readonly T[]`, el de las listas de `T` que no se modifican.

Dos detalles de esa definición hacen todo el trabajo. **En orden**: `[1, 3, 2, 0]` y
`[0, 1, 2, 3]` son listas distintas, aunque tengan los mismos números. Y **del mismo tipo**: en
una `number[]` no entra un texto, igual que en un parámetro de tipo `Color` no entraba
`"violet"`. El compilador lo vigila en cada elemento.

Ya venías usando listas sin nombrarlas. `colors` y `directions`, de Rune, son listas
(`readonly Color[]` y `readonly Direction[]`). `positions(g)`, de la grilla, describe la lista de
todas las posiciones de `g`. Y una lista puede tener elementos de cualquier tipo: números, textos,
colores, posiciones, registros como los del capítulo 13. Incluso ninguno: `[]` es la **lista
vacía**, y va a ser el caso más importante de todo el capítulo.

Veamos qué cambió respecto del capítulo 12. Ahí los datos estaban en el mundo, y el programa los
consultaba moviendo el cursor. Acá **los datos son un valor**. Se pueden pasar por parámetro,
devolver, comparar, y escribir en un test. La grilla sigue siendo útil, pero para *mostrar*, no
para guardar.

## 15.2. Índices, largo, y la pregunta que el tipo no hace

Cada elemento de una lista tiene una posición, que se llama **índice**. Los índices empiezan en
0, como las columnas de la grilla: en `rain`, el elemento de índice 0 es `1` y el de índice 3 es
`0`. Se lee con corchetes: `rain[1]` describe `3`. La cantidad de elementos es el **largo**, y se
escribe `rain.length`: acá, 4.

De esas dos ideas sale una cuenta que conviene tener a mano. Si el largo es `n`, los índices
válidos van de `0` a `n - 1`. El último elemento es `rain[rain.length - 1]`. No `rain[rain.length]`:
ése ya está afuera.

¿Y qué pasa si se pide un índice que no existe? En el capítulo 4 viste que hay operaciones
totales y parciales. Leer un índice es **parcial**: sólo tiene sentido si el índice está entre 0
y el largo menos uno. Lo esperable sería una falla, como cuando el cursor se sale de la grilla.
Pero TypeScript no falla. Describe `undefined`, un valor que quiere decir “no hay nada”, y sigue:

```text salida=fuera-de-rango
rain[3]      0
rain[4]      undefined
rain[4] + 1  NaN
```

<!-- Generado por ejemplos/cap15/listas.test.ts. -->

La segunda línea es la lectura fuera de rango. La tercera es lo que pasa después: `undefined`
más 1 no es un error sino `NaN`, el número que no es un número del capítulo 4, que va a
contaminar cualquier cuenta que lo toque.

Y hay algo peor, que conviene decir con todas las letras. Para el compilador, **`rain[4]` es un
`number`**. El tipo dice que leer una lista de números con corchetes siempre da un número, para
cualquier índice. Es mentira, y el compilador lo sabe: TypeScript tiene una opción,
`noUncheckedIndexedAccess`, que agrega `undefined` al tipo de toda lectura con corchetes. Llegó
en la versión 4.1, en noviembre de 2020, y quedó afuera de `strict` porque, según el anuncio,
puede resultar ruidosa en mucho código (Microsoft, 2020). La configuración de este libro no la
prende. Con esta configuración, **la precondición de un índice la cuidás vos**.

Hay otra forma de leer que sí dice la verdad: `rain.at(i)`. Su tipo es `number | undefined`, “un
número o nada”, y el compilador no te deja usarlo como número hasta que te ocupes del caso en que
no hay nada:

```ts rechazado espera=TS18048
const rain: readonly number[] = [1, 3, 2, 0];
const last = rain.at(-1);
const afterLast = last + 1;
```

```text
error TS18048: 'last' is possibly 'undefined'.
```

<!-- Verificado por check.sh: el bloque ts rechazado de arriba. -->

`at` acepta además índices negativos, que cuentan desde el final: `rain.at(-1)` es el último.
El mensaje dice que `last` “posiblemente es `undefined`”, y tiene razón: si la lista estuviera
vacía, no habría último. Para usarlo, primero hay que preguntar:

```ts
if (last !== undefined) {
  // here `last` is a number
}
```

**Una lectura que puede no encontrar nada tiene que decirlo en su tipo, o en su precondición.**
Con corchetes, el tipo no lo dice y la precondición es tuya. Con `at`, lo dice el tipo, y el
compilador hace que lo atiendas.

> **Para reflexionar.** Prender `noUncheckedIndexedAccess` haría que `rain[i]` sea
> `number | undefined` siempre, también adentro de un `for` donde `i` va de 0 a `length - 1` y la
> lectura es segura. ¿Qué preferís: un tipo que a veces miente o uno que a veces te obliga a
> chequear algo que ya sabés? ¿Cambia tu respuesta si el código lo escribe un agente y vos lo
> revisás?

## 15.3. Construir listas

Una lista literal sirve cuando conocés los elementos al escribir el programa. Cuando no, se
construye. Hay dos maneras, y la diferencia entre ellas es el tema que más se repite en esta
parte del libro.

La primera es **describir una lista nueva** a partir de otra. Los tres puntos, `...`, “abren”
una lista adentro de otra lista literal:

```ts
const fiveWeeks = [...rain, 4];
```

`fiveWeeks` describe `[1, 3, 2, 0, 4]`, y `rain` sigue siendo `[1, 3, 2, 0]`. No se cambió
nada: se describió otro valor, como `n + 1` no cambia `n`.

La segunda es **modificar una lista**: `push` agrega un elemento al final de una lista existente.
Una lista que se modifica tiene un tipo sin `readonly`:

```ts
const result: number[] = [];
result.push(7);
```

Después de esas dos líneas, `result` es `[7]`. Es la misma lista que antes, con un elemento más.
Podés observar que `result` es `const`, y sin embargo cambió. `const` dice que el *nombre* no se
reasigna: `result` va a ser siempre esta lista. No dice nada sobre si la lista por dentro cambia.
Eso lo dice `readonly`, en el tipo.

¿Cuándo es razonable modificar? Cuando la lista es tuya: la creaste vos, adentro de tu función, y
nadie más la tiene. Es lo que hace el cursor de Rune: trabaja sobre una copia, y por fuera la
grilla es un valor. Lo que no es razonable es modificar una lista que te pasaron. Por eso, en este
libro, **los parámetros que son listas llevan `readonly`**, y el compilador no deja modificarlos:

```ts rechazado espera=TS2339
function withNewWeek(rain: readonly number[], days: number): readonly number[] {
  rain.push(days);
  return rain;
}
```

```text
error TS2339: Property 'push' does not exist on type 'readonly number[]'.
```

<!-- Verificado por check.sh: el bloque ts rechazado de arriba. -->

El mensaje dice que una lista de sólo lectura no tiene `push`. Para el compilador, `readonly
number[]` es otro tipo, con las mismas preguntas que `number[]` y sin ninguno de los comandos que
la modifican. La versión que compila es la de los tres puntos: `return [...rain, days];`.

## 15.4. El recorrido sobre una lista

En el capítulo 10 el esquema de recorrido tenía cuatro partes: empezar, procesar el actual,
preguntar si quedan elementos y pasar al siguiente. Sobre una lista, las cuatro partes tienen
nombres muy concretos. Este programa suma los días de lluvia:

```ts id=total-con-indice
export function totalRainByIndex(rain: readonly number[]): number {
  let total = 0;
  for (let i = 0; i < rain.length; i++) {
    total = total + rain[i];
  }
  return total;
}
```

Empezar es `let i = 0`. Preguntar si quedan es `i < rain.length`. Pasar al siguiente es `i++`. Y
procesar el actual es `total = total + rain[i]`, con el acumulador del capítulo 11. El índice
`i` hace de cursor: dice en qué elemento estás.

Hay una diferencia con el esquema del capítulo 10, y es importante. Ahí se procesaba el primer
elemento *antes* del ciclo, y adentro se daba un paso y se procesaba. Se podía, porque una fila de
la grilla tiene siempre al menos una celda. Una lista no: **una lista puede estar vacía**. Por eso
el recorrido de una lista pregunta *primero* si queda algo, y recién después procesa. Con la lista
vacía, la condición es falsa desde el principio, el ciclo no da ninguna vuelta, y el resultado es
el valor inicial del acumulador.

Eso cambia la primera decisión del acumulador. Ya no puede empezar con “lo que vale el primer
elemento”, porque puede no haber primero. Tiene que empezar con **lo que vale el resumen de
ninguno**: la suma de ninguna semana es 0. Vale la pena volver a esta idea cuando haya que buscar el
mayor de una lista, porque el mayor de ninguno no existe.

Como recorrer una lista entera es tan común, TypeScript tiene una forma que se ocupa del índice
por vos, `for … of`, que ya apareció de pasada en el capítulo 13 para recorrer `positions(g)`:

```ts id=total-con-for-of
export function totalRain(rain: readonly number[]): number {
  let total = 0;
  for (const days of rain) {
    total = total + days;
  }
  return total;
}
```

Se lee “para cada `days` de `rain`, en orden”. Empezar, preguntar y avanzar quedaron adentro del
`for … of`. Lo que queda escrito es lo único que cambia de un recorrido a otro: qué se hace con
cada elemento. Y desaparece el índice, que era el lugar donde había que tener cuidado.

### Postes y tramos, otra vez

Ese cuidado no es teórico. Veamos esta versión, que sólo cambió un carácter:

```ts id=total-con-postes
export function totalRainFencePost(rain: readonly number[]): number {
  let total = 0;
  for (let i = 0; i <= rain.length; i++) {
    total = total + rain[i];
  }
  return total;
}
```

```prediccion
pregunta: ¿Qué describe `totalRainFencePost([1, 3, 2, 0])`?
opciones:
  - "6"
  - "4"
  - "NaN"
  - "Nada: el programa falla porque lee fuera de la lista"
correcta: "NaN"
explicacion: |
  Con `<=`, el ciclo da cinco vueltas: los índices 0, 1, 2, 3 y 4. El índice 4 está afuera, y
  `rain[4]` describe `undefined` sin fallar. `6 + undefined` es `NaN`.
```

```text salida=suma-con-postes
totalRainFencePost([1, 3, 2, 0])  NaN
```

<!-- Generado por ejemplos/cap15/listas.test.ts. -->

Es el error de los postes y los tramos del capítulo 8: con `<=` hay una vuelta más que elementos.
En la grilla, una vuelta de más terminaba en una falla con motivo: “can't move east”. En una
lista, termina en `NaN`, sin ningún aviso, y el compilador no dice nada, porque para él `rain[4]`
es un número. Es la sección 15.2 cobrando su precio.

**`for … of` no tiene índice, así que no puede pasarse de largo.** Cuando no necesitás el número
de la posición, es la forma que conviene, y es la que conviene pedirle a un agente.

### Una lista en la grilla

A veces el índice sí hace falta: por ejemplo, para mostrar cada dato en su columna. En el
capítulo 12, los datos del gráfico se cargaban con un `loadData` que tenía los números escritos
adentro. Con una lista, los datos pasan a ser un parámetro:

```ts ejecutable grid=4x1 id=cargar-datos
const rain: readonly number[] = [1, 3, 2, 0];

function putReds(c: Cursor, howMany: number): void {
  for (let i = 0; i < howMany; i++) {
    c.put("red");
  }
}

/** Loads `data` on the cursor's row, one datum per cell from the west. Precondition: it fits. */
function loadData(c: Cursor, data: readonly number[]): void {
  c.goToEdge("west");
  for (let i = 0; i < data.length; i++) {
    if (i > 0) {
      c.move("east");
    }
    putReds(c, data[i]);
  }
  c.goToEdge("west");
}

function program(c: Cursor): void {
  loadData(c, rain);
}
```

```text salida=cargar-datos
  +------+------+------+------+
0 | @ R1 | R3   | R2   |      |
  +------+------+------+------+
    0      1      2      3
```

<!-- Generado por ejemplos/cap15/listas.test.ts, que ejecuta el bloque de arriba. -->

El `if (i > 0)` es otra vez la cuenta de postes y tramos: cuatro datos, tres pasos al este. La
lectura `data[i]` es segura, pero no porque lo diga el tipo: es segura porque la condición del
`for` garantiza que `i` está entre 0 y el largo menos uno. Eso lo sabés vos leyendo el ciclo. El
compilador no.

## 15.5. Recorridos con nombre: `map`, `filter` y `reduce`

Si escribís muchos recorridos sobre listas, vas a notar que casi todos tienen una de tres formas.

### Transformar cada uno

Los días sin lluvia de cada semana son `7 - days`, para cada `days`:

```ts id=dias-secos-a-mano
export function dryDaysByHand(rain: readonly number[]): number[] {
  const result: number[] = [];
  for (const days of rain) {
    result.push(7 - days);
  }
  return result;
}
```

Con `[1, 3, 2, 0]` describe `[6, 4, 5, 7]`. Es un recorrido que arma una lista nueva, del mismo
largo, poniendo en cada lugar el elemento transformado. Lo único propio de este problema es
`7 - days`. Todo lo demás es la forma.

En el capítulo 7, cuando dos procedimientos sólo se diferenciaban en un color, el color pasó a ser
un parámetro. Acá lo que cambia de un recorrido a otro no es un color: es *una cuenta*. Y una
cuenta también puede ser un parámetro, porque **una función también es un valor**. Se escribe así:

```ts
(days) => 7 - days
```

Es una función sin nombre, que recibe `days` y describe `7 - days`. La flecha `=>` separa los
parámetros del resultado. Ya escribiste una en el capítulo 3, sin saber que lo era: `(c) => { … }`,
adentro de `run`; y en el capítulo 13 sembraste la huerta con `() => sow(crop)`, una sin
parámetros. Con eso, la forma del recorrido se escribe una sola vez:

```ts id=map-a-mano
export function mapList<T, U>(xs: readonly T[], f: (x: T) => U): U[] {
  const result: U[] = [];
  for (const x of xs) {
    result.push(f(x));
  }
  return result;
}
```

La firma se lee así: para cualesquiera tipos `T` y `U`, `mapList` recibe una lista de `T` y una
función de `T` en `U`, y describe una lista de `U`. Las letras entre `<` y `>` son huecos para
tipos, como el de `Grid<T>`: con la lista de lluvias, `T` y `U` son `number`; con una lista de
semanas y una función que da la etiqueta, `T` es una semana y `U` es `string`. Ahora
`mapList(rain, (days) => 7 - days)` describe `[6, 4, 5, 7]`.

TypeScript ya trae este recorrido, como método de toda lista. Se llama `map` (“aplicar a cada
uno”), y `rain.map((days) => 7 - days)` describe lo mismo. **`map` no es magia: es el `for … of`
de `mapList`, escrito por otro, con una función de parámetro.**

### Quedarse con algunos

La segunda forma es un recorrido que se queda sólo con los elementos que cumplen una condición:

```ts id=filter-a-mano
export function filterList<T>(xs: readonly T[], keep: (x: T) => boolean): T[] {
  const result: T[] = [];
  for (const x of xs) {
    if (keep(x)) {
      result.push(x);
    }
  }
  return result;
}
```

El parámetro `keep` es una función que, para cada elemento, dice si se queda. La lista que
describe conserva el orden y puede ser más corta, incluso vacía. El método se llama `filter`:
`rain.filter((days) => days >= 2)` describe `[3, 2]`.

### Resumir todos

La tercera es el acumulador del capítulo 11, con sus tres decisiones a la vista:

```ts id=reduce-a-mano
export function reduceList<T, A>(xs: readonly T[], update: (acc: A, x: T) => A, initial: A): A {
  let acc = initial;
  for (const x of xs) {
    acc = update(acc, x);
  }
  return acc;
}
```

Dónde empieza: `initial`. Cómo se actualiza: `update`, que recibe lo acumulado y el elemento
actual y describe lo acumulado nuevo. Cuándo se lee: al terminar. Para la suma,
`reduceList(rain, (sum, days) => sum + days, 0)` describe 6. El método se llama `reduce`, y recibe
primero la función y después el valor inicial: `rain.reduce((sum, days) => sum + days, 0)`.

> **Leer con atención.** `map`, `filter` y `reduce` son **recorridos con nombre**. `map`
> transforma cada elemento y describe una lista del mismo largo. `filter` se queda con los que
> cumplen una condición, en orden. `reduce` resume todos con un acumulador: un valor inicial y
> una función que lo actualiza con cada elemento. Ninguno de los tres modifica la lista sobre la
> que se usa.

¿Para qué sirve tener nombres, si el `for … of` hacía lo mismo? Para leer. Cuando ves un `for`
con un `push` adentro de un `if`, tenés que leer el cuerpo entero para descubrir que es un filtro.
Cuando ves `filter`, ya sabés tres cosas antes de leer la condición: que el resultado es una
lista, que sus elementos son algunos de los originales, y que están en el mismo orden. **El
nombre del recorrido es un contrato que no hace falta verificar línea por línea.** Lo que queda
por revisar es lo único propio del problema: la función que le pasaste.

## 15.6. Buscar y preguntar

El capítulo 10 tenía, además, recorridos de búsqueda: los que terminan apenas encuentran lo que
buscan. Sobre listas también tienen nombre. El primero describe el primer elemento que cumple una
condición:

```ts id=find-a-mano
export function findFirst<T>(xs: readonly T[], wanted: (x: T) => boolean): T | undefined {
  for (const x of xs) {
    if (wanted(x)) {
      return x;
    }
  }
  return undefined;
}
```

El `return` adentro del ciclo corta el recorrido en el primero que sirve. Y conviene mirar el tipo:
`T | undefined`. En el capítulo 10, buscar algo que no estaba terminaba en una falla, y hubo que
escribir la precondición con `requires`. Acá la búsqueda no falla: si no encuentra nada, lo dice
en el valor que describe, y el tipo obliga a quien la usa a atender ese caso. El método se llama
`find`. Su pariente `findIndex` describe la posición en lugar del elemento, y `-1` si no está.

Muchas veces no importa *cuál*, sino *si hay*. `some` describe si **alguno** cumple la condición
y `every`, si la cumplen **todos**. Son los acumuladores booleanos del capítulo 11, con nombre:
`rain.some((days) => days === 0)` describe `true`, porque la cuarta semana no llovió, y
`rain.every((days) => days < 7)`, también `true`.

```prediccion
pregunta: Si `none` es una lista vacía de números, ¿qué describen `none.some((x) => x > 0)` y `none.every((x) => x > 0)`?
opciones:
  - "false y false"
  - "false y true"
  - "true y true"
  - "Las dos fallan: no hay elementos para preguntar"
correcta: "false y true"
explicacion: |
  `some` es un acumulador que empieza en `false` y se vuelve `true` si encuentra uno que
  cumple: sin elementos, queda en `false`. `every` empieza en `true` y se vuelve `false` si
  encuentra uno que no cumple: sin elementos, queda en `true`. Cada uno empieza en el resumen de
  ninguno.
```

Que `every` de la lista vacía sea `true` sorprende la primera vez, pero es lo único coherente: “todos
los elementos de la lista vacía son positivos” no tiene ningún contraejemplo. Y tiene
consecuencias. Si “ganar un nivel” es que todas las cajas estén en su lugar, un nivel sin cajas
está ganado. Puede ser lo que querés o no, pero es una decisión, y conviene que esté escrita en un
caso del juez y no escondida en la elección entre `every` y un ciclo.

Para la pregunta más simple de todas, “¿está este valor en la lista?”, está `includes`:
`rain.includes(3)` describe `true`. Funciona bien con números, textos y colores. Con posiciones y
otros registros no hace lo que parece, por lo que viste en el capítulo 13: compara como `===`, y
dos registros con el mismo contenido no son el mismo registro. Para preguntar si una posición
está en una lista, se usa `some` con `samePosition`. El capítulo 16 vuelve sobre esto, porque con
conjuntos y diccionarios es todavía más fácil de pasar por alto.

## 15.7. Listas de registros, y un nivel hecho de listas

Una lista de números perdió algo que la grilla tenía: no sabe a qué semana corresponde cada dato.
Con los registros del capítulo 13, cada elemento puede llevar todo lo que importa. Estos datos
son inventados:

```ts id=semanas
export interface Week {
  readonly label: string;
  readonly rainyDays: number;
  readonly maxTemp: number;
}

export const weeks: readonly Week[] = [
  { label: "W1", rainyDays: 1, maxTemp: 24 },
  { label: "W2", rainyDays: 3, maxTemp: 19 },
  { label: "W3", rainyDays: 2, maxTemp: 21 },
  { label: "W4", rainyDays: 0, maxTemp: 27 },
];
```

Ahora el registro de lluvias tiene también la temperatura, que en el capítulo 12 no tenía dónde
ir. Y los recorridos con nombre se combinan, porque `filter` y `map` describen listas, y a una
lista se le puede volver a aplicar un recorrido:

```ts id=etiquetas-y-total
export function rainyLabels(weeks: readonly Week[]): string[] {
  return weeks.filter((w) => w.rainyDays > 0).map((w) => w.label);
}

export function totalRainyDays(weeks: readonly Week[]): number {
  return weeks.reduce((sum, w) => sum + w.rainyDays, 0);
}
```

```text salida=etiquetas-y-total
rainyLabels(weeks)     ["W1","W2","W3"]
totalRainyDays(weeks)  6
```

<!-- Generado por ejemplos/cap15/listas.test.ts. -->

La primera se lee de izquierda a derecha: de las semanas, las que llovió; de ésas, la etiqueta.
La segunda es la suma de la sección 15.5, sobre otro tipo de elemento. Es la misma línea con
la que empieza el `applyDiscount` del artículo “QuickCheck vs. testing tradicional”
(Sawady O'Connor, 2026), que suma precio por cantidad sobre una lista de registros de un carrito,
con su valor inicial 0. El acumulador es un número
y los elementos son semanas, así que `update` recibe un número y una semana. Si mirás bien la
firma de `reduceList`, ésa es la razón de que tenga dos huecos de tipo, `T` y `A`, y no uno.

> **A mano.** Tres funciones sobre la lista de semanas: los días sin lluvia en total, las
> etiquetas de las semanas más calurosas que una temperatura, y la semana más fría, con su empate
> y su lista vacía.

```ejercicio ruta=cap15-listas/01-semanas
```

### Coordenadas por clase de objeto

Las listas no sirven sólo para datos que vienen en orden, como las semanas. También sirven para
describir un mundo. Un juego como el Sokoban permite ver algo que vale la pena
mirar: el nivel no tiene por qué guardarse celda por celda, como una grilla, sino como **una lista de
coordenadas por cada clase de objeto**. Una lista con las paredes, otra con las cajas, otra con
los destinos, y la posición del jugador. Escrito en TypeScript, con código nuevo:

```ts id=nivel
export interface Level {
  readonly width: number;
  readonly height: number;
  readonly walls: readonly Position[];
  readonly boxes: readonly Position[];
  readonly targets: readonly Position[];
  readonly player: Position;
}

export const level: Level = {
  width: 5,
  height: 3,
  walls: [{ x: 2, y: 0 }, { x: 2, y: 2 }],
  boxes: [{ x: 1, y: 1 }, { x: 3, y: 1 }],
  targets: [{ x: 3, y: 1 }, { x: 4, y: 2 }],
  player: { x: 0, y: 1 },
};
```

Con esta representación, las preguntas del juego se vuelven recorridos con nombre. ¿Hay algo en
esta posición? Es preguntar si está en una lista:

```ts id=libre
/** Whether `p` is one of the positions of the list. */
export function isIn(ps: readonly Position[], p: Position): boolean {
  return ps.some((q) => samePosition(q, p));
}

/** Whether the player or a box could step onto `p`: there's no wall and no box there. */
export function isFree(level: Level, p: Position): boolean {
  return !isIn(level.walls, p) && !isIn(level.boxes, p);
}
```

Un error frecuente al empezar es complicar justamente esta pregunta: escribir un recorrido
entero, con índices y una variable, para algo que se puede decir en una sola línea. En TypeScript
es una sola línea, la de `isIn`, y tiene un nombre que
dice lo que pregunta.

Para mirar el nivel, se lo convierte en una grilla de símbolos con las funciones del capítulo 13.
Usamos los símbolos con que se suelen escribir los niveles de Sokoban en texto: `#` para una pared,
`$` para una caja, `.` para un destino y `*` para una caja sobre un destino (JSoko, s. f.).
El jugador es el cursor, `@`, que en esa notación también es el jugador:

```ts id=dibujar-nivel
/** The symbol of position `p`: # wall, $ box, . target, * box on a target. */
function symbolAt(level: Level, p: Position): string {
  if (isIn(level.walls, p)) return "#";
  const box = isIn(level.boxes, p);
  const target = isIn(level.targets, p);
  if (box && target) return "*";
  if (box) return "$";
  if (target) return ".";
  return "";
}

/** The level as text: a grid of symbols, with the cursor where the player stands. */
export function drawLevel(level: Level): string {
  const empty = gridOf(level.width, level.height, "");
  const symbols = map(empty, (_, p) => symbolAt(level, p));
  return gridToText(withCursor(symbols, level.player), (s) => s);
}
```

```text salida=nivel-en-listas
  +---+---+---+---+---+
2 |   |   | # |   | . |
1 | @ | $ |   | * |   |
0 |   |   | # |   |   |
  +---+---+---+---+---+
    0   1   2   3   4
```

<!-- Generado por ejemplos/cap15/listas.test.ts. -->

Podés observar que hay dos descripciones del mismo nivel: la de las listas y la de la grilla de
símbolos. No tienen las mismas virtudes. En las listas, “¿dónde están las cajas?” ya está
respondido: es `level.boxes`. En la grilla, hay que recorrer todas las celdas para saberlo. Al
revés, “¿qué hay en (3, 1)?” en la grilla es una sola lectura, y en las listas son tres recorridos.
**Una representación no es mejor que otra en general: es mejor para ciertas preguntas.** El capítulo
16 convierte esa observación en un método para elegir.

## 15.8. Lo que un agente hace con tus listas

Un agente escribe recorridos sobre listas con soltura, y muchas veces con `map`, `filter` y
`reduce`. Eso es una buena noticia, por lo que dijimos en la sección 15.5: los nombres se revisan
rápido. Pero hay tres errores que conviene buscar cada vez, porque los tres compilan.

### Modificar la lista que te dieron

Supongamos que le pedimos a un agente “el valor del medio de la lista, una vez ordenada”, sin
decirle nada más. Una respuesta razonable, que compila y describe el valor correcto, es ésta:

```ts id=mitad-del-agente
/** The middle value of the list, once sorted. (An agent's version: it sorts the list it receives.) */
export function middleValue(rain: number[]): number {
  rain.sort((a, b) => a - b);
  return rain[Math.floor(rain.length / 2)];
}
```

Hace algo que no se le pidió: `sort` **ordena la lista sobre
la que se usa**, en el lugar, y la lista era la de quien llamó a la función.

```text salida=mitad-muta
rain before        [1,3,2,0]
middleValue(rain)  2
rain after         [0,1,2,3]
```

<!-- Generado por ejemplos/cap15/listas.test.ts. -->

Lo que eran las semanas 1 a 4, en orden, ahora es otra cosa. Nadie se va a enterar en esta
función: se van a enterar en otra, más tarde, que lea `rain` creyendo que la tercera semana es la
tercera. Es el contrato roto del capítulo 12, que no se nota donde se rompe sino donde alguien
confió en él. Con `readonly` en el parámetro, el compilador no lo deja pasar:

```ts rechazado espera=TS2339
function middleValue(rain: readonly number[]): number {
  rain.sort((a, b) => a - b);
  return rain[Math.floor(rain.length / 2)];
}
```

```text
error TS2339: Property 'sort' does not exist on type 'readonly number[]'.
```

<!-- Verificado por check.sh: el bloque ts rechazado de arriba. -->

La versión que compila ordena una copia: `[...rain].sort((a, b) => a - b)`. Y un detalle más de
`sort`, que los agentes también olvidan: sin la función de comparación, ordena los elementos
**como textos**, carácter por carácter (MDN, s. f.-a):

```text salida=orden-por-defecto
[10, 9, 1].sort()  [1,10,9]
```

<!-- Generado por ejemplos/cap15/listas.test.ts. -->

Como texto, “10” va antes que “9” porque “1” va antes que “9”. Con números, la función
`(a, b) => a - b` no es un adorno.

### Una vuelta de más

Es el `<=` de la sección 15.4. Con `for … of` y los métodos con nombre no puede pasar, pero vuelve
cada vez que hace falta el índice: comparar cada elemento con el siguiente, recorrer dos listas a la
vez. Cuando veas `xs[i + 1]` o `i <= xs.length`, conviene hacer la pregunta del capítulo 10 en voz
alta: ¿qué pasa en la última vuelta? Y recordar que acá la respuesta no va a ser una falla, sino un
`undefined` que sigue de largo.

### `reduce` sin valor inicial

`reduce` acepta que no le des el valor inicial. En ese caso usa el primer elemento como
acumulador inicial y empieza a recorrer desde el segundo: es el esquema del capítulo 10, que
procesa el primero afuera del ciclo. Y tiene el mismo supuesto: que hay un primero.

```ts
const none: number[] = [];
none.reduce((sum, days) => sum + days);
```

```text salida=reduce-vacia
TypeError: Reduce of empty array with no initial value
```

<!-- Generado por ejemplos/cap15/listas.test.ts. -->

Con la lista vacía no hay primer elemento, y `reduce` termina el programa con un error (MDN,
s. f.-b). El compilador no lo ve, porque no sabe si la lista va a estar vacía. Cuando los
elementos no son del mismo tipo que el acumulador, en cambio, sí lo ve, porque sin valor inicial
el acumulador tiene que ser un elemento:

```ts rechazado espera=TS2322,TS2365
interface Week {
  readonly label: string;
  readonly rainyDays: number;
}

function totalRainyDays(weeks: readonly Week[]): number {
  return weeks.reduce((sum, w) => sum + w.rainyDays);
}
```

```text
error TS2322: Type 'Week' is not assignable to type 'number'.
error TS2365: Operator '+' cannot be applied to types 'Week' and 'number'.
```

<!-- Verificado por check.sh: el bloque ts rechazado de arriba. -->

El primer mensaje dice que lo que describe el `reduce` es una semana, y la función prometía un
número. El segundo, que no se puede sumar una semana y un número. Los dos dicen lo mismo: sin
valor inicial, `sum` es una semana.

**El valor inicial de un acumulador es el resumen de la lista vacía, y escribirlo es decidir qué
vale.** Para la suma es 0. Para el mayor no hay ninguno que sirva, y lo honesto es lo que hace
`find`: describir `undefined`, o declarar con `requires` que la lista no puede estar vacía. Un
agente que escribe `reduce` sin valor inicial no tomó esa decisión: la esquivó, y la lista vacía
la va a tomar por él.

## 15.9. Los tres momentos de este capítulo

> **A mano.** Las tres funciones sobre semanas de la sección 15.7, si todavía no las hiciste.
> Te proponemos escribir al menos una con `for … of` y con un método, y comparar cuál se lee mejor.

> **Revisar al agente.** El ranking de lluvia: las semanas de la más lluviosa a la más seca. El
> agente dice que lo probó con las cuatro semanas del capítulo, y es verdad. Antes de juzgarlo,
> conviene contar las promesas del pedido y buscar la línea que cumple cada una.

```agente ruta=cap15-listas/02-ranking
```

El agente cumplió el orden y el empate (`sort` es estable desde ES2019: los elementos que comparan
igual mantienen su orden; MDN, s. f.-a), y se olvidó de la tercera promesa. Ordenó la lista que
recibió. Vale la pena notar que la firma del pedido no tenía `readonly`: si la hubiera tenido, el
compilador habría rechazado esta versión antes de que existiera un juez.

> **Delegar con filtro.** `won(level)`, sobre el nivel hecho de listas: cada caja sobre un destino.
> La tarea es escribir tu juez en papel antes de ver el programa. El pedido tiene cuatro frases, y
> cada una es una decisión.

```ejercicio ruta=cap15-listas/03-gane
```

```agente ruta=cap15-listas/03-gane
```

El agente escribió “cada destino tiene una caja” en lugar de “cada caja está sobre un destino”.
En un nivel con tantas cajas como destinos, son la misma condición; el agente lo probó en niveles
así y funcionó. Las dos lecturas se separan en los casos que el pedido nombraba: un destino de
sobra, y un nivel sin cajas. **Un juez distingue dos lecturas de un pedido sólo si tiene un caso
donde dan distinto**, y esos casos suelen ser los que el pedido dice en voz baja.

## Ejercitación

1. **Índices.** Para `const xs = ["a", "b", "c"]`, ¿qué describe cada expresión y cuál es su
   tipo según el compilador? `xs[0]`, `xs[2]`, `xs[3]`, `xs.at(-1)`, `xs.at(3)`, `xs.length`,
   `xs[xs.length - 1]`.

2. **De `for` a nombre.** Para cada recorrido, se pide decir si es un `map`, un `filter`, un
   `reduce`, un `find`, un `some`, un `every` o ninguno, y reescribirlo con el método si
   corresponde: (a) un `for … of` que hace `push` de `w.label` para cada semana; (b) un `for … of`
   que devuelve `true` apenas encuentra una semana con 7 días de lluvia y `false` al final; (c) un
   `for` que suma los índices de las semanas sin lluvia.

3. **El resumen de ninguno.** Para cada acumulador, la tarea es indicar su valor inicial, o explicar
   por qué no tiene uno: la suma, el producto, el mayor, la cantidad de elementos, “¿todos son
   pares?”, “¿alguno es negativo?”, la lista de los elementos al revés.

4. **El mayor de nada.** `Math.max(...rain)` describe el mayor de `rain`. Te proponemos averiguar
   qué describe `Math.max()` sin argumentos, y por qué tiene sentido como valor inicial de un
   acumulador del mayor. ¿Lo usarías para una lista que puede estar vacía? ¿Qué le dirías al que
   llama?

5. **Dos representaciones.** Para el nivel de la sección 15.7, se pide anotar cuántos recorridos de
   lista hacen falta, en el peor caso, para responder cada pregunta: ¿dónde está el jugador?, ¿qué
   hay en (4, 2)?, ¿cuántas cajas hay?, ¿está ganado? Lo mismo para una grilla de símbolos de 5 por
   3. ¿Cuál conviene para cada pregunta?

6. **Mover una caja.** La tarea es escribir `moveBox(level, from, to): Level`, que describe el mismo
   nivel con la caja de `from` en `to`, usando `map` sobre `level.boxes`. ¿Qué precondiciones tiene?
   ¿Qué pasa con tu versión si `from` no tiene caja?

7. **Pedirlo bien.** Para empezar, podés pedirle a un agente “una función que devuelva las semanas
   ordenadas por temperatura”. Después, conviene mirar qué firma eligió: ¿el parámetro tiene
   `readonly`? ¿Usó `sort` sobre la lista que recibió? El paso final es escribir el pedido que
   hubieras querido, con la firma, y volver a pedírselo.

8. **Para discutir.** “`reduce` es más difícil de leer que un `for`, así que conviene no usarlo.”
   ¿En qué casos estás de acuerdo? ¿En qué casos el nombre del recorrido ayuda a revisar, y en
   cuáles esconde lo que importa?

## Lo que el agente no decide por vos

Qué vale el resumen de la lista vacía, y de quién es la lista. Un agente va a elegir el recorrido
con nombre que corresponda casi siempre, y lo va a escribir bien para las listas de su ejemplo,
que casi nunca están vacías. Si el mayor de ninguno es `undefined` o una falla, si un nivel sin
cajas está ganado, si la lista que recibió se puede tocar: son decisiones del contrato, y el lugar
para tomarlas es la firma (con `readonly` y con `| undefined`) y un caso del juez con la lista
vacía. Si no las tomás vos, las toma el primer `reduce` sin valor inicial.

## Referencias

- **MDN Web Docs (s. f.-a).** *Array.prototype.sort()*. Mozilla.
  https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort
- **MDN Web Docs (s. f.-b).** *Array.prototype.reduce()*. Mozilla.
  https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reduce
- **Microsoft (2020).** *Announcing TypeScript 4.1*. TypeScript blog (sección “Checked Indexed
  Accesses (`--noUncheckedIndexedAccess`)”).
  https://devblogs.microsoft.com/typescript/announcing-typescript-4-1/
- **Sawady O'Connor, F. (2026).** “QuickCheck vs. testing tradicional como arnés determinista en la
  era de GenAI”. blog.ragnagrok.com.
  <https://blog.ragnagrok.com/es/2026-04-23-quickcheck-vs-testing-tradicional>
- **JSoko (s. f.).** *Level format*. https://jsokoapplet.sourceforge.io/sokoban/level-format.html
