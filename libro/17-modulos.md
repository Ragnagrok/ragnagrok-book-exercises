---
capitulo: 17
titulo: "Módulos, interfaces y ocultamiento"
parte: "III · Modelar información"
bajada: "Un programa que ya no entra en un archivo se parte en módulos. Qué se exporta y qué no, la interfaz frente a la implementación, esconder lo que puede cambiar, y por qué con agentes lo que se revisa es una interfaz chica y bien nombrada."
estado: borrador
publicar: true
---

# 17. Módulos, interfaces y ocultamiento

La huerta de los capítulos 13 y 14 empezó como un par de tipos y unas funciones sueltas. Ahora
tiene reglas: sólo se siembra en tierra vacía, una planta crece una noche si la regaron ese día y
sólo se cosecha lo que está listo. Este capítulo pone esas reglas en un **módulo**, un archivo que
decide qué muestra y qué guarda para sí. Al terminarlo vas a poder partir un programa en archivos
con `export` e `import`, distinguir la interfaz de un módulo de su implementación, esconder la
representación de tus datos para que el resto del programa no pueda romper sus reglas, y revisar
lo que escribe un agente empezando por lo único que de verdad hace falta revisar con cuidado: lo
que exporta.

## 17.1. Un archivo que habla con otro

Hasta ahora cada programa del libro vivía en un solo archivo. Un archivo de TypeScript, en
realidad, ya es un **módulo**: un espacio de nombres propio. Lo que se declara adentro existe
sólo adentro, salvo que se lo marque con `export`. Y otro archivo puede usar lo exportado si lo
pide con `import`.

Este es un programa que usa la huerta desde afuera. Vive en `main.ts`, y la huerta en
`garden.ts`, en la misma carpeta:

```ts id=main
import { emptyGarden, height, nextDay, sow, water, width, type Garden } from "./garden.ts";

/** Waters every plot of the garden. */
function waterAll(garden: Garden): Garden {
  let result = garden;
  for (let y = 0; y < height(garden); y++) {
    for (let x = 0; x < width(garden); x++) {
      result = water(result, { x: x, y: y });
    }
  }
  return result;
}

/** The chapter's garden: four plants, watered every day for three days. */
export function threeDays(): Garden {
  let garden = emptyGarden(4, 3);
  garden = sow(garden, { x: 0, y: 2 }, "lettuce");
  garden = sow(garden, { x: 1, y: 2 }, "lettuce");
  garden = sow(garden, { x: 3, y: 1 }, "tomato");
  garden = sow(garden, { x: 2, y: 0 }, "carrot");
  for (let day = 0; day < 3; day++) {
    garden = nextDay(waterAll(garden));
  }
  return garden;
}
```

La primera línea dice qué nombres trae y de dónde. `"./garden.ts"` es una ruta: el archivo
`garden.ts` de la carpeta actual. El `type` delante de `Garden` avisa que ese nombre es un tipo,
que sirve para que el compilador chequee y desaparece cuando el programa corre. Y `threeDays`
lleva `export` porque otro archivo (el test que genera la salida de abajo) la necesita. `waterAll`
no lo lleva: es una subtarea de este archivo y de nadie más.

Así queda la huerta después de tres días, con el canasto todavía vacío:

```text salida=tres-dias
  +-----+-----+-----+-----+
2 | L3  | L3  | .   | .   |
1 | .   | .   | .   | T3  |
0 | @ . | .   | C3  | .   |
  +-----+-----+-----+-----+
    0     1     2     3
basket: 0
```
<!-- Generado por ejemplos/cap17/modulos.test.ts. -->

Cada parcela muestra la letra del cultivo y sus días. El `@` es el cursor que toda grilla de Rune
tiene; la huerta no lo usa, y se queda en la esquina.

> **Leer con atención.** Un **módulo** es una parte de un programa que agrupa definiciones
> relacionadas y decide cuáles ofrece al resto. En TypeScript cada archivo es un módulo: lo que
> lleva `export` se puede usar desde otro archivo con `import`, y lo demás queda adentro.

Vale la pena notar qué *no* hace `main.ts`. No sabe cómo se guarda una parcela, no sabe cuántos días
necesita una lechuga y no toca ninguna grilla. Pide cosas por su nombre: sembrar, regar, pasar la
noche. **Todo lo que `main.ts` sabe de la huerta está en esa primera línea.**

## 17.2. Interfaz e implementación

Este es `garden.ts` entero. No hace falta leerlo de corrido: conviene mirar primero qué lleva
`export`. Las piezas son conocidas: `Plot` es la variante del capítulo 14, sin el camino de piedras
para que el módulo sea corto, y la huerta deja de ser una `Grid<Plot>` suelta para ser un registro,
`Garden`, que además de la grilla lleva el canasto con lo cosechado.

```ts id=garden
import { at, gridOf, gridToText, inside, map, positions, requires, update, type Grid, type Position } from "rune";

/** What can be sown. */
export type Crop = "lettuce" | "tomato" | "carrot";

/** One square of the bed. Not exported: outside this file nobody knows plots exist. */
type Plot =
  | { readonly kind: "empty" }
  | { readonly kind: "growing"; readonly crop: Crop; readonly days: number; readonly watered: boolean };

/** A garden. Make one with `emptyGarden` and change it only with this module's functions. */
export interface Garden {
  readonly plots: Grid<Plot>;
  /** How many plants have been harvested so far. */
  readonly basket: number;
}

const empty: Plot = { kind: "empty" };

/** A `width` by `height` garden with nothing sown and an empty basket. */
export function emptyGarden(width: number, height: number): Garden {
  return { plots: gridOf(width, height, empty), basket: 0 };
}

/** How many columns the garden has. */
export function width(garden: Garden): number {
  return garden.plots.width;
}

/** How many rows the garden has. */
export function height(garden: Garden): number {
  return garden.plots.height;
}

function plotAt(garden: Garden, p: Position): Plot {
  requires(inside(garden.plots, p), `(${p.x}, ${p.y}) is outside the garden`);
  return at(garden.plots, p);
}

function daysToHarvest(crop: Crop): number {
  switch (crop) {
    case "lettuce":
      return 3;
    case "carrot":
      return 4;
    case "tomato":
      return 5;
  }
}

function isReady(plot: Plot): boolean {
  return plot.kind === "growing" && plot.days >= daysToHarvest(plot.crop);
}

/** Sows `crop` at `p`. Precondition: `p` is in the garden and nothing is sown there. */
export function sow(garden: Garden, p: Position, crop: Crop): Garden {
  requires(plotAt(garden, p).kind === "empty", `(${p.x}, ${p.y}) is already sown`);
  const sown: Plot = { kind: "growing", crop: crop, days: 0, watered: false };
  return { plots: update(garden.plots, p, () => sown), basket: garden.basket };
}

/** Waters the plant at `p`; watering bare soil does nothing. Precondition: `p` is in the garden. */
export function water(garden: Garden, p: Position): Garden {
  const plot = plotAt(garden, p);
  if (plot.kind === "empty") {
    return garden;
  }
  return { plots: update(garden.plots, p, () => ({ ...plot, watered: true })), basket: garden.basket };
}

/** The next morning: every watered plant grows one day, and everything is dry again. */
export function nextDay(garden: Garden): Garden {
  const plots = map(garden.plots, (plot): Plot => {
    if (plot.kind === "empty") {
      return plot;
    }
    return { ...plot, days: plot.watered ? plot.days + 1 : plot.days, watered: false };
  });
  return { plots: plots, basket: garden.basket };
}

/** Whether the plant at `p` can be harvested. Precondition: `p` is in the garden. */
export function isReadyAt(garden: Garden, p: Position): boolean {
  return isReady(plotAt(garden, p));
}

/** Harvests the plant at `p` into the basket. Precondition: `isReadyAt(garden, p)`. */
export function harvest(garden: Garden, p: Position): Garden {
  requires(isReadyAt(garden, p), `nothing ready to harvest at (${p.x}, ${p.y})`);
  return { plots: update(garden.plots, p, () => empty), basket: garden.basket + 1 };
}

/** How many plants are ready to harvest. */
export function readyCount(garden: Garden): number {
  return positions(garden.plots).filter((p) => isReadyAt(garden, p)).length;
}

/** How many plants are in the basket. */
export function harvested(garden: Garden): number {
  return garden.basket;
}

function letter(crop: Crop): string {
  switch (crop) {
    case "lettuce":
      return "L";
    case "tomato":
      return "T";
    case "carrot":
      return "C";
  }
}

/** The garden as text: "." for bare soil; a crop's letter, its days and "~" if it's watered. */
export function draw(garden: Garden): string {
  return gridToText(garden.plots, (plot) => {
    if (plot.kind === "empty") {
      return ".";
    }
    return `${letter(plot.crop)}${plot.days}${plot.watered ? "~" : ""}`;
  });
}
```

Hay dos tipos exportados (`Crop` y `Garden`) y once funciones exportadas. Eso, con los contratos
de sus comentarios, es la **interfaz** del módulo. El resto es su **implementación**: el tipo
`Plot`, la constante `empty`, cuántos días necesita cada cultivo, cómo se dibuja una letra, y el
cuerpo de cada función.

> **Leer con atención.** La **interfaz** de un módulo es lo que ofrece al resto: los nombres que
> exporta, sus tipos y lo que promete cada uno (su contrato). La **implementación** es todo lo
> demás. Quien usa un módulo depende de su interfaz; quien lo escribe puede cambiar la
> implementación sin avisarle a nadie, mientras la interfaz siga cumpliéndose.

Lo que no se exporta no existe afuera, y el compilador lo hace cumplir. Si otro archivo intenta
usar `daysToHarvest`, que es una buena función pero no es de la interfaz:

```ts id=imports-a-helper
import { daysToHarvest } from "../garden.ts";

export const tomatoDays: number = daysToHarvest("tomato");
```

```text
error TS2459: Module '"../garden.ts"' declares 'daysToHarvest' locally, but it is not exported.
```

<!-- Verificado por ejemplos/cap17/rechazados/imports-a-helper.ts (check.sh). -->

El mensaje dice exactamente lo que pasa: la función existe, pero es local. Para usarla desde afuera
alguien tendría que decidir exportarla, y esa decisión cambia la interfaz.

### Un tipo que se conoce por sus operaciones

`Garden` es un caso especial de todo esto, y tiene nombre. Quien usa el módulo sabe que hay
huertas, sabe cómo hacer una (`emptyGarden`) y qué se le puede hacer después; lo que no necesita
saber es cómo están hechas por dentro. Un tipo así se conoce por sus operaciones, no por su
representación.

> **Leer con atención.** Un **tipo abstracto de datos** es un tipo que se usa sólo a través de un
> conjunto de operaciones con su contrato. La representación (con qué datos se arma cada valor)
> queda del lado de la implementación, y se puede cambiar sin que quien lo usa se entere.

La grilla de Rune es otro: desde el capítulo 5 se usa con `emptyGrid`, `run`, `toText` y las
preguntas del cursor, sin saber cómo guarda las marcas. La sección 17.5 muestra hasta dónde
TypeScript ayuda a esconder la representación de `Garden` y dónde deja una rendija.

### Tres papeles

Una misma persona puede tener distintos papeles frente a un módulo. Está quien **usa** el módulo, que sólo puede pedir
lo que la interfaz ofrece; quien lo **diseña**, que decide qué ofrece y qué promete cada cosa; y
quien lo **implementa**, que escribe cómo se cumple esa promesa. El diseño es el más difícil de los
tres, porque es el que decide de qué va a poder depender todo lo demás.

Con agentes estos papeles se reparten de una manera nueva. El agente implementa con mucha soltura.
Otro agente, mañana, va a usar el módulo, y va a usar *todo* lo que encuentre. El papel que no
conviene soltar es el del medio. **La interfaz es la parte de un módulo que diseñás vos, aunque el
cuerpo lo escriba otro.**

## 17.3. Las reglas viven en un solo lugar

Para ver qué compra una interfaz, conviene mirar una huerta sin ella. Le pedimos a un agente el
mismo módulo, sin decirle qué exportar. Escribió un archivo prolijo, que exporta todas sus piezas
para que “cada parte se pueda reusar”:

| Exporta | Qué hace | Qué regla deja en manos de quien llama |
|---|---|---|
| `Plot`, `empty` | El tipo de una parcela y la parcela vacía | Ninguna: es la representación |
| `isInside`, `plotAt` | Preguntar si una posición está y qué hay ahí | Mirar que esté adentro antes de preguntar |
| `setPlot` | Poner cualquier parcela en cualquier lugar | Sembrar sólo en tierra vacía; que los días sean de verdad |
| `daysToHarvest`, `isReady` | Cuántos días necesita un cultivo; si una parcela está lista | — |
| `harvestAt` | Vaciar una parcela y sumar uno al canasto | Cosechar sólo lo que está listo |
| `nextDay`, `letter`, `draw` | Pasar la noche, la letra de un cultivo, el dibujo | — |

No tiene errores, en el sentido de los capítulos anteriores: cada función hace lo que dice. El
comentario de `harvestAt` incluso avisa: “Precondition: the plot is ready (not checked here)”. La
regla está escrita. Lo que pasa es que está escrita **para que la cumpla otro**.

Después le pedimos a un segundo agente, que no escribió la huerta, una función para cosechar una
fila entera. Esto es lo que escribió:

```ts id=shallow-harvest-row
import { harvestAt, plotAt, type Garden } from "./garden.ts";

/** Harvests every plant of row `y` that is ready. */
export function harvestRow(garden: Garden, y: number): Garden {
  let result = garden;
  for (let x = 0; x < garden.plots.width; x++) {
    if (plotAt(result, { x: x, y: y }).kind === "growing") {
      result = harvestAt(result, { x: x, y: y });
    }
  }
  return result;
}
```

```prediccion
pregunta: Sobre la huerta de los tres días, ¿qué hace `harvestRow(garden, 0)` del segundo agente?
opciones:
  - "Nada: en la fila 0 no hay nada listo"
  - "Cosecha la zanahoria, que tiene 3 días y necesita 4, y el canasto queda en 1"
  - "Falla: la zanahoria no está lista y `harvestAt` lo avisa"
  - "Cosecha la zanahoria y las dos lechugas"
correcta: "Cosecha la zanahoria, que tiene 3 días y necesita 4, y el canasto queda en 1"
explicacion: |
  El comentario dice “that is ready”, pero el `if` pregunta otra cosa: si hay algo sembrado.
  `harvestAt` no chequea su precondición, así que no hay quien lo frene.
  Las lechugas están en la fila 2, no en la 0.
```

Corrido sobre la huerta de los tres días:

```text salida=fila-superficial
  +-----+-----+-----+-----+
2 | L3  | L3  | .   | .   |
1 | .   | .   | .   | T3  |
0 | @ . | .   | .   | .   |
  +-----+-----+-----+-----+
    0     1     2     3
basket: 1
```
<!-- Generado por ejemplos/cap17/modulos.test.ts, con el módulo superficial. -->

Una zanahoria verde en el canasto, sin una sola falla. El segundo agente se equivocó, claro. Pero
veamos dónde estaba la regla que rompió: en un comentario de otro archivo, escrito por otro agente,
que había que leer y acordarse de cumplir. Con este diseño, **cada lugar del programa que cosecha
es un lugar donde la regla puede olvidarse**. Y la cantidad de esos lugares crece con el programa.

Ahora el mismo pedido, sobre la huerta de la sección 17.2:

```ts id=harvest-row
import { harvest, isReadyAt, type Garden } from "./garden.ts";

/** Harvests every plant of row `y` that is ready. */
export function harvestRow(garden: Garden, y: number): Garden {
  let result = garden;
  for (let x = 0; x < garden.plots.width; x++) {
    if (isReadyAt(result, { x: x, y: y })) {
      result = harvest(result, { x: x, y: y });
    }
  }
  return result;
}
```

```text salida=fila-profunda
  +-----+-----+-----+-----+
2 | L3  | L3  | .   | .   |
1 | .   | .   | .   | T3  |
0 | @ . | .   | C3  | .   |
  +-----+-----+-----+-----+
    0     1     2     3
basket: 0
```
<!-- Generado por ejemplos/cap17/modulos.test.ts. -->

La zanahoria sigue en su lugar. Y si este agente se hubiera olvidado del `if`, tampoco habría
pasado nada grave: `harvest` habría fallado con `nothing ready to harvest at (2, 0)`, un motivo
que se entiende sin abrir `garden.ts`. Desde afuera no hay ninguna manera de cosechar algo verde
usando la interfaz. No porque quien llama sea cuidadoso, sino porque no hay ninguna función que lo
haga.

> **Leer con atención.** Una **barrera de abstracción** es el borde entre quien usa un módulo y
> su implementación. Si las reglas de los datos se cumplen adentro de la barrera, en las funciones
> que el módulo exporta, el resto del programa no las puede romper usando la interfaz, por más
> que se equivoque.

La diferencia entre las dos huertas no es la cantidad de funciones: cada una exporta once valores.
Es **dónde quedaron las reglas**. En la primera, repartidas entre todos los que llaman. En la
segunda, en `sow`, `water`, `nextDay` y `harvest`, cuatro funciones de un solo archivo.

## 17.4. Esconder lo que puede cambiar

En 1972, David Parnas publicó un artículo que todavía se lee en las carreras de informática.
Comparaba dos maneras de partir en módulos un mismo programa. La primera seguía los pasos del
proceso, una etapa por módulo, que es lo que a casi todos se nos ocurre primero. La segunda partía
de otra pregunta: qué decisiones de diseño son difíciles o pueden cambiar. Cada módulo escondía una
de esas decisiones detrás de su interfaz. Las dos versiones funcionaban. La diferencia aparecía al
imaginar cambios: en la primera, varios cambios razonables obligaban a tocar muchos módulos; en la
segunda, casi siempre uno solo. A ese criterio se lo llama **ocultamiento de información** (Parnas,
1972).

En la huerta hay una decisión así: cómo se guardan las parcelas. Una grilla con una parcela por
celda es lo más directo. Pero en una huerta grande con pocas plantas casi toda la grilla es
tierra vacía, y quizás convenga guardar sólo lo sembrado, en un `Map` por posición, como en el
capítulo 16. Esta es la otra representación, sin las funciones, que se reescriben por dentro con
los mismos nombres y los mismos contratos:

```ts id=garden-map-rep
/** A sown plot. */
interface Plant {
  readonly crop: Crop;
  readonly days: number;
  readonly watered: boolean;
}

/** A garden. Make one with `emptyGarden` and change it only with this module's functions. */
export interface Garden {
  readonly width: number;
  readonly height: number;
  /** The sown plots, by `key(p)`. A position that isn't here is bare soil. */
  readonly plants: ReadonlyMap<string, Plant>;
  readonly basket: number;
}

function key(p: Position): string {
  return `${p.x},${p.y}`;
}
```

Un detalle de esta representación le da la razón a Parnas por el lado menos esperado. En la
huerta con grilla, el tipo `Plot` tenía un caso `"empty"`. Acá no hace falta: una posición que no
está en el mapa *es* tierra vacía. Una regla que la primera representación tenía que cuidar (que
una parcela vacía no tenga días ni riego) en ésta ni siquiera se puede escribir.

Lo que importa es qué pasa afuera. El test del capítulo cuenta una misma historia con los dos
módulos: siembra, riega, pasa noches, cosecha, intenta cosas que no se pueden y anota todo lo que
un usuario de la interfaz puede observar. Las dos listas son iguales. Y la huerta de `main.ts`,
armada con el otro módulo, se dibuja exactamente igual.

Bueno, casi todo lo de afuera. Ésta es la `harvestRow` de la sección anterior, la correcta, sin
ningún cambio salvo el `import`:

```ts id=harvest-row-on-map
import { harvest, isReadyAt, type Garden } from "../garden-map.ts";

/** Harvests every plant of row `y` that is ready. */
export function harvestRow(garden: Garden, y: number): Garden {
  let result = garden;
  for (let x = 0; x < garden.plots.width; x++) {
    if (isReadyAt(result, { x: x, y: y })) {
      result = harvest(result, { x: x, y: y });
    }
  }
  return result;
}
```

```text
error TS2339: Property 'plots' does not exist on type 'Garden'.
```

<!-- Verificado por ejemplos/cap17/rechazados/harvest-row-on-map.ts (check.sh). -->

Veamos la condición del `for`: `garden.plots.width`. La interfaz tenía `width(garden)` para eso,
pero el campo estaba ahí, a la vista, y el agente lo usó. No era un error: funcionaba. Era una
dependencia de algo que nadie había prometido. El día que la representación cambió, se convirtió
en un error.

Este fenómeno tiene nombre en la industria. Hyrum Wright, ingeniero de Google, lo observó tantas
veces que sus colegas lo bautizaron **ley de Hyrum**: con suficientes usuarios, no importa lo que
diga el contrato de una interfaz, todo lo que se pueda observar de un sistema va a terminar
siendo una dependencia de alguien (Winters, Manshreck y Wright, 2020). Con agentes no hace falta
esperar a tener muchos usuarios. **Un agente usa lo que encuentra**: lee el archivo entero, ve el
campo, y si el campo resuelve su problema más rápido que la función, usa el campo.

Por suerte, acá el compilador lo encontró. Es la mejor manera en que puede fallar una dependencia
indebida: en el momento de compilar, con el nombre del campo y la línea. Una dependencia de un
comportamiento (del orden en que se recorren las plantas, por ejemplo) no da ningún error. Sólo
cambia lo que el programa hace.

> **Para reflexionar.** La función `draw` es parte de la interfaz. ¿Su formato exacto (el ancho de
> las celdas, el `~`, el orden de las filas) es una promesa? Si un agente escribe código que lee
> el texto de `draw` para averiguar qué hay en una parcela, ¿de quién es el error cuando el formato
> cambia?

## 17.5. Lo que TypeScript esconde y lo que no

Hay una puerta que la sección 17.3 dejó entornada. El tipo `Plot` no se exporta, y sin embargo
este código compila:

```ts id=forged
/** A garden with a tomato ready to harvest at `p`. */
export function ripeTomatoAt(garden: Garden, p: Position): Garden {
  return {
    plots: update(garden.plots, p, () => ({ kind: "growing", crop: "tomato", days: 5, watered: false })),
    basket: garden.basket,
  };
}
```

Lo escribió un agente, en sus tests, “para no esperar cinco días a que madure un tomate”. Es una
tentación muy razonable. Y produce una huerta que ninguna secuencia de siembras, riegos y noches
puede producir: un tomate maduro en el día cero, que `harvest` acepta sin quejarse.

```text salida=tomate-falso
  +-----+-----+
0 | @ . | T5  |
  +-----+-----+
    0     1
basket: 1
```
<!-- Generado por ejemplos/cap17/modulos.test.ts: el canasto, después de cosechar el tomate falso. -->

¿Cómo compila, si `Plot` es local? Porque en TypeScript los tipos se comparan por su forma, no
por su nombre. `Garden` sí se exporta, y con él la forma de sus campos: un objeto con
`plots` y `basket`, y en `plots` una grilla de cosas con `kind`, `crop`, `days` y `watered`.
Quien conoce la forma puede armar un valor con esa forma, aunque no pueda nombrar el tipo.

**Un módulo de TypeScript esconde nombres, no formas.** Para la mayoría de los usos alcanza: el
camino cómodo, el que aparece en el autocompletado y el que tiene nombre, pasa por la interfaz.
Pero si la representación de un tipo exportado está a la vista, cualquiera la puede leer (como
`harvestRow` leyó `plots.width`) y cualquiera puede fabricar un valor a mano (como
`ripeTomatoAt`).

Hay dos herramientas que cierran esa puerta del todo, y llegan pronto. En el capítulo 18, una clase
con campos privados: un valor que sólo se puede construir con `new` y cuyo contenido no se puede
leer desde afuera. En el capítulo 19, los tipos con marca, que hacen que un valor sólo pueda salir
de una función. Mientras tanto, la puerta entornada se vigila en la revisión, y se vigila fácil:
**un objeto con la forma de `Garden` escrito fuera de `garden.ts` es una señal de alarma**, se
escriba donde se escriba, incluso en los tests.

> **Revisar al agente.** Un test que fabrica el estado que necesita en lugar de llegar a él por la
> interfaz prueba otra cosa: que el módulo hace lo correcto *con un estado que quizás no pueda
> existir*. Si el tomate maduro sólo se consigue regando cinco días, el test que lo necesita
> tiene que regar cinco días. Si eso es muy lento o muy largo, falta una función en la interfaz, y
> esa falta es información para quien la diseña.

## 17.6. Módulos profundos

La comparación entre las dos huertas tiene un nombre más general, y viene de John Ousterhout, en
*A Philosophy of Software Design*. En el artículo “Code is cheap” lo resumí así: hay **módulos
profundos**, que ofrecen una interfaz chica y esconden mucho trabajo detrás, y **módulos
superficiales**, piezas chicas con interfaces que dejan ver sus tripas (Sawady O'Connor, 2026a;
Ousterhout, 2021).

La profundidad no se mide contando funciones. Se mide comparando cuánto tiene que saber quien usa
el módulo con cuánto le resuelve. `harvestAt`, en la huerta superficial, tiene una firma tan
grande como `harvest` y hace menos: vacía una parcela y suma uno. El chequeo, que es la parte
difícil, se lo deja a quien llama. Para usarla bien hay que saber casi todo lo que sabe ella. Es una
función superficial. `harvest` tiene la misma firma y se hace cargo de todo: dónde está la
regla, cuándo falla, qué motivo da. Para usarla alcanza con su contrato.

Hay señales que delatan un módulo superficial, y conviene aprender a verlas en el código de un
agente, que tiende a producirlas:

- **Funciones que pasan de largo**: `plotAt` llama a `at`, y nada más. No esconde nada; agrega un
  nombre.
- **Un “poner cualquier cosa”**: `setPlot` deja escribir cualquier parcela en cualquier lugar. Es
  la representación, exportada con otro nombre.
- **Precondiciones que dicen “not checked here”**: la regla existe, pero la tiene que cumplir el
  resto del programa, en cada lugar.
- **Tipos internos exportados**: `Plot` y `empty` exportados invitan a todos a construir parcelas.

En “Code is cheap” agregaba una razón que con agentes pesa todavía más: para un modelo de
lenguaje, un sistema de módulos superficiales es un problema de contexto. Cada llamada arrastra
detalles que no debería necesitar, y cada cambio toca muchos lugares. Un módulo profundo es
también más barato de *leer*, para una persona y para un agente.

> **Para ampliar.** El capítulo 4 del libro de Ousterhout (“Modules Should Be Deep”) desarrolla la
> idea con ejemplos de sistemas reales, incluida la interfaz de archivos de Unix, que con cinco
> llamadas esconde una cantidad enorme de trabajo. Vale la pena compararla con la huerta
> superficial: ¿cuántas de sus funciones sobrevivirían a la pregunta “qué me esconde esto”?

## 17.7. Incumbencias

Partir en módulos es también decidir qué va con qué. El nombre de esa idea, **separación de
incumbencias** (*separation of concerns*), aparece en un ensayo de Edsger Dijkstra de 1974. Lo que
proponía era una disciplina de pensamiento: estudiar un aspecto de un problema por separado, sin
olvidarse de los otros, pero sabiendo que desde ese aspecto los demás no importan (Dijkstra, 1974).
En un programa, cada aspecto con su propia lógica (las reglas, el dibujo, la entrada y la salida)
tiende a ir en su propio módulo.

En un juego, por ejemplo, los módulos de la lógica no usan nada de los módulos que dibujan en la
pantalla, y eso es lo que permite cambiar uno sin romper el otro. Nuestra huerta tiene la misma estructura en chico. `garden.ts` sabe de reglas.
`main.ts` sabe de qué historia contar. El test sabe cómo mostrarla. Las flechas de los `import` van
en un solo sentido: `main.ts` importa la huerta, y la huerta no importa nada de `main.ts`.

**Si las flechas de los `import` forman un círculo, hay dos incumbencias que se mezclaron.** Es
una regla que se puede chequear sin leer una línea de lógica: alcanza con mirar las primeras
líneas de cada archivo. Y es de las primeras cosas que se rompen cuando un agente “resuelve” un
problema agregando un `import` donde le resulta cómodo.

> **Para reflexionar.** `draw` está adentro de `garden.ts`. ¿Dibujar es una incumbencia de la
> huerta? Pensemos qué pasaría si mañana hiciera falta dibujarla de dos maneras: en texto para un
> agente y con colores para una persona. ¿Dónde pondrías cada una? ¿Qué tendría que exportar la
> huerta para que el dibujo pudiera vivir afuera?

El capítulo 27 vuelve sobre esto con un nombre propio, **núcleo y cáscara**: un núcleo de reglas
puras, como la huerta, y una cáscara que lee teclas, muestra pantallas y habla con el mundo. Es la
misma separación, con la flecha en el mismo sentido.

## 17.8. Revisar una interfaz, no mil líneas

Un agente puede escribir en una tarde más código del que una persona revisa con cuidado en una
semana. En el artículo “No desaparece el control, se concentra” la cuenta era ésta: si cualquier
línea puede romper una regla, revisar cuesta en proporción a las líneas; si las reglas sólo se
pueden cumplir o romper en un conjunto chico de piezas, revisar cuesta en proporción a las piezas
(Sawady O'Connor, 2026b). En seguridad informática esa parte chica de la que depende todo tiene
nombre desde hace décadas: la base de cómputo confiable.

La huerta es un ejemplo mínimo de esa cuenta. Para saber que nadie cosecha algo verde, con el
módulo superficial hay que revisar cada llamada a `harvestAt` y a `setPlot` del programa entero,
hoy y cada vez que alguien agregue una. Con el módulo profundo hay que revisar una función,
`harvest`, una vez, y vigilar una sola cosa en el resto: que nadie fabrique una `Garden` a mano.
**No desaparece el control: se concentra en la interfaz.**

Eso cambia qué se mira primero cuando un agente entrega un módulo:

1. **La lista de exportaciones.** Antes que cualquier cuerpo. Cada nombre exportado es una
   promesa que vas a tener que sostener. ¿Alguno es una pieza interna? ¿Alguno es un “poner
   cualquier cosa”?
2. **Las precondiciones en la barrera.** Cada función que cambia los datos, ¿chequea sus reglas
   adentro, con `requires` y un motivo que se entienda? ¿O dice “not checked here”?
3. **Los tipos exportados y su forma.** ¿Qué campos quedan a la vista? ¿Alguien de afuera los lee?
4. **Los valores fabricados.** ¿Hay objetos con la forma de un tipo del módulo escritos fuera del
   módulo, incluso en los tests?
5. **Las flechas de los `import`.** ¿Van en un solo sentido? ¿El módulo de reglas importa algo de
   la cáscara?
6. **El juez, contra la interfaz.** Los casos del juez usan sólo lo exportado. Un juez que mira
   adentro tiene que cambiar cada vez que cambia la representación, y deja de servir justo cuando
   más hace falta.

El último punto merece una línea más. En el test de la sección 17.4, la historia que se cuenta con
los dos módulos no menciona ni `plots` ni `plants`. Por eso sirve para las dos. **El juez es el
primer usuario de un módulo**, y si lo escribís contra la interfaz, es también el que te deja
aceptar un cambio de representación que escribió otro sin leer cada línea nueva.

## 17.9. Los tres momentos de este capítulo

> **A mano.** El módulo de la huerta con dos huecos: `sow` y `harvest`, las dos puertas donde se
> cuidan las reglas de sembrar y de cosechar. El juez sólo usa la interfaz.

```ejercicio ruta=cap17-modulos/01-sembrar-y-cosechar
```

> **Revisar al agente.** Le pedimos al agente que pasara la huerta a un `Map`, con la misma
> interfaz. Lo probó con la huerta del capítulo y dibuja lo mismo que antes. El juez del libro
> tiene los casos de los ejercicios 01 y 03 tal cual, y uno más. Antes de juzgar, conviene leer la
> única función nueva que no se exporta.

```agente ruta=cap17-modulos/02-la-huerta-en-un-mapa
```

```prediccion
pregunta: El agente escribió `key` como `${p.x}${p.y}`, sin separador. ¿Qué huerta muestra el error?
opciones:
  - "Cualquiera: dos plantas vecinas comparten clave"
  - "Ninguna: cada posición da un texto distinto"
  - "Una de al menos 12 columnas y 11 filas, por ejemplo con (1, 10) y (11, 0), que dan las dos “110”"
  - "Sólo una huerta de una fila"
correcta: "Una de al menos 12 columnas y 11 filas, por ejemplo con (1, 10) y (11, 0), que dan las dos “110”"
explicacion: |
  Mientras las dos coordenadas tengan una sola cifra, cada posición da un texto distinto.
  Hace falta una columna y una fila de dos cifras: (1, 10) y (11, 0) se escriben igual.
  El juez usa una huerta de 12 por 13, con (1, 12) y (11, 2), que también chocan.
  Sembrar en una de las dos hace que la otra parezca sembrada.
  Por eso todos los casos chicos pasan, y el juez necesita una huerta grande.
```

> **Delegar con filtro.** Esta vez el agente escribe `water` y `nextDay`, y vos escribís el juez,
> con una restricción: sólo podés usar lo que el módulo exporta. El contrato de `nextDay` hace dos
> promesas en una oración. Te proponemos escribir en papel un caso para cada una antes de leer al
> agente.

```ejercicio ruta=cap17-modulos/03-una-noche-de-mas
```

```agente ruta=cap17-modulos/03-una-noche-de-mas
```

El agente de este último ejercicio se olvidó de secar las plantas a la mañana. Su propia prueba,
regar todos los días, no lo puede ver: si se riega todos los días, una planta que quedó mojada y
una que se volvió a regar son indistinguibles. Hace falta un caso que riegue una vez y deje pasar
varias noches. Ese caso no sale del código: sale de leer la segunda mitad del contrato.

## Ejercitación

1. **Interfaz e implementación.** Para cada nombre de `garden.ts`, ¿es parte de la interfaz
   o de la implementación? ¿Hay alguno que esté en la implementación y que, según tu
   criterio, debería estar en la interfaz? ¿Y al revés?

2. **Un cambio que nadie nota.** Supongamos que `daysToHarvest` cambia para que el tomate necesite 6
   días. ¿Qué archivos de este capítulo tendrías que revisar? ¿Y si la huerta fuera la superficial
   de la sección 17.3, que exporta `daysToHarvest`?

3. **El arreglo de `harvestRow`.** La tarea es reescribir `harvestRow` para que funcione con las dos
   representaciones sin cambiar nada más que el `import`. ¿Qué función de la interfaz usaste?

4. **Achicar la huerta superficial.** A partir de la tabla de la sección 17.3, se pide decidir,
   para cada exportación, si la sacarías, la dejarías o la reemplazarías por otra. Después, escribir
   la lista de exportaciones que quedaría y compararla con la de `garden.ts`.

5. **La ley de Hyrum en chico.** El ejercicio consiste en escribir una función que use la huerta
   sólo a través de su interfaz pero que dependa del formato de `draw` (por ejemplo, que cuente las
   `L` del dibujo para saber cuántas lechugas hay). ¿Compila? ¿Pasa los tests hoy? ¿Y si se cambia
   la letra de la lechuga en `draw` y se la vuelve a correr? ¿Quién tendría que haber evitado esa
   dependencia?

6. **Una función para el test.** El agente de la sección 17.5 necesitaba un tomate maduro para sus
   tests. ¿Qué función para la interfaz le resolvería el problema sin dejar fabricar
   huertas imposibles? ¿Cuál sería su contrato? ¿Hay alguna versión que no sea una puerta trasera?

7. **Pedirle la interfaz.** Para empezar, podés pedirle a un agente “un módulo para llevar la lista
   de turnos de un consultorio”, sin decirle qué exportar. Antes de leer los cuerpos, conviene hacer
   la revisión de la sección 17.8 sobre su lista de exportaciones. Después, la tarea es escribir vos
   la interfaz que hubieras querido (sólo nombres, tipos y contratos) y volver a pedírselo con ella.
   ¿Qué cambió?

## Lo que el agente no decide por vos

Qué se exporta. Un agente va a exportar lo que le parezca útil y va a usar todo lo que encuentre
exportado, porque para él cada nombre visible es una herramienta disponible. Decidir qué reglas
tienen que cumplirse adentro de la barrera, qué decisiones conviene esconder porque pueden cambiar
y qué forma queda a la vista es diseñar la interfaz, y es el papel que no se delega. Lo que sí se
gana a cambio es enorme: si la interfaz es chica y las reglas viven adentro, lo que tenés que
revisar con cuidado es eso, y un juez escrito contra la interfaz vigila el resto.

## Referencias

- **Dijkstra, E. W. (1974).** *On the role of scientific thought* (EWD447). Reimpreso en
  *Selected Writings on Computing: A Personal Perspective*, Springer, 1982, pp. 60-66.
  https://www.cs.utexas.edu/~EWD/transcriptions/EWD04xx/EWD447.html
- **Microsoft (2025).** *The TypeScript Handbook*. “Modules”.
  https://www.typescriptlang.org/docs/handbook/2/modules.html
- **Ousterhout, J. (2021).** *A Philosophy of Software Design*. 2.ª edición. Yaknyam Press.
- **Parnas, D. L. (1972).** “On the criteria to be used in decomposing systems into modules”.
  *Communications of the ACM*, 15(12), 1053-1058. https://doi.org/10.1145/361598.361623
- **Sawady O'Connor, F. (2026a).** “‘Code is cheap’: el engaño moderno que podría salir
  carísimo”. blog.ragnagrok.com. https://blog.ragnagrok.com/es/2026-04-27-code-is-cheap
- **Sawady O'Connor, F. (2026b).** “No desaparece el control, se concentra”. blog.ragnagrok.com.
  https://blog.ragnagrok.com/es/2026-10-30-no-desaparece-el-control-se-concentra
- **Winters, T., Manshreck, T. y Wright, H. (2020).** *Software Engineering at Google: Lessons
  Learned from Programming Over Time*. O'Reilly. Capítulo 1 (la ley de Hyrum). Ver también
  https://www.hyrumslaw.com
