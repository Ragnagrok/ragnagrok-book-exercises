---
capitulo: 31
titulo: "Sokoban: tu núcleo, la cáscara del agente"
parte: "VII · Integración"
bajada: "El juego entero sobre Rune. Vos modelás el nivel, escribís la regla con sus invariantes y leés los niveles con un parser que rechaza lo que no es un nivel. El teclado y la pantalla los escribe un agente, y lo que decide si entran es una prueba que lo trata como a un jugador."
estado: borrador
publicar: true
---

# 31. Sokoban: tu núcleo, la cáscara del agente

Este capítulo no presenta herramientas nuevas. Junta casi todas las del libro sobre un solo
programa: un juego, el Sokoban. Lo que importa no es el juego sino el reparto del trabajo.

El reparto es el del capítulo 27. El programa se parte en dos. El **núcleo** decide: qué es un
nivel, qué pasa cuando el jugador da un paso, cuándo se gana. Es puro, no lee teclas ni dibuja
nada, y se puede probar entero. La **cáscara** hace: lee el teclado, dibuja la pantalla, guarda la
historia para deshacer. En este capítulo el núcleo lo escribís vos y la cáscara la escribe un
agente.

Al terminar vas a haber modelado un mundo con reglas, escrito su regla y las leyes que la juzgan,
leído niveles desde texto sin dejar pasar los que no son niveles, y juzgado una cáscara ajena
**sin leerla línea por línea como primer recurso**. Esa última parte es la que este libro quería
entrenar desde el capítulo 12.

## 31.1. El juego

Sokoban es un juego de rompecabezas japonés. Lo creó Hiroyuki Imabayashi en 1981 y su empresa,
Thinking Rabbit, publicó la primera versión comercial en diciembre de 1982 (Wikipedia, s. f.). Las
reglas caben en un párrafo. Hay un depósito visto desde arriba, con paredes, piso, cajas y
destinos marcados en el piso. El jugador camina por el piso, de a una celda, en las cuatro
direcciones. Si camina contra una caja, la empuja, siempre que del otro lado haya lugar. No puede
tirar de una caja ni empujar dos a la vez. Se gana cuando todas las cajas están sobre un destino.

Los niveles se escriben en texto con la notación que ya usó el capítulo 15: `#` es una pared, `$`
una caja, `.` un destino, `*` una caja sobre un destino y `@` el jugador. Acá se suma un símbolo,
`+`, el jugador sobre un destino (JSoko, s. f.). Éste es el primer nivel del capítulo, como lo
dibuja el núcleo:

```text salida=primer-nivel
  +---+---+---+---+---+---+---+
4 | # | # | # | # | # | # | # |
3 | # |   |   |   |   |   | # |
2 | # |   | $ | . |   |   | # |
1 | # |   |   | @ |   |   | # |
0 | # | # | # | # | # | # | # |
  +---+---+---+---+---+---+---+
    0   1   2   3   4   5   6
```
<!-- Generado por ejemplos/cap31/sokoban.test.ts. -->

Una caja y un destino. Se resuelve en cuatro pasos, y está para mirar las reglas, no para
pensar. Los otros dos niveles del capítulo tienen dos y tres cajas.

Antes de escribir nada, conviene releer las reglas como en la sección 12.1: buscando lo que no
dicen. Las reglas de arriba son las de cualquier descripción del juego, y dejan abiertas
preguntas que el código va a tener que contestar:

- **El borde.** Si el nivel no está rodeado de paredes, ¿el jugador puede salirse de la grilla?
- **Las cajas.** Si hay dos cajas en fila, ¿empujar no hace nada, o es un error?
- **Ganar.** ¿Qué pasa con un nivel que tiene más cajas que destinos? ¿Y después de ganar?
- **Deshacer.** Casi todas las versiones del juego permiten deshacer. ¿Es parte de la regla?

Las decisiones de este capítulo: el borde de la grilla se comporta como una pared; empujar dos
cajas no hace nada (no es una falla: es un paso que no se puede dar, como caminar contra una
pared); un nivel tiene tantas cajas como destinos, y eso lo controla el parser; el núcleo sigue
contestando después de ganar, y es la cáscara la que decide terminar. Deshacer no es una regla del
juego: es algo que la cáscara puede hacer gratis, porque los estados son valores. Cada una de
estas decisiones va a quedar escrita como un caso o una ley.

## 31.2. Modelar el nivel

El capítulo 16 comparó dos maneras de describir un nivel: dispersa, con un conjunto por clase de
objeto, y densa, con una grilla `Grid<T>` que tiene algo en cada celda. Para el juego conviene la
densa, porque la regla pregunta todo el tiempo “¿qué hay en esta celda?”, y porque con una variante
hay estados que dejan de poder escribirse:

```ts id=modelo
/** A cell of the level. A box can only be on the floor: on a wall there is nowhere to put it. */
export type Cell =
  | { readonly kind: "wall" }
  | { readonly kind: "floor"; readonly target: boolean; readonly box: boolean };

/** The whole state of the game: the level, with the cursor where the player stands. */
export type State = Grid<Cell>;

/** What the player can do: take a step towards a direction. */
export type Action = Direction;
```

Una celda es una pared o piso, y sólo el piso tiene destino y caja. **Una caja sobre una pared no
se puede escribir**: el registro de la pared no tiene dónde ponerla. Es la idea del capítulo 14,
hacer irrepresentable lo ilegal, aplicada a la primera de las reglas del juego.

El estado entero del juego es la grilla, `Grid<Cell>`. No hace falta nada más: el ancho, el alto y
las celdas están en la grilla, y la acción del jugador es una dirección de Rune (`Direction`, del
capítulo 4). Que el estado sea un valor es lo que va a permitir comparar estados con `sameGrid`,
generarlos con fast-check y guardar la historia de una partida en una lista.

### ¿El jugador es el cursor o un dato?

Falta el jugador, y hay dos maneras de ponerlo. Una es usar el cursor de la grilla: toda grilla de
Rune tiene uno, y está siempre adentro. La otra es meter al jugador en la celda, como un dato más:
un campo `occupant` del piso que diga si sobre él hay nada, una caja o el jugador.

| | El jugador es el cursor | El jugador es un dato de la celda |
|---|---|---|
| ¿Exactamente un jugador? | Sí: hay un solo cursor | No: puede haber cero o diez celdas con jugador |
| ¿El jugador adentro de la grilla? | Sí: `withCursor` falla si no | Sí: está en una celda |
| ¿El jugador sobre una caja? | Se puede escribir | No se puede: la celda tiene un solo ocupante |
| ¿El jugador sobre una pared? | Se puede escribir | No se puede: la pared no tiene ocupante |
| ¿Dónde está el jugador? | `s.cursor`, una lectura | Recorrer la grilla buscándolo |

Ninguna de las dos cierra todo. Cada una hace imposible una parte de “nunca dos cosas en una
celda” y deja la otra como invariante, algo que hay que comprobar. Este capítulo elige el cursor,
por dos razones. La primera es qué invariante queda abierto: “el jugador está sobre piso libre” se
mira en una sola celda, la del cursor, y `step` sólo puede romperlo en la celda a la que se mueve.
“Hay exactamente un jugador”, en cambio, es una propiedad de la grilla entera, y cualquier `update`
mal hecho en cualquier lugar puede romperla. La segunda es que la regla necesita saber dónde está
el jugador en cada paso, y con el cursor la respuesta ya está.

> **Leer con atención.** Elegir una representación es elegir **qué invariantes quedan a cargo del
> tipo y cuáles a cargo de un chequeo**. Rara vez se puede cerrar todo con el tipo. Conviene que
> lo que quede abierto sea local (se mira en pocas celdas) y que lo que quede cerrado sea global
> (romperlo requeriría tocar todo).

```prediccion
pregunta: "Con el tipo `State` de este capítulo (`Grid<Cell>`, con el jugador como cursor), ¿cuál de estos estados se puede escribir?"
opciones:
  - "Un nivel con dos jugadores"
  - "Una caja sobre una pared"
  - "El jugador parado sobre una caja"
  - "El jugador fuera de la grilla"
correcta: "El jugador parado sobre una caja"
explicacion: |
  Hay un solo cursor, y `withCursor` no deja ponerlo afuera; una pared no tiene campo `box`.
  Pero nada impide que el cursor esté sobre una celda de piso con `box: true`. Ese es el
  invariante que el tipo deja abierto, y que va a haber que comprobar.
```

## 31.3. Leer niveles

Los niveles llegan como texto, y el texto es la frontera del programa. El capítulo 19 dijo qué
hacer en una frontera: **parsear, no validar**. Una función que recibe el texto y devuelve un
estado del juego, o el motivo por el que ese texto no es un nivel:

```ts id=parser
export type Parsed =
  | { readonly kind: "level"; readonly state: State }
  | { readonly kind: "invalid"; readonly reason: string };
```

```ts id=parseLevel
export function parseLevel(text: string): Parsed {
  const lines = withoutEmptyEnds(text.split("\n"));
  if (lines.length === 0) return { kind: "invalid", reason: "the text has no rows" };
  const width = Math.max(...lines.map((l) => l.length));
  const height = lines.length;
  let s: State = gridOf(width, height, floor);
  const players: Position[] = [];
  for (const [i, line] of lines.entries()) {
    const y = height - 1 - i;
    for (const [x, ch] of [...line].entries()) {
      const read = cellOf(ch);
      if (read === undefined) return { kind: "invalid", reason: `unknown character "${ch}" at (${x}, ${y})` };
      s = update(s, { x, y }, () => read.cell);
      if (read.player) players.push({ x, y });
    }
  }
  const [player] = players;
  if (player === undefined || players.length > 1) {
    return { kind: "invalid", reason: `there must be exactly one player, and there are ${players.length}` };
  }
  const boxes = count(s, (c) => c.kind === "floor" && c.box);
  const targets = count(s, (c) => c.kind === "floor" && c.target);
  if (boxes === 0) return { kind: "invalid", reason: "there are no boxes" };
  if (boxes !== targets) return { kind: "invalid", reason: `there are ${boxes} boxes and ${targets} targets` };
  return { kind: "level", state: withCursor(s, player) };
}
```

El parser no confía en el texto. Rechaza un carácter que no conoce, un nivel sin jugador o con
dos, un nivel sin cajas, y uno con distinta cantidad de cajas que de destinos. Las filas más
cortas las completa con piso, porque así se escriben los niveles: sin espacios al final.

```text salida=rechazados
no player                there must be exactly one player, and there are 0
two players              there must be exactly one player, and there are 2
no boxes                 there are no boxes
more boxes than targets  there are 2 boxes and 1 targets
a strange character      unknown character "x" at (4, 1)
empty                    the text has no rows
```
<!-- Generado por ejemplos/cap31/sokoban.test.ts. -->

Veamos lo que gana el resto del programa. `step` recibe un `State`, y un `State` que salió de
`parseLevel` ya tiene un jugador, cajas y destinos en igual número. Nadie adentro del núcleo tiene
que volver a preguntarlo. El motivo, además, está escrito para que lo lea una persona o un agente:
dice qué está mal y dónde.

Hay cosas que el parser no mira, y conviene decirlas. No mira que el nivel esté rodeado de
paredes, porque la grilla ya tiene bordes y el borde se comporta como pared. Y no mira que el
nivel tenga solución: eso no es una cuestión de forma, y averiguarlo puede costar mucho. Para los
tres niveles de este capítulo lo averiguó un test, probando todas las secuencias de pasos, de las
más cortas a las más largas, hasta encontrar una que gana:

```text salida=niveles
level  boxes  shortest solution
1      1      4 moves
2      2      15 moves
3      3      20 moves
```
<!-- Generado por ejemplos/cap31/sokoban.test.ts: busca la solución más corta de cada nivel. -->

El parser tiene, además, su ley de ida y vuelta, la del capítulo 22: si un estado tiene tantas
cajas como destinos, escribirlo con `levelToText` y volverlo a leer da el mismo estado. fast-check
la comprueba sobre quinientos estados generados.

<!-- ejemplos/cap31/sokoban.test.ts: "reading what was written gives back the same state". -->

## 31.4. La regla

Ahora la parte que es sólo tuya. Antes de leer la versión del libro, conviene escribir la tuya.

> **A mano.** Te proponemos escribir `step(s, d)`: el estado que sigue a que el jugador intente dar
> un paso hacia `d`. Sólo importan tres celdas: la del jugador, la de adelante y la de atrás de ésa.
> Vale la pena dibujarlas en papel y contar cuántas situaciones distintas hay antes de escribir una
> línea.

```ejercicio ruta=cap31-sokoban/01-el-paso
```

Ésta es la del libro:

```ts id=step
/** Whether the player or a box can step onto `p`: it's floor and there's no box on it. */
export function isFree(s: State, p: Position): boolean {
  const cell = at(s, p);
  return cell.kind === "floor" && !cell.box;
}

/** The same level, with the box that was at `from` now at `to`. Targets stay where they were. */
function moveBox(s: State, from: Position, to: Position): State {
  const taken = update(s, from, (c) => (c.kind === "floor" ? { ...c, box: false } : c));
  return update(taken, to, (c) => (c.kind === "floor" ? { ...c, box: true } : c));
}

/**
 * The state after the player tries to step towards `d`. If there's a wall or the edge of the
 * grid, nothing changes. If there's a box, the player pushes it one cell, but only if that cell
 * is free: a box never pushes another box.
 */
export function step(s: State, d: Action): State {
  const next = neighborIn(s, s.cursor, d);
  if (next === undefined) return s;
  const cell = at(s, next);
  switch (cell.kind) {
    case "wall":
      return s;
    case "floor": {
      if (!cell.box) return withCursor(s, next);
      const beyond = neighborIn(s, next, d);
      if (beyond === undefined || !isFree(s, beyond)) return s;
      return withCursor(moveBox(s, next, beyond), next);
    }
  }
}
```

Se lee como las reglas. `neighborIn` devuelve `undefined` si la celda de adelante queda fuera de
la grilla, y entonces no pasa nada: es la decisión del borde. El `switch` sobre la celda de
adelante no tiene `default`, así que si mañana alguien agrega una clase de celda (un pozo, una
puerta), el compilador va a señalar este lugar (capítulo 9). Si adelante hay piso sin caja, el
jugador camina; si hay una caja, se mira la celda de atrás, y sólo si está libre la caja se mueve.
`moveBox` cambia el campo `box` y deja el campo `target` como estaba: los destinos no se mueven.

`step` no modifica el estado que recibe. Describe otro, con `update` y `withCursor`, que son puras
(capítulo 13). Si el paso no se puede dar, devuelve el mismo estado.

```prediccion
pregunta: "En una fila con el jugador, dos cajas seguidas y después piso (`@$$ `), ¿qué describe `step` hacia el este?"
opciones:
  - "El mismo estado: una caja no empuja a otra"
  - "Las dos cajas una celda más al este, y el jugador detrás"
  - "La primera caja encima de la segunda"
  - "Una falla: el paso no se puede dar"
correcta: "El mismo estado: una caja no empuja a otra"
explicacion: |
  La celda de atrás de la primera caja tiene otra caja, así que `isFree` da falso y `step`
  devuelve `s`. No es una falla: es un paso que no se puede dar, igual que contra una pared.
  "La primera caja encima de la segunda" no se puede ni escribir: una celda tiene a lo sumo una caja.
```

Para ganar, ninguna caja puede quedar fuera de un destino:

```ts id=won
/** Whether the level is solved: no box is off a target. */
export function won(s: State): boolean {
  return positions(s).every((p) => {
    const cell = at(s, p);
    return cell.kind === "wall" || !cell.box || cell.target;
  });
}
```

Y con eso, el juego es un mundo de Rune, la interfaz `World` de la sección 27.2: un estado inicial,
la regla, y cómo se ve cada estado.

```ts id=mundo
/** Sokoban as a Rune world: an initial state, the rule, and how a state looks. */
export function sokoban(initial: State): World<State, Action> {
  return { initial, step, draw: (s) => map(s, symbol) };
}
```

`simulate`, de Rune, recorre un mundo con una lista de acciones y devuelve todos los estados por
los que pasa. Con la solución más corta del primer nivel:

```text salida=primer-nivel-resuelto
west, west, north, east
before                             after (won: true)

  +---+---+---+---+---+---+---+      +---+---+---+---+---+---+---+
4 | # | # | # | # | # | # | # |    4 | # | # | # | # | # | # | # |
3 | # |   |   |   |   |   | # |    3 | # |   |   |   |   |   | # |
2 | # |   | $ | . |   |   | # |    2 | # |   | @ | * |   |   | # |
1 | # |   |   | @ |   |   | # |    1 | # |   |   |   |   |   | # |
0 | # | # | # | # | # | # | # |    0 | # | # | # | # | # | # | # |
  +---+---+---+---+---+---+---+      +---+---+---+---+---+---+---+
    0   1   2   3   4   5   6          0   1   2   3   4   5   6
```
<!-- Generado por ejemplos/cap31/sokoban.test.ts, con simulate y la solución que encontró el test. -->

Es todo el juego. No hay teclado ni pantalla, y no hacen falta para saber si las reglas están
bien.

## 31.5. Lo que tiene que ser verdad siempre

Un ejemplo como el de arriba muestra que la regla funciona en una partida. Las reglas del juego, en
cambio, dicen cosas que valen para **todas** las partidas, y esas cosas se pueden escribir como
leyes del capítulo 22. Son de dos clases.

Las primeras son **invariantes**: lo que ningún paso cambia.

1. La cantidad de cajas no cambia.
2. Las paredes y los destinos no cambian: lo que se mueve es el jugador y las cajas, nunca el
   plano.
3. El jugador está sobre piso libre: nunca sobre una pared, nunca sobre una caja. Es el
   invariante que el tipo dejó abierto en la sección 31.2.
4. El jugador se queda o da exactamente un paso hacia la dirección pedida.
5. A lo sumo se mueve una caja, la que estaba adelante del jugador, y una sola celda.

El quinto es la regla de “no se empujan dos cajas” dicha sin mirar el código: si se movió alguna
caja, cambiaron exactamente dos celdas, la que ahora ocupa el jugador y la siguiente.

Antes de las leyes, el generador, porque una propiedad es tan buena como su generador:

```ts id=generador
/** A cell: three quarters are floor (with a box and a target half the time each), one is wall. */
const cell: fc.Arbitrary<Cell> = fc.oneof(
  { weight: 3, arbitrary: fc.record({ target: fc.boolean(), box: fc.boolean() }).map((c): Cell => ({ kind: "floor", ...c })) },
  { weight: 1, arbitrary: fc.constant<Cell>({ kind: "wall" }) },
);

/**
 * A state of the game: a grid of up to 5 by 5 and the player somewhere on it. The player's
 * cell is made free floor (keeping its target), so the state is one the game can be in.
 */
export const states: fc.Arbitrary<State> = fc
  .record({
    width: fc.integer({ min: 1, max: 5 }),
    height: fc.integer({ min: 1, max: 5 }),
    cells: fc.array(cell, { minLength: 25, maxLength: 25 }),
    player: fc.nat(),
  })
  .map(({ width, height, cells, player }) => {
    const g = map(gridOf(width, height, 0), (_, p): Cell => cells[p.y * width + p.x] ?? { kind: "wall" });
    const p = positions(g)[player % (width * height)] ?? { x: 0, y: 0 };
    const under = at(g, p);
    return withCursor(update(g, p, () => ({ kind: "floor", target: under.kind === "floor" && under.target, box: false })), p);
  });
```

Genera grillas de hasta 5 por 5, con cada celda elegida por separado: tres de cada cuatro son piso,
y en el piso hay caja la mitad de las veces y destino la mitad de las veces. Con esa densidad,
dos cajas seguidas al lado del jugador aparecen seguido, que es justo lo que hace falta para
atrapar al que empuja dos. La celda del jugador se convierte en piso libre, para que el estado sea
uno en el que el juego puede estar (el invariante 3 vale antes del paso).

Dos decisiones del generador merecen un comentario. Genera estados que **ninguna partida
alcanzaría**: cajas encerradas, destinos de más, el jugador aislado. No es un defecto. Las leyes
valen para cualquier estado bien formado, y los estados raros son los que nadie imaginó. Y está
hecho con `map`, sin `chain` ni `filter`, para que fast-check pueda achicar bien los
contraejemplos: cuando encuentra uno, prueba con menos filas, menos columnas y celdas más simples,
y llega a niveles de una o dos filas.

Los invariantes, escritos como funciones que reciben la regla, un estado y una dirección:

```ts id=invariantes
/** The number of boxes doesn't change. */
export function keepsBoxes(step: Step, s: State, d: Direction): boolean {
  return count(step(s, d), hasBox) === count(s, hasBox);
}

/** Walls and targets don't change: what moves is the player and the boxes, never the plan. */
export function keepsThePlan(step: Step, s: State, d: Direction): boolean {
  const after = step(s, d);
  return positions(s).every((p) => {
    const a = at(s, p);
    const b = at(after, p);
    if (a.kind === "wall" || b.kind === "wall") return a.kind === b.kind;
    return a.target === b.target;
  });
}

/** The player stands on free floor: never on a wall, never on a box. */
export function playerOnFreeFloor(step: Step, s: State, d: Direction): boolean {
  const after = step(s, d);
  return isFree(after, after.cursor);
}

/** The player stays, or takes exactly one step towards `d`. */
export function oneStepAtMost(step: Step, s: State, d: Direction): boolean {
  const c = step(s, d).cursor;
  return samePosition(c, s.cursor) || samePosition(c, neighbor(s.cursor, d));
}

/** At most one box moves, and only the one in front of the player, one cell towards `d`. */
export function onlyThePushedBox(step: Step, s: State, d: Direction): boolean {
  const after = step(s, d);
  const changed = positions(s).filter((p) => hasBox(at(s, p)) !== hasBox(at(after, p)));
  if (changed.length === 0) return true;
  const pushed = after.cursor;
  const beyond = neighbor(pushed, d);
  return changed.length === 2 && changed.some((p) => samePosition(p, pushed)) && changed.some((p) => samePosition(p, beyond));
}
```

<!-- Viven en ejemplos/cap31/laws.ts; sokoban.test.ts los corre sobre 2000 estados. -->

Las leyes reciben `step` como parámetro, y no lo importan. Así se pueden correr contra la versión
del libro y contra la de cualquier agente.

```prediccion
pregunta: "Un agente entrega `const step = (s, d) => s`: un paso que nunca cambia nada. ¿Cuántos de los cinco invariantes rompe?"
opciones:
  - "Todos: no hace nada de lo que pide el juego"
  - "Ninguno"
  - "Sólo el cuarto, porque el jugador no se mueve"
correcta: "Ninguno"
explicacion: |
  Si nada cambia, la cantidad de cajas, las paredes, los destinos y el piso del jugador siguen
  iguales, el jugador "se queda" y no se mueve ninguna caja. Los invariantes dicen lo que no
  tiene que pasar; no dicen lo que tiene que pasar.
```

Es la lección de la sección 22.7 en otro traje. Los invariantes son leyes de forma: dicen qué no se
rompe. Para rechazar al que no hace nada hacen falta las leyes que dicen **qué significa** `step`:

```ts id=significado
/** If the cell in front is free, the player walks onto it, and nothing else changes. */
export function walksWhenFree(step: Step, s: State, d: Direction): boolean {
  const next = neighborIn(s, s.cursor, d);
  if (next === undefined || !isFree(s, next)) return true;
  const after = step(s, d);
  return samePosition(after.cursor, next) && positions(s).every((p) => sameCell(at(s, p), at(after, p)));
}

/** If there's a box in front and a free cell behind it, the player pushes it. */
export function pushesWhenItCan(step: Step, s: State, d: Direction): boolean {
  const next = neighborIn(s, s.cursor, d);
  if (next === undefined || !hasBox(at(s, next))) return true;
  const beyond = neighborIn(s, next, d);
  if (beyond === undefined || !isFree(s, beyond)) return true;
  const after = step(s, d);
  return samePosition(after.cursor, next) && hasBox(at(after, beyond)) && !hasBox(at(after, next));
}
```

Las dos sólo dicen algo en una situación: cuando adelante hay piso libre, y cuando adelante hay una
caja con lugar atrás. En las demás devuelven `true`, porque de esas situaciones ya se ocupan los
invariantes. Podés observar que estas leyes se parecen más al código de `step` que los invariantes.
Es inevitable: lo que significa una regla está escrito en la regla. Pero no la repiten. No dicen
cómo encontrar las celdas ni cómo construir el estado nuevo, sólo qué tiene que ser verdad de él.

## 31.6. Tres agentes, siete leyes

Le pedimos `step` a agentes, con las reglas de la sección 31.1. Tres respuestas son plausibles y
están mal, cada una de una manera distinta. Junto con el paso que no hace nada, ésta es la tabla de
qué leyes rompe cada versión, con mil estados generados:

```text salida=que-leyes-rompe
version          breaks
step             none
chainStep        onlyThePushedBox
walkThroughStep  playerOnFreeFloor, pushesWhenItCan
eraseTargetStep  keepsThePlan
stay             walksWhenFree, pushesWhenItCan
```
<!-- Generado por ejemplos/cap31/sokoban.test.ts, con fast-check y la semilla 31. -->

Lo primero que dice la tabla es que **cada error lo atrapa una ley distinta, y ninguna ley atrapa a
todos**. La que empuja en cadena no rompe ningún invariante salvo el quinto. La que borra los
destinos cumple todo lo demás. Si se saca la ley de la única caja, o la del plano, uno de los
agentes pasa.

El primero es el más interesante, porque su código tiene sentido:

```ts id=cadena
/**
 * The state after the player steps towards `d`. Pushes the boxes in front of the player, as
 * long as there is room at the end of the row.
 */
export function chainStep(s: State, d: Action): State {
  const next = neighborIn(s, s.cursor, d);
  if (next === undefined) return s;
  if (isFree(s, next)) return withCursor(s, next);
  // Find the end of the row of boxes.
  let end: Position | undefined = next;
  while (end !== undefined && !isFree(s, end)) {
    const cell = at(s, end);
    if (cell.kind === "wall") return s;
    end = neighborIn(s, end, d);
  }
  if (end === undefined) return s;
  const pushed = update(s, end, (c) => (c.kind === "floor" ? { ...c, box: true } : c));
  return withCursor(
    update(pushed, next, (c) => (c.kind === "floor" ? { ...c, box: false } : c)),
    next,
  );
}
```

Busca el final de la fila de cajas, y si ahí hay lugar, pone una caja al final y saca la del
principio: todas las cajas avanzan una celda. Es más general que lo que se pidió, está bien
escrito y tiene un comentario honesto. Y es otro juego. En el nivel de una fila con dos cajas
seguidas, las dos versiones difieren así:

```text salida=dos-cajas
step                                   chainStep

  +---+---+---+---+---+---+---+---+      +---+---+---+---+---+---+---+---+
2 | # | # | # | # | # | # | # | # |    2 | # | # | # | # | # | # | # | # |
1 | # | @ | $ | $ |   | . | . | # |    1 | # |   | @ | $ | $ | . | . | # |
0 | # | # | # | # | # | # | # | # |    0 | # | # | # | # | # | # | # | # |
  +---+---+---+---+---+---+---+---+      +---+---+---+---+---+---+---+---+
    0   1   2   3   4   5   6   7          0   1   2   3   4   5   6   7
```
<!-- Generado por ejemplos/cap31/sokoban.test.ts. -->

fast-check lo encontró solo, en la ley de la única caja, y lo achicó hasta esto:

```text salida=contraejemplo-cadena
before                 chainStep, towards the east

  +---+---+---+---+      +---+---+---+---+
1 | @ | $ | $ |   |    1 |   | @ | $ | $ |
0 |   |   |   |   |    0 |   |   |   |   |
  +---+---+---+---+      +---+---+---+---+
    0   1   2   3          0   1   2   3
```
<!-- Generado por ejemplos/cap31/sokoban.test.ts, con la semilla 31. Con el step del libro, el estado no cambia. -->

Ninguna pared, ningún destino: el jugador, dos cajas y un piso. Es el caso más chico donde el
error se ve, y es el mismo que alguien habría escrito a mano si se le hubiera ocurrido. A
fast-check no tuvo que ocurrírsele.

> **Revisar al agente.** El segundo agente de la tabla camina sobre una caja que está en su destino.
> Su comentario explica por qué: leyó el tipo con los ojos de la notación de texto, donde `$` y `*`
> son símbolos distintos. La tarea es encontrar la línea, dibujar el estado que describe y
> arreglarlo.

```agente ruta=cap31-sokoban/02-la-caja-en-su-destino
```

## 31.7. La cáscara

Con el núcleo terminado y juzgado, falta lo que convierte las reglas en un juego: una pantalla y
un teclado. Es la parte que más código lleva y la que menos decide, y por eso es la que se delega.
Éste es el pedido que recibió el agente:

> Escribí una cáscara de terminal para Sokoban, en Node, sobre el mundo `sokoban(level)` de
> `sokoban.ts`. Teclas: WASD y las flechas para moverse, `u` para deshacer, `r` para empezar de
> nuevo, `q` o Ctrl+C para salir. Después de cada tecla, dibujá el estado con `world.draw` y la
> cantidad de pasos. Cuando `won` dé verdadero, avisá y terminá. **No escribas reglas del juego**:
> todo cambio de estado pasa por `world.step`. La función principal tiene que poder recibir el
> teclado y la pantalla como parámetros, para que se pueda probar sin una terminal.

La última oración del pedido es la que más importa, y no es una regla del juego: es lo que va a
permitir juzgar la cáscara. Una cáscara que lee `process.stdin` adentro de sí misma sólo se puede
probar sentándose a jugar.

El agente separó la tabla de teclas, que es un valor:

```ts id=teclas
/** WASD or the arrows to move, u to undo, r to restart, q or Ctrl+C to quit. */
export const defaultKeys: ReadonlyMap<string, Command> = new Map([
  ["w", move("north")],
  ["\u001b[A", move("north")],
  ["s", move("south")],
  ["\u001b[B", move("south")],
  ["d", move("east")],
  ["\u001b[C", move("east")],
  ["a", move("west")],
  ["\u001b[D", move("west")],
  ["u", { kind: "undo" }],
  ["r", { kind: "restart" }],
  ["q", { kind: "quit" }],
  ["\u0003", { kind: "quit" }],
]);
```

y la partida, que es una función que recibe el nivel, la entrada y la salida, y devuelve una
promesa de cómo terminó:

```ts id=play
/** Plays a level: reads keys from `input`, draws on `output`, and says how the game ended. */
export function play(
  level: State,
  input: NodeJS.ReadableStream,
  output: NodeJS.WritableStream,
  keys: ReadonlyMap<string, Command> = defaultKeys,
): Promise<Outcome> {
  const world = sokoban(level);
  const history: State[] = [world.initial];
  const current = (): State => history[history.length - 1] ?? world.initial;

  const render = (): void => {
    const board = gridToText(world.draw(current()), (t) => t);
    output.write(`\u001b[2J\u001b[H${board}\nmoves: ${history.length - 1}   wasd/arrows move, u undo, r restart, q quit\n`);
  };

  return new Promise((resolve) => {
    const finish = (kind: Outcome["kind"]): void => {
      input.removeListener("data", onData);
      input.removeListener("end", onEnd);
      resolve({ kind, state: current(), moves: history.length - 1 });
    };
    const onEnd = (): void => finish("closed");
    const onData = (chunk: Buffer | string): void => {
      for (const command of decode(chunk.toString(), keys)) {
        switch (command.kind) {
          case "move": {
            const next = world.step(current(), command.direction);
            if (!sameGrid(next, current())) history.push(next);
            break;
          }
          case "undo":
            if (history.length > 1) history.pop();
            break;
          case "restart":
            history.splice(1);
            break;
          case "quit":
            render();
            finish("quit");
            return;
        }
        if (won(current())) {
          render();
          output.write(`Solved in ${history.length - 1} moves.\n`);
          finish("solved");
          return;
        }
      }
      render();
    };
    input.on("data", onData);
    input.on("end", onEnd);
    render();
  });
}
```

Lo que hace está a la vista. Guarda la historia como una lista de estados, y el estado actual es
el último. Una flecha llama a `world.step` y, si el estado cambió, lo agrega a la historia.
Deshacer es sacar el último; empezar de nuevo, quedarse con el primero. Ninguna de las dos cosas
necesitó una regla nueva, porque los estados son valores que se pueden guardar. Después de cada
tecla pregunta `won`, y si da verdadero, dibuja, avisa y termina.

La terminal real la pone otro archivo, que también escribió el agente:

```ts id=main
import { levels } from "./levels.ts";
import { play } from "./shell.ts";
import { parseLevel } from "./sokoban.ts";

const chosen = levels[Number(process.argv[2] ?? "1") - 1];
const parsed = parseLevel(chosen ?? "");
if (parsed.kind === "invalid") {
  console.error(`That isn't a level: ${parsed.reason}`);
  process.exit(1);
}

// Raw mode: every key arrives as soon as it's pressed, without Enter and without echo.
const raw = process.stdin.isTTY;
if (raw) process.stdin.setRawMode(true);
try {
  const outcome = await play(parsed.state, process.stdin, process.stdout);
  console.log(`${outcome.kind} after ${outcome.moves} moves`);
} finally {
  // Leave the terminal the way it was found, even if something went wrong.
  if (raw) process.stdin.setRawMode(false);
  process.stdin.pause();
}
```

El modo crudo hace que cada tecla llegue apenas se aprieta, sin Enter y sin que se vea en la
pantalla. El `finally` devuelve la terminal como estaba, aunque algo salga mal. Con eso, el juego
se juega con `pnpm exec tsx ejemplos/cap31/main.ts` (el apéndice A explica los comandos).

## 31.8. Juzgar la cáscara

Son algo más de cien líneas de código ajeno. Leerlas enteras con la lista del capítulo 12 es
posible, y en un programa tan chico conviene hacerlo alguna vez. Pero el orden importa. Lo primero
no es leer las líneas: es preguntar qué puede romper la cáscara, y comprobarlo desde afuera.

### Que no decida nada

La primera pregunta se contesta mirando la interfaz, no el código, como en el capítulo 17: ¿qué
importa la cáscara del núcleo? `sokoban` y `won`, nada más. No importa `at`, ni `update`, ni
`isFree`. Si los importara, estaría mirando celdas, y una cáscara que mira celdas está decidiendo
algo. Un agente que “optimiza” revisando las paredes antes de llamar a `step` escribe una segunda
copia de la regla, y dos copias de una regla terminan diciendo cosas distintas.

**Una cáscara que no decide nada no puede romper el juego: a lo sumo puede mostrarlo mal o
entender mal una tecla.** Eso achica mucho lo que hay que comprobar.

### Que sea fiel al núcleo

Lo que sí puede hacer mal es traducir. Que la `w` mueva al norte, que deshacer deshaga, que la
partida termine cuando se gana. Eso se comprueba como lo comprobaría un jugador: apretando teclas.
La prueba le pasa a la cáscara una entrada y una salida de mentira, las dos `PassThrough` de Node,
escribe las teclas y espera a que termine:

```ts id=guion
/** Plays `level` with these keystrokes, one chunk each, and then closes the input. */
async function scripted(
  start: State,
  keystrokes: readonly string[],
  keys: ReadonlyMap<string, Command> = defaultKeys,
): Promise<{ readonly outcome: Outcome; readonly screen: string }> {
  const input = new PassThrough();
  const output = new PassThrough();
  let screen = "";
  output.on("data", (chunk: Buffer) => (screen += chunk.toString()));
  const game = play(start, input, output, keys);
  for (const k of keystrokes) input.write(k);
  input.end();
  return { outcome: await game, screen };
}
```

Con eso se escriben ejemplos (resolver el primer nivel, deshacer, salir con Ctrl+C) y, mejor, una
propiedad: **para cualquier secuencia de teclas de movimiento, la cáscara termina donde el núcleo
dice que hay que terminar**.

```ts id=fiel
/** What the request says each key means. Written from the request, not from the shell. */
const meaning: Readonly<Record<string, Direction>> = {
  w: "north", "\u001b[A": "north",
  s: "south", "\u001b[B": "south",
  d: "east", "\u001b[C": "east",
  a: "west", "\u001b[D": "west",
};
const moveKeys = fc.array(fc.constantFrom(...Object.keys(meaning)), { maxLength: 12 });

/** The state the core reaches with those keys: the first one that's won, or the last one. */
function expected(start: State, keys: readonly string[]): State {
  const visited = simulate(sokoban(start), keys.map((k) => meaning[k] ?? "north"));
  return visited.find(won) ?? visited[visited.length - 1] ?? start;
}

/** The shell is faithful to the core: with any keys, it ends where the core says. */
const faithful = (start: State, keys: ReadonlyMap<string, Command>) =>
  fc.asyncProperty(moveKeys, async (ks) => {
    const { outcome } = await scripted(start, ks, keys);
    return sameGrid(outcome.state, expected(start, ks));
  });
```

La tabla `meaning` es la pieza clave, y está escrita **a partir del pedido, no de la cáscara**. Si
la prueba usara `defaultKeys`, la tabla del agente, comprobaría que la cáscara hace lo que la
cáscara dice: la ley que repite el código, del capítulo 22. Y `expected` no simula la cáscara:
corre el núcleo con `simulate` y se queda con el primer estado ganado, porque el pedido dice que
ahí la partida termina.

La primera respuesta del agente no pasaba esta propiedad. fast-check lo dijo así:

```text salida=informe-fiel
Property failed after 1 tests
{ seed: 31, path: "0:1:0:0", endOnFailure: true }
Counterexample: [["w"]]
Shrunk 3 time(s)

Hint: Enable verbose mode in order to have the list of all failing values encountered during the run
```
<!-- Generado por ejemplos/cap31/shell.test.ts: el mensaje real de fast-check, con la semilla 31. -->

Una sola tecla, la `w`, en el segundo nivel. Esto es lo que dice el núcleo y lo que hizo la
cáscara:

```text salida=w-al-reves
what the core says for north           what the first answer does with w

  +---+---+---+---+---+---+---+---+      +---+---+---+---+---+---+---+---+
5 | # | # | # | # | # | # | # | # |    5 | # | # | # | # | # | # | # | # |
4 | # |   |   |   | # |   |   | # |    4 | # |   |   |   | # |   |   | # |
3 | # |   | $ | $ |   |   | . | # |    3 | # |   | $ |   |   |   | . | # |
2 | # |   |   | @ | # |   |   | # |    2 | # |   |   | $ | # |   |   | # |
1 | # | . |   |   |   |   |   | # |    1 | # | . |   | @ |   |   |   | # |
0 | # | # | # | # | # | # | # | # |    0 | # | # | # | # | # | # | # | # |
  +---+---+---+---+---+---+---+---+      +---+---+---+---+---+---+---+---+
    0   1   2   3   4   5   6   7          0   1   2   3   4   5   6   7
```
<!-- Generado por ejemplos/cap31/shell.test.ts. -->

El agente había mapeado la flecha de arriba y la `w` al sur. Su razón, en un comentario, era que
“en las filas de la pantalla, arriba es y menos uno”. Es verdad en casi todas las bibliotecas de
gráficos, y es falso en Rune, donde el norte suma uno a `y` (capítulo 5). La había probado
apretando teclas y mirando que el dibujo cambiara, y cambiaba. Lo que no había comprobado es que
cambiara **hacia donde dice el núcleo**. Una vez arreglado, la propiedad pasa con doscientas
secuencias de teclas, y el ejemplo de resolver el primer nivel termina así:

```text salida=cascara-resuelto
  +---+---+---+---+---+---+---+
4 | # | # | # | # | # | # | # |
3 | # |   |   |   |   |   | # |
2 | # |   | @ | * |   |   | # |
1 | # |   |   |   |   |   | # |
0 | # | # | # | # | # | # | # |
  +---+---+---+---+---+---+---+
    0   1   2   3   4   5   6
moves: 4   wasd/arrows move, u undo, r restart, q quit
Solved in 4 moves.

(solved, 4 moves)
```
<!-- Generado por ejemplos/cap31/shell.test.ts: el último dibujo de la cáscara, con las teclas a, flecha izquierda, w y d. -->

### Lo que no se ve desde afuera

Hay cosas que la prueba con teclas no puede ver, y es bueno decirlas en voz alta en lugar de
creer que están cubiertas.

| Pregunta | Cómo se contesta |
|---|---|
| ¿La cáscara decide algo? | Mirando qué importa del núcleo |
| ¿Cada tecla hace lo que dice el pedido? | La propiedad de fidelidad, con la tabla del pedido |
| ¿Deshacer, empezar de nuevo y salir funcionan? | Ejemplos con teclas guionadas |
| ¿Termina cuando se gana, y no antes? | La propiedad: `expected` corta en el primer estado ganado |
| ¿Devuelve la terminal como estaba? | Leyendo `main.ts`: el `finally`. Y probando Ctrl+C a mano |
| ¿Se entiende lo que se ve? | Jugando. Es una cuestión de gusto, y es tuya |

Las últimas dos filas no tienen juez automático. Pero podés observar cuánto se achicaron: lo que
queda para mirar a mano son unas veinte líneas de `main.ts` y el aspecto de la pantalla, no las
reglas. **El control no desapareció: se concentró en el núcleo**, que es donde está lo que importa,
y donde vos escribiste las leyes.

## 31.9. Los tres momentos de este capítulo

> **A mano.** `step`, la regla del juego, con el juez del libro: un caso por regla y los cinco
> invariantes corridos con fast-check. Es el ejercicio de la sección 31.4.

> **Revisar al agente.** La versión que camina sobre la caja en su destino, de la sección 31.6.
> Pasa catorce de los dieciséis casos del juez.

> **Delegar con filtro.** Las leyes de `step`. Primero los invariantes solos, para ver cuál de
> las cuatro respuestas guardadas se escapa; después las leyes que dicen qué significa.

```ejercicio ruta=cap31-sokoban/03-las-leyes-del-paso
```

## Ejercitación

1. **El jugador como dato.** Se trata de reescribir `Cell` con el jugador adentro de la celda (un
   campo `occupant` con tres variantes), y después `step`. ¿Qué invariante de la sección 31.5 dejás
   de necesitar? ¿Cuál nuevo aparece? Podés escribirlo como ley y correrlo con el generador
   adaptado.

2. **Contar empujones.** Muchas versiones del juego cuentan, además de los pasos, los empujones.
   ¿Dónde va ese número: en el estado, en la cáscara, o en ninguno de los dos porque se puede
   calcular de la historia? Falta escribir la función que lo calcula a partir de dos estados
   seguidos.

3. **Un pozo.** La tarea es agregar a `Cell` una variante `{ kind: "pit" }`: una caja empujada a un
   pozo lo tapa y se vuelve piso; el jugador no puede entrar a un pozo abierto. Antes de tocar
   `step`, conviene compilar: ¿dónde te avisa el compilador? ¿Qué invariante de la sección 31.5 deja
   de ser cierto? ¿Cómo queda reescrito?

4. **Cajas trabadas.** Una caja que no está en un destino y quedó en un rincón (dos paredes vecinas
   que forman un ángulo) no se puede mover nunca más, y el nivel ya no tiene solución. Se pide
   escribir `stuck(s): boolean`. ¿Qué ley la relaciona con `step`? (Pista: si `stuck(s)`, también
   `stuck(step(s, d))`.)

5. **Otra cáscara.** Te proponemos pedirle a un agente una cáscara para el navegador sobre el mismo
   `World`, con el mismo pedido de la sección 31.7 cambiando la terminal por una página. ¿Qué parte
   de la prueba de fidelidad podés reusar tal cual? ¿Qué tuviste que cambiar para poder pasarle
   teclas guionadas?

6. **El parser, con líneas.** Los motivos de `parseLevel` dicen la posición en coordenadas de la
   grilla, `(4, 1)`. Una persona que escribe un nivel en un editor piensa en líneas y columnas de
   texto. La tarea es cambiar los motivos para que digan la línea, y escribir el test que lo
   comprueba. ¿Cambia alguna ley?

7. **Un solucionador.** El test de la sección 31.3 encuentra la solución más corta probando todo.
   Pensémoslo como en el capítulo 1: ¿qué es el generador y qué es el filtro? ¿Por qué con diez
   cajas deja de ser práctico?

8. **Para discutir.** “La cáscara la escribe el agente” suena a que la cáscara no importa. ¿Es
   así? ¿Qué pasaría con un juego cuyas reglas están perfectas y cuya pantalla nadie entiende? ¿Qué
   parte de eso puede juzgar un test?

## Lo que el agente no decide por vos

Qué es el juego. Un agente puede escribir la pantalla, el teclado, la historia para deshacer y
hasta una regla más general que la que pediste, la que empuja filas enteras de cajas, con buenos
nombres y un comentario honesto. Lo que no puede decidir es que esa regla es otro juego. Elegir
qué invariantes cierra el tipo y cuáles quedan para un chequeo, escribir las leyes que dicen qué
significa un paso, armar la tabla de teclas desde el pedido y no desde la cáscara, y decidir qué
queda para mirar a mano: eso es el núcleo, y es tuyo aunque cada línea del programa la haya
escrito otro.

## Referencias

- **JSoko (s. f.).** *Level format*. https://jsokoapplet.sourceforge.io/sokoban/level-format.html
- **King, A. (2019).** “Parse, don't validate”.
  https://lexi-lambda.github.io/blog/2019/11/05/parse-don-t-validate/
- **Sawady O'Connor, F. (2026).** “Primero el filtro, después el generador”. blog.ragnagrok.com.
  https://blog.ragnagrok.com/es/2026-10-26-primero-el-filtro-despues-el-generador. Sobre el
  núcleo puro que decide y la cáscara que hace.
- **Sawady O'Connor, F. (2026).** “No desaparece el control, se concentra”. blog.ragnagrok.com.
  https://blog.ragnagrok.com/es/2026-10-30-no-desaparece-el-control-se-concentra
- **Wikipedia (s. f.).** “Sokoban”. https://en.wikipedia.org/wiki/Sokoban. Sobre su creación por
  Hiroyuki Imabayashi (1981) y la primera versión comercial de Thinking Rabbit (diciembre de 1982).
