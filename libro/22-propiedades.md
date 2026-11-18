---
capitulo: 22
titulo: "Propiedades y generadores"
parte: "IV · ¿Cómo sé que está bien?"
bajada: "En lugar de elegir los ejemplos, decir qué tiene que ser verdad siempre y dejar que una herramienta busque dónde no lo es. Leyes, generadores, el contraejemplo más chico, y por qué una propiedad no es mejor que su generador."
estado: borrador
publicar: true
---

# 22. Propiedades y generadores

El capítulo 21 terminó con una incomodidad: un test es una muestra, y la muestra la elegís vos.
Si no se te ocurrió la grilla que no es cuadrada, ningún test la mira. Este capítulo presenta
otra manera de chequear, que no reemplaza a los ejemplos pero cubre lo que ellos no cubren: en
lugar de decir “para *esta* entrada, *este* resultado”, decís **qué tiene que ser verdad para
cualquier entrada**, y una herramienta genera cientos de entradas buscando una donde no lo sea.
Al terminarlo vas a poder escribir propiedades con fast-check, reconocer las formas de ley que
más aparecen (ida y vuelta, inversa, idempotencia, invariante), leer un contraejemplo achicado y
desconfiar con criterio de un generador, incluido el tuyo.

## 22.1. Un punto o una ley

Volvamos a `stepsToEdge`, la función del capítulo 21. Los tests decían cosas como “desde el centro
de una grilla de 3 por 3, hacia el este, hay un paso”. Es verdad, y es un punto. Pero hay algo
que es verdad en *todos* los puntos: si sumás los pasos hacia el este y los pasos hacia el oeste,
da el ancho de la grilla menos uno. Desde cualquier celda, en cualquier grilla. El cursor parte
la fila en dos tramos, y los dos tramos juntos son la fila entera menos la celda donde está.

Eso es una **ley**, y escrita en TypeScript queda así:

```ts id=first-property
describe("stepsToEdge, as a law", () => {
  it("towards the east plus towards the west is the width minus one", () => {
    fc.assert(
      fc.property(arb.gridOfMarks(), (g) => {
        return stepsToEdge(g, "east") + stepsToEdge(g, "west") === g.width - 1;
      }),
    );
  });
});
```
<!-- Vive en ejemplos/cap22/properties.test.ts, que vitest corre en check.sh. -->

Tiene la forma de un test de vitest, con `describe` e `it`, pero adentro no hay ninguna grilla
escrita a mano. Hay una función que recibe una grilla `g` cualquiera y dice si la ley se cumple
para ella. Y hay una herramienta, fast-check, que se encarga de conseguir las grillas.

> **Leer con atención.** Una **propiedad** es una afirmación sobre todas las entradas de un
> programa: una función que recibe una entrada cualquiera y dice si lo que tiene que ser verdad
> lo es. **El ejemplo verifica un punto; la propiedad verifica una ley.**

La idea tiene nombre y fecha: *property-based testing*, y nació con QuickCheck, una herramienta
para Haskell que Koen Claessen y John Hughes presentaron en el año 2000. Hoy hay versiones para
casi todos los lenguajes; la de TypeScript es fast-check, y es la que usa este libro.

## 22.2. fast-check

Las piezas son tres.

- `fc.property(generadores..., predicado)` arma una propiedad: de dónde salen las entradas y qué
  tiene que ser verdad de ellas. El predicado devuelve un booleano (o tira un error, como un
  `expect`, si no se cumple).
- `fc.assert(propiedad)` la corre: genera entradas, se las pasa al predicado y, si alguna da
  falso, falla con un informe. Por defecto prueba cien entradas.
- Los **generadores** (fast-check los llama *arbitraries*) describen un conjunto de valores y
  cómo sacar valores al azar de él.

fast-check trae generadores para los tipos de siempre, y se combinan como piezas:

| Generador | Qué genera |
|---|---|
| `fc.integer({ min: 0, max: 100 })` | Enteros de 0 a 100 |
| `fc.constantFrom("north", "south")` | Uno de esos valores |
| `fc.array(fc.integer())` | Listas de enteros, de cualquier largo (también vacías) |
| `fc.record({ x: fc.nat(), y: fc.nat() })` | Objetos con esos campos |
| `g.map(f)` | Lo que genera `g`, transformado por `f` |

Y Rune trae los suyos, en `rune/arbitraries`, hechos con esas piezas: `arb.color` y
`arb.direction` (las variantes del capítulo 4), `arb.marks` (las marcas de una celda: casi
siempre pocas, a menudo ninguna), `arb.gridOfMarks()` (grillas de marcas de 1 por 1 hasta 6 por
6, con marcas y con el cursor en cualquier lugar) y `arb.positionIn(g)` (una posición dentro de
la grilla `g`). La propiedad de la sección anterior usa `arb.gridOfMarks()`: cada vez que corre,
mira cien grillas distintas, de todos los tamaños, sin que vos elijas ninguna.

<!-- ejemplos/cap22/properties.test.ts verifica que arb.gridOfMarks() genera grillas de 1 a 6 de lado. -->

## 22.3. El contraejemplo más chico

En el capítulo 21, el agente mezcló el ancho con el alto al medir el norte, y hacía falta un test
sobre una grilla no cuadrada para verlo. Su ley hermana dice lo mismo que la de la sección 22.1,
pero para las columnas: norte más sur es el alto menos uno.

```ts id=agent-north-south
const northPlusSouth = (f: typeof stepsToEdge) =>
  fc.property(arb.gridOfMarks(), (g) => f(g, "north") + f(g, "south") === g.height - 1);
```
<!-- Vive en ejemplos/cap22/properties.test.ts. -->

Corrida contra la versión del agente, la propiedad falla, y fast-check lo informa así:

```text salida=informe-norte-sur
Property failed after 1 tests
{ seed: 22, path: "0:0:1:0:1:1:0:0:0:0:0:0:0:0", endOnFailure: true }
Counterexample: [{"width":1,"height":2,"rows":[[{"blue":0,"black":0,"red":0,"green":0}],[{"blue":0,"black":0,"red":0,"green":0}]],"cursor":{"x":0,"y":0}}]
Shrunk 13 time(s)

Hint: Enable verbose mode in order to have the list of all failing values encountered during the run
```
<!-- Generado por ejemplos/cap22/properties.test.ts: es el mensaje real de fast-check, con la semilla 22. -->

Se lee de arriba hacia abajo.

- **“Property failed after 1 tests”**: la primera grilla que probó ya rompía la ley. No es raro:
  la mayoría de las grillas que genera no son cuadradas.
- **`seed` y `path`**: la semilla del azar y el camino que siguió. Con esos dos datos, la misma
  corrida se puede repetir exacta, en otra máquina o mañana. Un generador al azar que no se puede
  repetir sería inútil para depurar; éste se puede.
- **“Counterexample”**: la entrada que rompe la ley. Es una grilla de 1 por 2, vacía, con el
  cursor en (0, 0).
- **“Shrunk 13 time(s)”**: la achicó trece veces antes de mostrarla.

La primera grilla que rompió la ley no era ésa. Era ésta:

```text salida=antes-de-achicar
  +------------+------------+------------+------------+------------+------------+
3 | B2G1       | K3G3       | B3R1G1     | K3R1G1     | R1         | K3R3G2     |
2 | K1G3       | B1K2R3     | B3K1       | B2R1       | B2K1       | B2K2R1G3   |
1 | K3G3       | B1K2R3G3   | K1G1       | B3K3R1G2   | B1R1G2     | B3K2G1     |
0 | B2R1G2     | @ B3K3R2G3 | B1K1R2     | B1K1R2G1   | R1G1       | B1K3G2     |
  +------------+------------+------------+------------+------------+------------+
    0            1            2            3            4            5
```
<!-- Generado por ejemplos/cap22/properties.test.ts: la misma semilla, sin achicar. -->

Y después de achicarla, quedó ésta:

```text salida=despues-de-achicar
  +---+
1 |   |
0 | @ |
  +---+
    0
```
<!-- Generado por ejemplos/cap22/properties.test.ts. -->

Las dos rompen la ley. Pero la primera tiene veinticuatro celdas con marcas, y no se sabe cuáles
importan. La segunda tiene dos celdas y ninguna marca: lo único que queda es lo que hace falta
para que la ley falle. Una columna de dos filas, el ancho distinto del alto. Mirándola, el error
casi se explica solo: el agente dice que hacia el norte hay `width - 1 - y = 0` pasos, y hay uno.

> **Leer con atención.** **Achicar** (*shrinking*) es lo que hace la herramienta cuando encuentra
> una entrada que rompe la propiedad: prueba versiones más chicas de esa entrada (menos filas,
> menos marcas, números más cercanos a cero) y se queda con la más chica que todavía la rompe. El
> contraejemplo que informa es **mínimo**: sacarle cualquier cosa lo haría pasar.

Achicar es lo que convierte un generador al azar en una herramienta de depuración. Un
contraejemplo enorme dice que hay un error; uno mínimo dice dónde. Y es, además, el mejor test de
regresión posible: la grilla de 1 por 2 se puede copiar tal cual a un test por ejemplos del
capítulo 21, para que el error, una vez arreglado, no vuelva.

```prediccion
pregunta: La versión del libro de `stepsToEdge` cumple la ley "norte más sur es el alto menos uno". ¿Cuántas grillas tiene que probar fast-check para que eso quede demostrado?
opciones:
  - "Cien, que es lo que prueba por defecto"
  - "Todas las grillas posibles, y por eso tarda"
  - "Ninguna cantidad: fast-check no demuestra que la ley se cumple, sólo busca dónde no"
correcta: "Ninguna cantidad: fast-check no demuestra que la ley se cumple, sólo busca dónde no"
explicacion: |
  Una propiedad que pasa es una búsqueda que no encontró nada, como un test en verde.
  La diferencia es que busca en cien puntos que no elegiste vos, y que cambian con la semilla.
  Demostrar que la ley vale siempre es otra cosa: un razonamiento, o un tipo.
```

## 22.4. Las formas de una ley

¿De dónde salen las leyes? La primera vez cuesta encontrarlas, porque uno está acostumbrado a
pensar en ejemplos. Pero hay unas pocas formas que aparecen una y otra vez, y alcanza con
conocerlas para empezar. Rune misma tiene una de cada una:

```ts id=laws-of-rune
describe("Rune's laws", () => {
  it("reading what was written gives back the same grid (a round trip)", () => {
    fc.assert(fc.property(arb.gridOfMarks(), (g) => sameGrid(fromText(toText(g)), g)));
  });

  it("moving and coming back changes nothing, unless the first move fails (an inverse)", () => {
    fc.assert(
      fc.property(arb.gridOfMarks(), arb.direction, (g, d) => {
        const r = run((c) => {
          c.move(d);
          c.move(opposite(d));
        }, g);
        return r.kind === "failure" || (r.kind === "ok" && sameGrid(r.grid, g));
      }),
    );
  });

  it("put and take cancel out (another inverse)", () => {
    fc.assert(
      fc.property(arb.gridOfMarks(), arb.color, (g, color) => {
        const r = run((c) => {
          c.put(color);
          c.take(color);
        }, g);
        return r.kind === "ok" && sameGrid(r.grid, g);
      }),
    );
  });

  it("going to the edge twice is the same as going once (idempotence)", () => {
    fc.assert(
      fc.property(arb.gridOfMarks(), arb.direction, (g, d) => {
        const once = run((c) => c.goToEdge(d), g);
        const twice = run((c) => {
          c.goToEdge(d);
          c.goToEdge(d);
        }, g);
        return sameGrid(once.grid, twice.grid);
      }),
    );
  });

  it("moving doesn't change any mark (an invariant)", () => {
    fc.assert(
      fc.property(arb.gridOfMarks(), arb.direction, (g, d) => {
        const r = run((c) => c.move(d), g);
        return positions(g).every((p) => colors.every((k) => at(r.grid, p)[k] === at(g, p)[k]));
      }),
    );
  });
});
```
<!-- Vive en ejemplos/cap22/properties.test.ts; las cinco pasan en check.sh. -->

| Forma | Qué dice | En Rune |
|---|---|---|
| **Ida y vuelta** | Convertir y desconvertir deja lo mismo | `fromText(toText(g))` es `g` |
| **Inversa** | Una operación deshace la otra | `move(d)` y `move(opposite(d))`; `put` y `take` |
| **Idempotencia** | Hacerlo dos veces es como hacerlo una | `goToEdge(d)` dos veces |
| **Invariante** | Algo que la operación no cambia | Mover no toca ninguna marca |
| **Relación entre resultados** | Dos resultados se relacionan aunque no sepas ninguno | Este más oeste es el ancho menos uno |

Hay un detalle de la inversa que vale la pena notar: la ley no dice “mover y volver no cambia nada”.
Dice “no cambia nada, *salvo que el primer movimiento falle*”. La versión sin la excepción es falsa:
desde el borde norte, `move("north")` falla. Escribir una ley obliga a decir exactamente cuándo
vale, y eso ya es especificar. Una ley a la que le falta su precondición no es una ley más fuerte:
es una ley falsa, y fast-check te lo va a decir en la primera corrida.

### Lo que una ida y vuelta no dice

La ida y vuelta es la ley más popular, y conviene saber qué no garantiza. Imaginemos que un agente
reescribe `toText` y `fromText`, y que las dos, sin querer, dan vuelta la grilla: escriben la fila
de abajo arriba y leen la de arriba como si fuera la de abajo.

```ts id=flipped
function flip(g: Grid<Marks>): Grid<Marks> {
  const rows = [...g.rows].reverse();
  return { ...g, rows, cursor: { x: g.cursor.x, y: g.height - 1 - g.cursor.y } };
}
const agentToText = (g: Grid<Marks>): string => toText(flip(g));
const agentFromText = (text: string): Grid<Marks> => flip(fromText(text));
```
<!-- Vive en ejemplos/cap22/properties.test.ts. -->

```prediccion
pregunta: ¿La ley de ida y vuelta, `agentFromText(agentToText(g))` es `g`, se cumple para este par?
opciones:
  - "No: las dos funciones dan vuelta la grilla, así que el resultado sale al revés"
  - "Sí: lo que una da vuelta, la otra lo vuelve a dar vuelta"
  - "Depende de la grilla: sólo se cumple en las simétricas"
correcta: "Sí: lo que una da vuelta, la otra lo vuelve a dar vuelta"
explicacion: |
  Dar vuelta dos veces es no dar vuelta. La ley de ida y vuelta pide que el par sea
  consistente, y lo es. No pide que cada función, por separado, haga lo que dice su contrato.
```

La ley pasa, en todas las grillas. Y sin embargo `agentToText` escribe esta grilla, la del
comentario de `text.ts`:

```text salida=ejemplo-de-la-documentacion
  +------+------+------+
2 |      |      |      |
1 |      | R2   |      |
0 | @    |      | B3G1 |
  +------+------+------+
    0      1      2
```
<!-- Generado por ejemplos/cap22/properties.test.ts. -->

así:

```text salida=ejemplo-dado-vuelta
  +------+------+------+
2 | @    |      | B3G1 |
1 |      | R2   |      |
0 |      |      |      |
  +------+------+------+
    0      1      2
```
<!-- Generado por ejemplos/cap22/properties.test.ts, con el agentToText de arriba. -->

con el norte abajo. Un test por ejemplos del capítulo 21, uno solo, con esta grilla escrita a
mano, lo atrapa. **Una propiedad no reemplaza a los ejemplos: los dos miran cosas distintas.** La
ida y vuelta dice que el par es consistente; el ejemplo dice que la convención es la correcta. Se
necesitan los dos.

## 22.5. Una propiedad es tan buena como su generador

fast-check busca donde le dicen que busque. Si el generador no produce las entradas que rompen el
programa, la propiedad pasa, cien o cien mil veces, y el verde no vale nada.

### El ejemplo del descuento

El artículo “QuickCheck vs. testing tradicional” tiene un ejemplo que lo muestra mejor que
cualquier explicación, y tiene además una historia. Un agente escribe una función que aplica un
descuento a un carrito de compras:

```ts id=discount
export interface CartItem {
  readonly price: number;
  readonly quantity: number;
}

/** The agent's function: the total of the cart, with a discount in percent. */
export function applyDiscount(items: readonly CartItem[], discountPct: number): number {
  const subtotal = items.reduce((acc, i) => acc + i.price * i.quantity, 0);
  return subtotal * (1 - discountPct / 100);
}
```
<!-- Vive en ejemplos/cap22/discount.ts; viene del repo del artículo, con readonly agregado. -->

El error es lo que falta: nada comprueba que el descuento esté entre 0 y 100. Con un descuento de
101 %, el total da negativo, y el negocio le paga al cliente por comprar. La propiedad que lo
atrapa es natural: el total nunca es negativo.

```ts id=discount-properties
const carts = fc.array(
  fc.record({ price: fc.integer({ min: 0, max: 1_000_000 }), quantity: fc.integer({ min: 0, max: 100 }) }),
);
const neverNegative = (discounts: fc.Arbitrary<number>) =>
  fc.property(carts, discounts, (items, d) => applyDiscount(items, d) >= 0);
```
<!-- Vive en ejemplos/cap22/properties.test.ts. Los precios van en centavos, enteros. -->

La propiedad recibe el generador de descuentos como parámetro, porque ahí está toda la historia.
La primera versión del artículo, publicada en abril de 2026, generaba los descuentos entre 0 y
100. Es lo que haría cualquiera: un porcentaje va de 0 a 100. Pero es **el mismo supuesto que
tenía el agente**. Con descuentos entre 0 y 100, el total nunca es negativo, y la propiedad no
puede fallar. Cien mil corridas no encuentran nada.

<!-- ejemplos/cap22/properties.test.ts lo comprueba: con fc.integer({ min: 0, max: 100 }), 100 000 corridas pasan. -->

El tipo del parámetro es `number`. Nada impide que alguien pase 150, o -20. Un generador que cubre
lo que el tipo deja pasar, de -1000 a 1000, encuentra el error en la primera corrida y lo achica
hasta el caso más chico posible:

```text salida=informe-descuento
Property failed after 1 tests
{ seed: 22, path: "0:1:0:0:2:1:1:1:1:1:1:1:1:1:1:1:1:1:1:1:1:1:1:1:3:2:2:2:2:2:2:3:4:4:4:4:3:3", endOnFailure: true }
Counterexample: [[{"price":1,"quantity":1}],101]
Shrunk 37 time(s)

Hint: Enable verbose mode in order to have the list of all failing values encountered during the run
```
<!-- Generado por ejemplos/cap22/properties.test.ts, con la semilla 22. -->

Un solo producto de un centavo, con un descuento del 101 %: el borde exacto donde la función
empieza a estar mal.

> **Leer con atención.** **Una propiedad es tan buena como su generador.** Un generador escrito
> con los mismos supuestos que el código no puede encontrar lo que esos supuestos esconden. El
> generador tiene que cubrir lo que la entrada *puede* ser, no lo que esperás que sea.

### El contraejemplo que no era

La historia tiene una segunda parte. El artículo original mostraba un contraejemplo inventado: un
carrito vacío con 150 % de descuento. Parece razonable: cero por algo negativo…

```prediccion
pregunta: ¿Qué da `applyDiscount([], 150) >= 0` en JavaScript?
opciones:
  - "false: el total es negativo"
  - "true"
  - "Tira un error: no se puede aplicar un descuento a un carrito vacío"
correcta: "true"
explicacion: |
  El subtotal es 0, y 0 multiplicado por (1 - 150 / 100), que es -0,5, da -0: el cero negativo.
  Para JavaScript, -0 >= 0 es verdadero. Ese contraejemplo no rompía la propiedad.
```

`applyDiscount([], 150)` da `-0`, el “cero negativo” de los números de punto flotante (las trampas
de `number` del capítulo 4). Y `-0 >= 0` es verdadero. El contraejemplo que mostraba el artículo no
era un contraejemplo.

<!-- Las dos afirmaciones están en ejemplos/cap22/properties.test.ts: Object.is(applyDiscount([], 150), -0) y applyDiscount([], 150) >= 0. -->

Las dos cosas se descubrieron igual: convirtiendo el artículo en código que corre. El repo del
artículo guarda la versión original y la corregida, y el artículo tiene, desde el 30 de octubre
de 2026, un recuadro de corrección que lo cuenta. Es la misma lección dos veces: **lo que no
corriste, no lo sabés**. Un generador que imaginaste y un contraejemplo que imaginaste valen lo
mismo que un programa que imaginaste.

### El mismo error, en Rune

El generador de Rune, `arb.gridOfMarks()`, genera grillas de cualquier forma, y por eso la ley de
la sección 22.3 atrapa al agente en la primera corrida. Un generador más “prolijo”, de grillas
vacías y cuadradas con el cursor en la esquina, como las que uno dibujaría para explicar, no lo
atrapa nunca:

```ts id=square-generator
const squares = fc.integer({ min: 1, max: 6 }).map((n) => emptyGrid(n, n));
const onSquares = fc.property(squares, (g) => agentStepsToEdge(g, "north") + agentStepsToEdge(g, "south") === g.height - 1);
```
<!-- Vive en ejemplos/cap22/properties.test.ts, que lo corre 100 000 veces sin encontrar nada. -->

Es el mismo supuesto del capítulo 21 (las grillas son cuadradas), ahora escondido en el generador
en lugar de en la lista de ejemplos. Por eso, cuando un agente te muestra una propiedad en verde,
lo primero que se lee no es la ley. Es el generador.

> **Revisar al agente.** Un agente te entrega una función que ordena una lista y una propiedad
> que dice que el resultado está ordenado, generada con `fc.array(fc.integer({ min: 0, max: 9 }),
> { maxLength: 3 })`. ¿Qué listas no va a ver nunca esa propiedad? ¿Y qué función, claramente
> equivocada, la pasaría igual? (El capítulo 23 vuelve sobre esta última pregunta.)

## 22.6. Generar lo que la precondición permite

Hay una tensión con las precondiciones. `goTo(c, p)`, que vas a ver en el ejercicio 01, exige que
`p` esté dentro de la grilla. Si el generador produce posiciones afuera, la ley falla por algo que
el contrato no promete. Hay dos maneras de resolverlo.

- **Generar sólo lo permitido.** `arb.positionIn(g)` genera posiciones dentro de `g`, y se
  combina con el generador de grillas con `chain`: primero una grilla, después una posición en
  esa grilla. Es lo que hace el juez del ejercicio 01.
- **Generar todo y saber qué tiene que pasar afuera.** Si la precondición se declara con
  `requires`, como en el capítulo 5, afuera tiene que haber una falla, y eso también es una ley:
  “si `p` está afuera, falla; si está adentro, llega”. Es lo que hace el juez del ejercicio 02
  con los descuentos fuera de rango: la función arreglada tiene que rechazarlos.

La primera manera prueba que el programa cumple su contrato. La segunda prueba, además, que el
contrato se hace cumplir. Las dos tienen el mismo riesgo, que es el de esta sección entera: que
lo que se deja afuera del generador sea justo lo que importaba. El generador del artículo dejaba
afuera los descuentos mayores que 100 porque “no estaban permitidos”, y la función no lo impedía.

## 22.7. Las leyes de las piezas

Desde el capítulo 6 venís armando programas con piezas: subtareas con un contrato, que encajan
por su firma. Hay una clase de piezas que merece un nombre propio: las que toman
piezas y devuelven una pieza **de la misma forma**, que se puede volver a combinar. Se llaman
**combinadores**, y el artículo “El arte de construir con piezas inteligentes” trata de ellos.

Un programa de Rune es una pieza: un valor de tipo `(c: Cursor) => void`, que se puede pasar,
guardar y combinar. Con dos combinadores se puede construir cualquier secuencia:

```ts id=pieces
/** A program for the cursor, as a value: something `run` can run. */
export type Program = (c: Cursor) => void;

/** The program that does nothing. */
export const skip: Program = () => {};

/** The program that does `first` and then `second`. */
export function andThen(first: Program, second: Program): Program {
  return (c) => {
    first(c);
    second(c);
  };
}
```
<!-- Vive en ejemplos/cap22/pieces.ts. -->

Los combinadores tienen leyes, y son las que dicen qué combinaciones significan lo mismo. Para
`andThen` y `skip` hay dos clásicas: agrupar no importa (`andThen` es **asociativo**), y no hacer
nada no cambia nada (`skip` es **neutro**, de los dos lados).

```ts id=laws-of-then
describe("the laws of andThen", () => {
  it("is associative: how the pieces are grouped doesn't matter", () => {
    fc.assert(
      fc.property(programs, programs, programs, arb.gridOfMarks(), (a, b, c, g) =>
        sameResult(run(andThen(andThen(a, b), c), g), run(andThen(a, andThen(b, c)), g)),
      ),
    );
  });

  it("skip is neutral, on both sides", () => {
    fc.assert(
      fc.property(programs, arb.gridOfMarks(), (a, g) =>
        sameResult(run(andThen(skip, a), g), run(a, g)) && sameResult(run(andThen(a, skip), g), run(a, g)),
      ),
    );
  });
});
```
<!-- Vive en ejemplos/cap22/properties.test.ts. `programs` genera programas cortos de movimientos, puestas y sacadas, que a veces fallan; `sameResult` compara el kind, la grilla y el motivo. -->

Para esto sirven las leyes de un combinador: dejan reemplazar una combinación por otra sin
pensar. Si `andThen` es asociativo, un programa de cien pasos se puede partir en subtareas de
cualquier manera, y significa lo mismo. Es la abstracción del capítulo 6, dicha como una ley que
se puede chequear.

Pero las leyes clásicas tienen un límite, y el repo del artículo lo muestra con un caso real.
Ahí, los combinadores arman condiciones de SQL (el lenguaje de las bases de datos del capítulo
29): `and(p, q)` y `not(p)` producen texto como `(p) AND (q)` y `NOT (p)`. Un **mutante** (una
versión con un cambio chico, puesto a propósito) les saca los paréntesis. Todos los ejemplos del
artículo siguen dando algo que se ve bien. Las leyes de asociatividad, conmutatividad y doble
negación siguen valiendo. Y sin embargo `not` dejó de significar “lo contrario”: sin paréntesis,
`NOT a AND b` quiere decir `(NOT a) AND b`. Lo atrapa una sola ley, la que dice qué significa
`not`: que elige exactamente las filas que `p` no elige.

**Las leyes de forma (asociativa, neutra) dicen cómo se combinan las piezas; la ley que dice qué
significa cada pieza es la que atrapa al que combina bien y significa otra cosa.** El ejercicio
03 te pone a buscar esa ley para `andThen`.

## 22.8. Propiedades y agentes

Las propiedades cambian el reparto de trabajo con un agente de una manera concreta. Escribir una
ley es, casi siempre, más corto que escribir el programa: la de `goTo` del ejercicio 01 son dos
líneas, y el `goTo` son cuatro, con bastante más lugar para equivocarse. Y una ley se puede escribir
**antes** de que exista el programa, porque no depende de cómo está hecho, sólo de qué promete.
Por eso es el filtro natural para delegar: vos escribís las leyes, el agente implementa, y
fast-check decide.

También cambia lo que hay que mirar cuando el agente escribe las propiedades. Hay tres trampas que
aparecen una y otra vez:

1. **El generador con los supuestos del código**, como el de los descuentos. Se mira el generador
   antes que la ley.
2. **La ley que repite el código.** Una propiedad que calcula el resultado esperado con la misma
   fórmula que la función (`expect(f(x)).toBe(subtotal * (1 - d / 100))`) no chequea nada: si la
   fórmula está mal, está mal en los dos lados. Es la versión con propiedades del test que copia
   la salida, del capítulo 21.
3. **La ley demasiado débil.** “El resultado es un número”, “la grilla tiene el mismo tamaño”. Son
   verdad para el programa correcto y para casi todos los equivocados. La pregunta del capítulo
   21 sirve igual: ¿qué versión equivocada rechaza esta ley?

Y conviene decir con precisión qué es una propiedad en verde. La tercera idea del libro distinguía
muestra, lista y garantía, y ponía a las propiedades del lado de la garantía. Es cierto de lo que
la propiedad **afirma**: habla de todas las entradas, no de las que elegiste. No es cierto de lo
que fast-check **comprueba**: cien entradas al azar, o las que le pidas. Una propiedad corrida es
una muestra más grande y menos sesgada que la tuya, pero sigue siendo una muestra. Lo que la hace
mejor que una lista de ejemplos no es el número de casos: es que los casos no salen de tu
imaginación, y que cuando encuentra algo, te lo da achicado.

## 22.9. Los tres momentos de este capítulo

Los ejercicios tienen otra forma nueva. Vos escribís la ley, como una función que recibe la
implementación y una entrada y dice si se cumple. El juez pone los generadores, corre tu ley con
fast-check contra la implementación correcta (que tiene que cumplirla siempre) y contra versiones
equivocadas que escribieron agentes (que tienen que romperla en alguna entrada).

> **A mano.** `goTo(c, p)`: mover el cursor a una posición y no cambiar nada más. El agente lo
> probó con tres ejemplos desde la esquina suroeste. La tarea es escribir su ley.

```ejercicio ruta=cap22-propiedades/01-la-ley-de-ir-a
```

> **Revisar al agente.** Las propiedades del descuento, con el generador que eligió el agente.
> Las propiedades están bien; el generador no puede encontrar nada. Se trata de cambiar los límites.

```agente ruta=cap22-propiedades/02-el-generador-del-agente
```

> **Delegar con filtro.** Las leyes de `andThen`. Primero la asociatividad sola, para ver qué
> deja pasar; después la ley que dice qué significa. El juez guarda tres respuestas de agentes.

```ejercicio ruta=cap22-propiedades/03-las-leyes-de-and-then
```

```prediccion
pregunta: Una de las respuestas guardadas en el ejercicio 03 sigue adelante cuando el primer programa falla, "para que un paso que falla no frene todo el dibujo". ¿Qué ley la rechaza?
opciones:
  - "La asociatividad"
  - "Que skip sea neutro, o la ley que dice qué significa andThen"
  - "Ninguna: es una decisión de diseño razonable"
correcta: "Que skip sea neutro, o la ley que dice qué significa andThen"
explicacion: |
  Agrupar no cambia nada también para esta versión: es asociativa.
  Pero si `a` falla, `andThen(a, skip)` termina bien y `a` solo no, así que skip deja de ser neutro.
  Y el pedido decía que, si `first` falla, el todo falla: la ley que lo dice la rechaza en cuanto
  genera un programa que falla. Puede ser una decisión razonable, pero no es la que se pidió.
```

## Ejercitación

1. **Encontrar la ley.** Para cada función, se pide escribir una ley y decir de qué forma es
   (sección 22.4): `opposite(d)` del capítulo 4; `withCursor(g, p)` de la Parte III; una función que
   cuenta las marcas rojas de una grilla; `marksToText`, que escribe las marcas de una celda.

2. **La ley sin su excepción.** Te proponemos escribir la ley de la inversa (mover y volver) sin el
   caso de la falla, correrla con fast-check y copiar el contraejemplo que informa. ¿Es el más chico
   posible? ¿Por qué tiene esa forma?

3. **Achicar a mano.** El ejercicio consiste en tomar la grilla de 6 por 4 de la sección 22.3 y
   achicarla vos, de a un paso: sacar una columna, una fila, una marca, y ver cada vez si la ley de
   norte más sur sigue fallando con la versión del agente. ¿Llegás a la misma grilla de 1 por 2? ¿En
   cuántos pasos?

4. **El generador ciego.** La tarea es escribir un generador de grillas que nunca encuentre el error
   del agente de `stepsToEdge` y que, a primera vista, parezca razonable. Después, otro que lo
   encuentre siempre en la primera corrida. ¿Qué tienen de distinto?

5. **Ley débil, ley fuerte.** Para `frame` del capítulo 21, se pide escribir tres leyes de fuerza
   creciente: una que pase con casi cualquier implementación, una que atrape la vuelta por el
   borde en grillas finas, y una que defina `frame` entero. ¿Cuál de las tres le pedirías a un
   agente?

6. **La ley que repite el código.** Un agente escribe, para `stepsToEdge`, la propiedad
   `stepsToEdge(g, "north") === g.height - 1 - g.cursor.y`. ¿Qué chequea? ¿Qué versión
   equivocada pasaría? Te proponemos reemplazarla por una ley que no repita la fórmula.

7. **Las leyes de `skip`.** ¿Hay alguna versión de `skip` que no sea “no hacer nada” y que cumpla
   las dos leyes de neutralidad? Podés probar con fast-check las que se te ocurran.

8. **Para discutir.** “Si fast-check probó cien mil entradas y no encontró nada, la función está
   bien.” ¿Qué tendría que ser verdad del generador para que la frase fuera razonable? ¿Y de la
   ley? Conviene compararlo con el ejemplo del descuento.

## Lo que el agente no decide por vos

Qué tiene que ser verdad, y dónde hay que buscar. Un agente puede escribir propiedades, y hasta
buenas, pero tiende a escribirlas con lo que ya supone: la ley que su código cumple, el generador
de las entradas que imaginó. Encontrar la ley que dice qué significa una pieza, y no sólo cómo se
combina; escribir el generador que cubre lo que la entrada puede ser y no lo que esperás que sea;
desconfiar de un contraejemplo que no corriste; y saber que un verde de fast-check es una búsqueda
que no encontró nada, no una demostración: eso sigue siendo tuyo.

## Referencias

- **Claessen, K. y Hughes, J. (2000).** “QuickCheck: A Lightweight Tool for Random Testing of
  Haskell Programs”. *Proceedings of ICFP 2000*. https://dl.acm.org/doi/10.1145/351240.351266
- **Sawady O'Connor, F. (2026).** “QuickCheck vs. testing tradicional como arnés determinista en
  la era de GenAI”. blog.ragnagrok.com.
  https://blog.ragnagrok.com/es/2026-04-23-quickcheck-vs-testing-tradicional. Su repo, con la
  versión original, la corregida y el `-0`: https://github.com/Ragnagrok/quickcheck-vs-traditional-testing
- **Sawady O'Connor, F. (2026).** “El arte de construir con piezas inteligentes”.
  blog.ragnagrok.com. https://blog.ragnagrok.com/es/2026-04-29-el-arte-de-construir-con-piezas-inteligentes.
  Su repo, con las leyes y el mutante sin paréntesis:
  https://github.com/Ragnagrok/the-art-of-building-with-smart-pieces
- **fast-check.** Documentación: “Runners” y parámetros (`numRuns`, por defecto 100; `seed`;
  `path`). https://fast-check.dev/docs/core-blocks/runners/
