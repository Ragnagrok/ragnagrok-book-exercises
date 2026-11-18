---
capitulo: 27
titulo: "Núcleo y cáscara"
parte: "V · Trabajar con agentes"
bajada: "Separar lo que decide de lo que hace: un núcleo puro, chico y probado con propiedades, y una cáscara fina que habla con el mundo. Por qué antes de reescribir algo con agentes hay que poder decir qué tiene que ser verdad, y cómo un modelo que nunca llega a producción hace de oráculo."
estado: borrador
publicar: true
---

# 27. Núcleo y cáscara

Desde el capítulo 5 venís usando una idea sin nombrarla. Un programa de Rune mueve el cursor, pone
marcas, falla; por dentro está lleno de efectos. Pero `run` no cambia nada: recibe una grilla y
**devuelve** otra. Por eso se puede comparar, testear, generar con fast-check. Este capítulo le
pone nombre a esa idea y la lleva a programas que sí tocan el mundo: bases de datos, teclados,
pantallas, sucursales que canjean al mismo tiempo.

Al terminarlo vas a poder separar un programa en un **núcleo** que decide y una **cáscara** que
hace, probar el núcleo con propiedades, reconocer qué errores no se pueden arreglar adentro del
núcleo, y usar un modelo ejecutable como oráculo para lo que escribe un agente. Y vas a tener un
argumento para algo que se escucha cada vez más: “reescribamos todo con agentes”. Primero el
filtro. Después, si hace falta, el generador.

## 27.1. Decidir y hacer

En 2012, Gary Bernhardt le puso un nombre a una forma de organizar programas que circulaba desde
antes: *functional core, imperative shell*, núcleo funcional y cáscara imperativa. La idea es
separar dos cosas que casi siempre aparecen mezcladas: **decidir** y **hacer**.

El núcleo decide. Recibe un hecho (“se vendió este código”, “alguien apretó la flecha para
arriba”) y devuelve qué hay que hacer. Pero no lo hace él: no escribe en la base de datos, no
manda mails, no mira la hora. Recibe datos y devuelve datos. La cáscara hace: lee lo que pasa
afuera, se lo pasa al núcleo y ejecuta lo que el núcleo decidió.

> **Leer con atención.** El **núcleo** de un programa es la parte que decide: funciones puras que
> reciben el estado y lo que pasó, y devuelven el estado nuevo y lo que hay que hacer. La
> **cáscara** es la parte que hace: lee el mundo, llama al núcleo y lleva a cabo sus decisiones.
> **El núcleo no toca el mundo; la cáscara no decide.**

¿Para qué la separación? Porque un núcleo así es lo más fácil de entender y de probar que existe.
Con los mismos datos devuelve lo mismo, no depende de qué hay en la base ni de qué hora es, y se
puede probar miles de veces por segundo sin levantar nada. La idea no es un capricho académico:
hay implementaciones serias de protocolos de red, como quinn para QUIC (el protocolo de HTTP/3) o
str0m para WebRTC, escritas como núcleos que nunca tocan la red. Les pasás los bytes que
llegaron y te devuelven los bytes que hay que mandar. En el mundo de Rust a eso se le dice
*sans-IO*, “sin entrada ni salida”.

Y Rune ya era así. Un programa del cursor está lleno de comandos, pero `run` lo corre sobre una
copia y devuelve el resultado como un valor. Todo lo que hiciste en la Parte IV (los jueces, los
tests, las propiedades sobre grillas generadas) funcionó porque el mundo de Rune es un valor.

## 27.2. La forma de un mundo

Rune tiene, para los programas que reaccionan a lo que pasa, una interfaz con tres partes:

```ts id=world
export interface World<State, Action> {
  readonly initial: State;
  /** The state that follows `state` when `action` happens. It must be a pure function. */
  step(state: State, action: Action): State;
  /** What a state looks like: the text of each cell (shown with `gridToText(g, (t) => t)`). */
  draw(state: State): Grid<string>;
}
```
<!-- Es rune/src/world.ts; ejemplos/cap27/nucleo.test.ts comprueba que cada línea está ahí. -->

Un estado inicial, una regla `step` que dice cómo cambia el estado con cada acción, y una función
`draw` que dice cómo se ve un estado. Las tres son núcleo: ninguna lee un teclado ni escribe en
una pantalla. Rune trae también `simulate(world, actions)`, que aplica las acciones una por una y
devuelve todos los estados por los que pasa.

El ejemplo más chico es un cursor que pinta. El estado es una grilla de marcas; una acción es
moverse o poner una marca de un color.

```ts id=painter
/** What the person can do: move the cursor, or put a mark of a color on its cell. */
export type Action = { readonly kind: "move"; readonly direction: Direction } | { readonly kind: "paint"; readonly color: Color };

/** A world where the state is a grid of marks, and each action is a move or a paint. */
export function painter(initial: Grid<Marks>): World<Grid<Marks>, Action> {
  return {
    initial,
    step(g, action) {
      const r = run((c) => {
        switch (action.kind) {
          case "move":
            c.move(action.direction);
            break;
          case "paint":
            c.put(action.color);
            break;
        }
      }, g);
      // Moving off the edge fails: the world ignores that action and stays as it was.
      return r.kind === "ok" ? r.grid : g;
    },
    draw: (g) => map(g, (m) => marksToText(m)),
  };
}
```
<!-- Vive en ejemplos/cap27/painter.ts. -->

Si mirás el `step`, vas a ver que adentro usa el cursor, con sus comandos de siempre, y sin embargo
es una función pura. Recibe una grilla y devuelve otra, porque `run` trabaja sobre una copia. Y
tiene una decisión de diseño escrita en un comentario: si el movimiento se sale de la grilla, el
mundo ignora la acción. Es una regla del juego, y vive en el núcleo.

La cáscara es lo que conecta ese mundo con una persona. Necesita dos cosas de afuera: las teclas
que llegan y un lugar donde mostrar la pantalla. Las pedimos como una interfaz, `Terminal`, y la
cáscara entera es esto:

```ts id=play
/** What the shell needs from the outside: keys that come in, and a place to show a screen. */
export interface Terminal {
  readonly keys: Iterable<string>;
  show(screen: string): void;
}

/** The shell: for each key, ask the core for the next state and show what the core draws. */
export function play<State, Act>(world: World<State, Act>, toAction: (key: string) => Act | undefined, terminal: Terminal): State {
  let state = world.initial;
  terminal.show(gridToText(world.draw(state), (t) => t));
  for (const key of terminal.keys) {
    const action = toAction(key);
    if (action === undefined) continue;
    state = world.step(state, action);
    terminal.show(gridToText(world.draw(state), (t) => t));
  }
  return state;
}
```
<!-- Vive en ejemplos/cap27/painter.ts. -->

`toAction` traduce una tecla a una acción: `w`, `a`, `s` y `d` mueven; `r` y `b` pintan de rojo y de
azul; cualquier otra tecla no significa nada. Con una grilla vacía de 4 por 3 y las teclas `r`,
`d`, `d`, `b`, `w`, `r`, `x`, `d`, `d`, la última pantalla que muestra `play` es ésta:

```text salida=pintor
  +----+----+----+----+
2 |    |    |    |    |
1 |    |    | R1 | @  |
0 | R1 |    | B1 |    |
  +----+----+----+----+
    0    1    2    3
```
<!-- Generado por ejemplos/cap27/nucleo.test.ts, con una terminal de mentira que guarda las pantallas. -->

```prediccion
pregunta: "Con esas teclas, ¿cuántas pantallas muestra `play`, contando la del principio?"
opciones:
  - "Diez: una al principio y una por tecla"
  - "Nueve: una al principio y una por cada tecla que significa algo, aunque no cambie nada"
  - "Ocho: la última `d` se sale de la grilla, así que el programa falla y no muestra nada más"
  - "Siete: no se muestra una pantalla si el estado no cambió"
correcta: "Nueve: una al principio y una por cada tecla que significa algo, aunque no cambie nada"
explicacion: |
  La `x` no significa nada y `play` la saltea. La última `d` sí es una acción: el núcleo intenta
  mover al este desde el borde, el movimiento falla adentro de `run`, y `step` devuelve la misma
  grilla. Nada falla afuera, y `play` muestra otra vez la misma pantalla. Decidir qué hacer con
  un movimiento imposible fue del núcleo; la cáscara ni se enteró.
```

La terminal de esa prueba es de mentira: sus teclas son una lista y sus pantallas se guardan en
otra. Una terminal de verdad, que lee el teclado de la computadora, es otro objeto con la misma
interfaz, y es el tipo de código que conviene delegar: mecánico, parecido a cualquier otro, y sin
ninguna regla del juego adentro.

¿Y cómo se revisa una cáscara que escribió otro? No línea por línea. Con una ley: **la cáscara no
decide nada**. Termina donde termina `simulate`, y muestra exactamente lo que dibuja el núcleo.

```ts id=shell-law
test("the shell decides nothing: it ends where simulate ends, and shows what the core draws", () => {
  const anyKey = fc.constantFrom("w", "a", "s", "d", "r", "b", "x");
  fc.assert(
    fc.property(fc.array(anyKey, { maxLength: 30 }), (keys) => {
      const screens: string[] = [];
      const final = play(world, keyToAction, { keys, show: (s) => screens.push(s) });
      const actions = keys.flatMap((k) => keyToAction(k) ?? []);
      const states = simulate(world, actions);
      const drawn = states.map((s) => gridToText(world.draw(s), (t) => t));
      return sameGrid(final, states[states.length - 1] ?? world.initial) && sameValue(screens, drawn);
    }),
  );
});
```
<!-- Vive en ejemplos/cap27/nucleo.test.ts y pasa en check.sh. -->

Si un agente “mejora” la cáscara y, de paso, le agrega una regla (que no se pueda pintar dos
veces la misma celda, que el cursor dé la vuelta por el borde), esa ley lo rechaza. Las reglas
van en el núcleo, donde se ven y se prueban.

## 27.3. Un núcleo de verdad

El pintor es un juguete. Para ver dónde importa la separación conviene un sistema con dinero
adentro. El artículo “Primero el filtro, después el generador” usa uno que su autor conoce bien:
una plataforma de gift cards, vouchers y descuentos, hecha con Laravel, un framework web de PHP.

La mayor parte de un sistema así es cáscara: el portal de cada comercio, los usuarios y permisos,
las planillas que se suben, los reportes que se bajan. Mucho código, parecido al de cualquier
aplicación web. Si algo ahí sale mal, se ve enseguida. Y hay un núcleo chico donde está el riesgo
de verdad: el ciclo de vida de cada código (disponible, vendido, canjeado, vencido), los saldos,
los vencimientos, cuánto se le paga a cada comercio. **Un error en la cáscara es un botón que no
funciona; un error en el núcleo es un código canjeado dos veces**, y nadie lo ve hasta que alguien
hace las cuentas.

Las tarjetas de regalo ya aparecieron en el capítulo 20, con tres estados y un saldo, para mostrar
qué ve el compilador. Acá crecen: el ciclo de vida completo tiene un cuarto estado, el código
canjeado, y es eso lo que el núcleo tiene que cuidar. Como núcleo, en TypeScript:

```ts id=types
/** Where a code is in its life. */
export type Code = "available" | "sold" | "redeemed" | "expired";

/** What can happen to a code. */
export type Event = "sale" | "redemption" | "expiry";

/** What the core decides has to be done. The core doesn't do it: the shell does. */
export type Command = { readonly kind: "notify"; readonly code: Code } | { readonly kind: "reject"; readonly event: Event };

/** The new state, and what has to be done. */
export interface Decision {
  readonly next: Code;
  readonly commands: readonly Command[];
}
```

```ts id=step
/** The core: what happens to a code in state `code` when `event` happens. */
export function step(code: Code, event: Event): Decision {
  switch (code) {
    case "available":
      if (event === "sale") return { next: "sold", commands: [{ kind: "notify", code: "sold" }] };
      if (event === "expiry") return { next: "expired", commands: [] };
      return rejected(code, event);
    case "sold":
      if (event === "redemption") return { next: "redeemed", commands: [{ kind: "notify", code: "redeemed" }] };
      if (event === "expiry") return { next: "expired", commands: [] };
      return rejected(code, event);
    case "redeemed":
    case "expired":
      return rejected(code, event);
  }
}

/** Nothing changes, and the event is rejected. */
function rejected(code: Code, event: Event): Decision {
  return { next: code, commands: [{ kind: "reject", event }] };
}
```
<!-- Vive en ejemplos/cap27/giftcard.ts; es el núcleo en Rust del repo del artículo, portado. -->

Las variantes del capítulo 14 hacen casi todo el trabajo. Un código está en uno de cuatro
estados; le pueden pasar tres cosas; los comandos son avisar o rechazar. Las doce combinaciones,
tal como las decide `step`:

```text salida=tabla-del-nucleo
state      event       next      commands
---------- ----------- --------- -----------------
available  sale        sold      notify sold
available  redemption  available reject redemption
available  expiry      expired   -
sold       sale        sold      reject sale
sold       redemption  redeemed  notify redeemed
sold       expiry      expired   -
redeemed   sale        redeemed  reject sale
redeemed   redemption  redeemed  reject redemption
redeemed   expiry      redeemed  reject expiry
expired    sale        expired   reject sale
expired    redemption  expired   reject redemption
expired    expiry      expired   reject expiry
```
<!-- Generado por ejemplos/cap27/nucleo.test.ts, que llama a step con las doce combinaciones. -->

El `switch` sobre el estado no tiene `default`, y eso es a propósito. Si mañana alguien agrega un
quinto estado y se olvida de decir qué pasa con él, el compilador lo frena:

```ts rechazado espera=TS2366 id=fifth-state
// Somebody adds a fifth state and forgets to say what happens with it.
type Code = "available" | "sold" | "redeemed" | "expired" | "cancelled";
type Event = "sale" | "redemption" | "expiry";
type Command = { readonly kind: "notify"; readonly code: Code } | { readonly kind: "reject"; readonly event: Event };
interface Decision {
  readonly next: Code;
  readonly commands: readonly Command[];
}

function rejected(code: Code, event: Event): Decision {
  return { next: code, commands: [{ kind: "reject", event }] };
}

export function step(code: Code, event: Event): Decision {
  switch (code) {
    case "available":
      if (event === "sale") return { next: "sold", commands: [{ kind: "notify", code: "sold" }] };
      if (event === "expiry") return { next: "expired", commands: [] };
      return rejected(code, event);
    case "sold":
      if (event === "redemption") return { next: "redeemed", commands: [{ kind: "notify", code: "redeemed" }] };
      if (event === "expiry") return { next: "expired", commands: [] };
      return rejected(code, event);
    case "redeemed":
    case "expired":
      return rejected(code, event);
  }
}
```

```text
error TS2366: Function lacks ending return statement and return type does not include 'undefined'.
```
<!-- Verificado por ejemplos/cap27/rechazados/fifth-state.ts (check.sh) y por el bloque de arriba. -->

El mensaje es indirecto (“a la función le falta un `return` al final”), pero señala el lugar
justo: hay un estado para el que `step` no dice nada. Es el caso olvidado del capítulo 9.

> **Para ampliar.** Sobre los eventos, este `step` sí tiene una red: el `return rejected(...)` del
> final de cada caso rechaza cualquier evento que no sea una regla, incluido uno que se agregue
> mañana. El núcleo en Rust del artículo tiene una red así para todo: su última rama,
> `(c, e) => (c, vec![Comando::Rechazar(e)])`, atrapa cualquier combinación. El artículo dice que un
> quinto estado olvidado no compila; lo probamos en su repo, y **el núcleo compila igual**: la
> última rama rechaza en silencio todo lo que tenga que ver con el estado nuevo. El compilador se
> queja, pero en otro lado: en la cáscara, en la función que convierte un estado en el texto que se
> guarda en la base. Una red que atrapa todo es cómoda, y es también un lugar donde un olvido no
> hace ruido. ¿Dónde preferís que haga ruido?

## 27.4. Que el núcleo no pueda tocar el mundo

Separar decidir de hacer es una buena intención. El problema es que las intenciones se olvidan,
sobre todo si el que escribe es un agente apurado por hacer pasar un test. ¿Qué impide que mañana
aparezca, en medio del núcleo, una lectura de archivo “porque era más fácil”?

En el repo del artículo, que es de Rust, lo impide la lista de dependencias: el núcleo vive en su
propio paquete, que no depende de ninguna biblioteca de base de datos ni de red. Pero el artículo
tuvo que corregirse el 30 de octubre de 2026, porque esa lista vacía no alcanzaba: la biblioteca
estándar de Rust viene siempre, y trae archivos, red y reloj. Hicieron falta dos líneas más, una
que deja afuera la biblioteca estándar y otra que prohíbe el código `unsafe`, la puerta para
llamar directo a C. Se descubrió como casi todas las correcciones de este libro: convirtiendo el
texto en código que corre.

El TypeScript del libro tiene algo parecido, por su configuración (capítulos 3 y 20). El compilador
conoce el lenguaje (la biblioteca `es2022`) y nada más: ni las APIs de Node ni las del navegador.
Un núcleo que quiere leer un archivo no tiene con qué:

```ts rechazado espera=TS2307 id=core-reads-a-file
// The core reads the expiry policy from a file "because it was easier".
import { readFileSync } from "node:fs";

export function expiryDays(): number {
  return Number(readFileSync("policy.txt", "utf8"));
}
```

```text
error TS2307: Cannot find module 'node:fs' or its corresponding type declarations.
```
<!-- Verificado por ejemplos/cap27/rechazados/core-reads-a-file.ts (check.sh). -->

Y tampoco tiene consola:

```ts rechazado espera=TS2584 id=core-logs
// The core writes to the console to "see what it decided".
export function step(code: string, event: string): string {
  console.log(`step ${code} ${event}`);
  return code;
}
```

```text
error TS2584: Cannot find name 'console'. Do you need to change your target library? Try changing the 'lib' compiler option to include 'dom'.
```
<!-- Verificado por ejemplos/cap27/rechazados/core-logs.ts (check.sh). -->

Pero el lenguaje mismo trae dos efectos que ninguna configuración saca: el reloj y el azar. Esto
compila sin una queja:

```ts id=reloj
/** Whether a code sold at `soldAt` (in milliseconds) is more than a year old. It reads the clock. */
export function pastExpiry(soldAt: number): boolean {
  return Date.now() - soldAt > 365 * 24 * 60 * 60 * 1000;
}
```
<!-- ejemplos/cap27/nucleo.test.ts compila este bloque con el TypeScript del libro y comprueba que no hay errores. -->

```prediccion
pregunta: "Un agente agrega al núcleo `const today = Date.now()` para decidir si un código venció. ¿Qué pasa?"
opciones:
  - "No compila: el TypeScript del libro no conoce las APIs de Node ni del navegador"
  - "Compila, y el núcleo deja de ser puro: con los mismos datos puede decidir distinto según cuándo corre"
  - "Compila, y no hay problema: la hora no es un efecto, es un dato"
  - "El lint lo rechaza, como rechaza el `any`"
correcta: "Compila, y el núcleo deja de ser puro: con los mismos datos puede decidir distinto según cuándo corre"
explicacion: |
  `Date` es parte del lenguaje (está en `es2022`), igual que `Math.random`. Ni el compilador
  ni el lint del libro lo frenan. Leer la hora sí es un efecto: el resultado depende de algo que
  no está en los argumentos. Lo que se hace con un núcleo puro es recibir la hora como dato,
  `pastExpiry(soldAt, now)`, y dejar que la cáscara la lea.
```

Es la misma lección que la corrección del artículo: **la lista de lo que no se puede usar es
siempre más corta de lo que parece**. Para cerrar lo que queda, el repo de Rust tiene una
compuerta, un script que la integración continua corre en cada cambio y que rechaza el núcleo si
declara una dependencia o pierde sus dos líneas. Acá la compuerta puede ser un test que lee el
código del núcleo:

```ts id=gate
test("the gate: the core imports nothing, and doesn't reach for the clock, chance or the console", () => {
  const core = readFileSync(new URL("./giftcard.ts", import.meta.url), "utf8");
  expect(core).not.toMatch(/^\s*import\b/m);
  for (const name of ["Date", "Math.random", "console", "fetch", "process", "globalThis"]) {
    expect(core.includes(name), `the core mentions ${name}`).toBe(false);
  }
});
```
<!-- Vive en ejemplos/cap27/nucleo.test.ts y pasa en check.sh. -->

Es tosca: busca nombres en un texto, y un agente decidido la puede esquivar. Pero es un
mecanismo, y no una costumbre. Se revisa una vez, corre siempre, y lo que deja pasar está escrito.
El capítulo 26 tenía un nombre para esa diferencia: pedir no es lo mismo que prohibir, y
prohibir no es lo mismo que hacer imposible. El compilador hace imposible el archivo; la
compuerta prohíbe el reloj.

## 27.5. Cómo se prueba un núcleo

Un núcleo con la forma “estado y evento entran, estado y decisiones salen” es el lugar ideal para
las propiedades del capítulo 22. No hace falta preparar una base de datos ni simular nada: el
núcleo no depende de nada que haya que simular. La propiedad que más importa en este negocio es
una sola: **no importa qué pase, un código se canjea a lo sumo una vez**.

```ts id=at-most-once
const events = fc.array(fc.constantFrom<Event>("sale", "redemption", "expiry"), { maxLength: 50 });

/** How many times the events redeem a code that starts available. */
function redemptions(core: typeof step, evs: readonly Event[]): number {
  let code: Code = "available";
  let count = 0;
  for (const e of evs) {
    const { next } = core(code, e);
    if (next === "redeemed" && code !== "redeemed") count++;
    code = next;
  }
  return count;
}

const redeemedAtMostOnce = (core: typeof step) => fc.property(events, (evs) => redemptions(core, evs) <= 1);
```
<!-- Vive en ejemplos/cap27/nucleo.test.ts, que la corre sobre step con diez mil secuencias. -->

fast-check inventa secuencias de hasta cincuenta eventos, en cualquier orden y cantidad, y cuenta
los canjes. Sobre el `step` de la sección anterior pasa diez mil secuencias sin encontrar nada.

Un verde, ya lo sabés por el capítulo 23, no dice nada hasta que viste fallar al chequeo. Así que
hay que darle algo que tenga que rechazar. Un **mutante**: el mismo núcleo, con un cambio chico
que lo rompe. Éste deja que un código canjeado se vuelva a vender:

```ts id=mutant
/** A mutant: the same core, except that a redeemed code can be sold again. */
export function mutantStep(code: Code, event: Event): Decision {
  if (code === "redeemed" && event === "sale") return { next: "sold", commands: [{ kind: "notify", code: "sold" }] };
  return step(code, event);
}
```
<!-- Vive en ejemplos/cap27/giftcard.ts. -->

```text salida=mutante
Property failed after 6 tests
{ seed: 27, path: "5:5:4", endOnFailure: true }
Counterexample: [["sale","redemption","sale","redemption"]]
Shrunk 2 time(s)

Hint: Enable verbose mode in order to have the list of all failing values encountered during the run
```
<!-- Generado por ejemplos/cap27/nucleo.test.ts: el mensaje real de fast-check, con la semilla 27. -->

Vender, canjear, vender otra vez, canjear otra vez. Es la secuencia más chica que rompe la ley, y
es la misma que encuentra la herramienta de Rust en el repo del artículo, con otro lenguaje, otra
biblioteca y otro azar. Achicar, como en el capítulo 22, no da un contraejemplo cualquiera: da el
mínimo, y el mínimo es el mismo para todos.

## 27.6. Lo que ningún lenguaje te da

Hasta acá todo suena a que un buen núcleo resuelve el problema. Pero el riesgo más serio de un
sistema de gift cards no está en el núcleo. Es el **doble canje**: dos sucursales, a la misma
hora, canjean el mismo código.

La cáscara del repo del artículo trabaja en dos pasos a propósito, para que una prueba pueda
intercalar dos sucursales paso a paso en lugar de depender de la velocidad de la máquina. Primero
lee y le pregunta al núcleo:

```ts id=decide
/** What the core decided, and what it decided from. */
export interface Pending extends Decision {
  readonly id: string;
  readonly from: Code;
}

/** Reads the world and asks the core. Nothing is written yet. */
export function decide(table: Table, id: string, event: Event): Pending {
  const from = table.read(id).status;
  return { id, from, ...step(from, event) };
}
```

Después escribe:

```ts id=commit
/** How the shell writes the core's decision back. */
export type Write = "naive" | "conditional";

/** Carries the decision out. Says whether a gift was handed over. */
export function commit(table: Table, d: Pending, branch: string, write: Write): boolean {
  if (d.next === d.from) return false; // the core rejected the event: nothing to do
  const row: Row = { status: d.next, redeemedBy: d.next === "redeemed" ? branch : undefined };
  const changed =
    write === "naive"
      ? table.update(d.id, row, () => true) // whatever the row is now
      : table.update(d.id, row, (now) => now.status === d.from && now.redeemedBy === undefined);
  if (changed === 0) return false; // somebody else got there first
  const gift = d.commands.some((c) => c.kind === "notify" && c.code === "redeemed");
  if (gift) table.handovers.push(branch);
  return gift;
}
```
<!-- Viven en ejemplos/cap27/shell.ts, con una tabla en memoria en lugar de SQLite. -->

La tabla es una de mentira, en memoria, con una operación que importa: `update` escribe una fila
**sólo si una condición vale para la fila como está ahora**, y dice cuántas filas cambió. Hay dos
maneras de escribir. La ingenua pisa la fila, esté como esté. La condicional sólo escribe si la
fila sigue siendo la que el núcleo leyó.

Y ahora, las dos sucursales:

```ts id=two-branches
/** Two branches redeem the same code at the same time: both read, then both write. */
export function twoBranches(write: Write): number {
  const table = new Table();
  table.insert("GC-1", "sold");
  const north = decide(table, "GC-1", "redemption"); // north reads: sold
  const south = decide(table, "GC-1", "redemption"); // south reads: sold
  commit(table, north, "north", write);
  commit(table, south, "south", write);
  return table.handovers.length;
}
```

```prediccion
pregunta: "Con la escritura ingenua, ¿cuántos regalos entregan las dos sucursales?"
opciones:
  - "Uno: el núcleo no deja canjear un código ya canjeado"
  - "Dos: cada núcleo decidió bien con lo que leyó, y las dos escrituras se hicieron"
  - "Ninguno: la segunda escritura deshace la primera"
correcta: "Dos: cada núcleo decidió bien con lo que leyó, y las dos escrituras se hicieron"
explicacion: |
  Las dos sucursales leyeron "vendido" antes de que ninguna escribiera. Para cada una, el núcleo
  decidió canjear, y tenía razón con lo que sabía. La ley del núcleo sigue valiendo: ningún núcleo
  canjeó dos veces. Pero el código se canjeó dos veces igual.
```

```text salida=carrera
naive: 2 gift(s) handed over
conditional: 1 gift(s) handed over
```
<!-- Generado por ejemplos/cap27/nucleo.test.ts. El repo del artículo da lo mismo con SQLite de verdad: "Naive: ... 2 gift(s)", "Conditional: ... 1 gift(s)". -->

Ningún núcleo se equivocó, y ninguna propiedad del núcleo puede ver esto: la carrera pasa
**entre** dos programas, en la base de datos. Ningún lenguaje lo impide, porque las garantías de
un lenguaje son sobre lo que pasa adentro de un programa. Se arregla donde pasa: en la base, con
una escritura que sólo tiene efecto si el código todavía no se canjeó. En el repo del artículo,
con SQLite, es `UPDATE ... WHERE redeemed_at IS NULL`; acá, la condición del `update`. De las dos
sucursales, una sola gana.

> **Leer con atención.** El núcleo decide con lo que sabe. **Lo que pasa entre que el núcleo lee
> y la cáscara escribe es responsabilidad de la cáscara**, y de la base de datos que hay atrás.
> Un núcleo perfecto no protege de una cáscara que escribe sobre un mundo que ya cambió.

Por eso la cáscara no es “la parte que no importa”. Es fina, es mecánica, se le puede dejar a un
agente, pero tiene una o dos decisiones que no son mecánicas: dónde se escribe con condición, qué
se hace en una transacción. Esas se revisan con el mismo cuidado que el núcleo. El ejercicio 02
es exactamente eso.

## 27.7. Primero el filtro, después el generador

Con agentes aparece una tentación que el artículo describe bien. Tenés un sistema que funciona,
escrito hace años en un lenguaje que ya no te entusiasma, y ahora hay agentes que escriben código
a una velocidad absurda. ¿Por qué no reescribirlo entero, esta vez bien?

Porque una reescritura sin una definición de “correcto” es una caminata a ciegas. El código nuevo
va a ser distinto del viejo, y no vas a tener forma de saber si es mejor o peor: nunca escribiste
qué tiene que ser verdad. El agente es un generador formidable, y **un generador sin filtro sólo
produce más cosas, no mejores**. Es la idea que el libro viene armando desde el capítulo 1, con
el nombre que le da el artículo: primero el filtro, después el generador.

El plan que propone el artículo es menos espectacular que una reescritura, y tiene tres pasos.

1. **El modelo antes que el código.** Escribir un modelo chico del núcleo, que diga cómo tiene que
   comportarse el sistema, y compararlo contra el sistema que existe, mandándole secuencias de
   operaciones como si fuera un cliente más. El modelo entra como filtro, no como implementación.
2. **Decidir con datos.** Si el sistema coincide con el modelo y no duele mantenerlo, no hay nada
   que migrar. Si aparecen diferencias, se arreglan en el sistema que existe, que ahora tiene una
   red que antes no tenía.
3. **Extraer en lugar de reescribir.** Si algún día el núcleo crece lo bastante, se lo saca a un
   servicio aparte, con un núcleo puro, y el sistema viejo queda como cáscara. Martin Fowler
   describió esto en 2004 con la imagen de la higuera estranguladora (*strangler fig*): una planta
   que crece alrededor de un árbol, rama por rama, hasta que el árbol de adentro ya no sostiene
   nada y la higuera sigue en pie. El sistema se reemplaza de a poco, sin un día en que se apaga
   todo.

El paso que siempre se saltea es el primero, y es el único que hace que los otros dos sean
decisiones y no apuestas. La sección que sigue es ese paso, con código que corre.

> **Para reflexionar.** Podés pensar en un sistema que conozcas (el de una facultad, un comercio,
> una app de turnos) que alguien quiera “rehacer de cero”. ¿Qué tendría que ser verdad del sistema
> nuevo para que el cambio valga la pena? ¿Alguien lo escribió?

## 27.8. Un oráculo que nunca se deploya

En testing se le dice **oráculo** a lo que dice si una respuesta es correcta. Parece un detalle,
y es la parte difícil. Generar casos es barato: fast-check inventa miles por segundo. Lo caro es
saber, para cada uno, qué tendría que haber pasado. El artículo “Un oráculo que nunca se deploya”
ordena las respuestas posibles de menos a más ambiciosa:

| Oráculo | Qué dice | Qué cubre |
|---|---|---|
| Un test por ejemplos | “Vendo por 100, canjeo 30: el saldo es 70” | Ese caso |
| Una propiedad | “Un código nunca se canjea más de una vez” | Todos los casos, pero una sola cosa de cada uno |
| Un modelo | Exactamente qué contesta el sistema a cualquier secuencia | Todo, en todos los casos que se generen |

Un **modelo** es un segundo programa, chico y obviamente correcto, que dice qué tiene que
contestar el sistema. No es un prototipo ni una reescritura: nunca atiende a un cliente, nunca
llega a producción (nunca “se deploya”). Es una **especificación que se puede ejecutar**.

### El modelo

La prueba de concepto del artículo tiene una sola gift card, ahora con saldo. Se le pueden hacer
cinco cosas: venderla por un monto, canjear un monto, revertir el último canje (porque el
comercio anuló la compra), vencerla y consultar el saldo. El modelo, portado del Haskell del
repo, es esto:

```ts id=model-step
export interface Outcome {
  readonly response: Response;
  readonly card: Card;
}

/** What the card answers to `command`, and how it's left. */
export function modelStep(command: CardCommand, card: Card): Outcome {
  if (command.kind === "balance") return { response: { kind: "funds", amount: card.balance }, card };
  switch (card.status) {
    case "available":
      if (command.kind === "sell") return { response: say("ok"), card: { status: "sold", balance: command.amount, redeemed: [] } };
      return { response: say("notSold"), card };
    case "sold":
      return onSold(command, card);
    case "expired":
      // An expired card isn't touched: no redemptions, no reversals.
      if (command.kind === "sell") return { response: say("alreadySold"), card };
      return { response: say("isExpired"), card };
  }
}

function onSold(command: Exclude<CardCommand, { kind: "balance" }>, card: Card): Outcome {
  switch (command.kind) {
    case "sell":
      return { response: say("alreadySold"), card };
    case "redeem":
      if (command.amount > card.balance) return { response: say("insufficient"), card };
      return { response: say("ok"), card: { ...card, balance: card.balance - command.amount, redeemed: [command.amount, ...card.redeemed] } };
    case "reverse": {
      const [last, ...rest] = card.redeemed;
      if (last === undefined) return { response: say("nothingToReverse"), card };
      return { response: say("ok"), card: { ...card, balance: card.balance + last, redeemed: rest } };
    }
    case "expire":
      return { response: say("ok"), card: { ...card, status: "expired" } };
  }
}
```
<!-- Vive en ejemplos/cap27/card-model.ts, con los tipos Card, CardCommand y Response. -->

Cada línea es una decisión de negocio. El comentario del caso `"expired"` dice una: **a una
tarjeta vencida no se le hace nada**, ni canjes ni reversos. Esa decisión la tomó quien escribió el
modelo, y en un rato va a importar.

### El sistema

El sistema “de verdad” del repo es un servicio chico en PHP con una base SQLite, del tamaño de un
controlador de Laravel. Portado, es una clase `CardService` con un método `handle(command)` que
contesta cada pedido. Guarda los datos como los guarda la base: una fila con el estado y el saldo
de la tarjeta, y una lista de canjes, cada uno marcado cuando se revierte. Tiene dos errores a
propósito, de los que aparecen en sistemas reales. Están acá, en el reverso:

```ts id=reverse-v1
private reverse(): Response {
  if (this.card.status === "available") {
    return say("notSold");
  }
  const last = this.redemptions.at(-1);
  if (last === undefined) return say("nothingToReverse");
  this.card.balance += last.amount;
  last.reversed = true;
  return say("ok");
}
```
<!-- Es un fragmento de ejemplos/cap27/service/v1.ts; nucleo.test.ts comprueba que cada línea está ahí. -->

> **Revisar al agente.** Antes de seguir, te proponemos buscar los dos errores. Una pista para cada
> uno: ¿en qué estados puede estar la tarjeta cuando llega este pedido? ¿Qué pasa si alguien
> revierte dos veces seguidas?

### Hacerlos discutir

La comparación se llama **lockstep**, “a paso igual”: se genera una secuencia de comandos al azar,
se le manda cada uno al modelo y al sistema, y se comparan las respuestas, una por una. fast-check
tiene una herramienta para esto, los **comandos**: cada comando es un objeto que sabe correrse sobre
el modelo y sobre el sistema, y fast-check genera secuencias de comandos y las achica cuando algo
falla, igual que achica una grilla.

```ts id=lockstep
/** What fast-check carries along as the model: the card as the model sees it. */
interface Model {
  card: Card;
}

/** One command, sent to the model and to the system. Their answers have to be the same. */
class Lockstep implements fc.Command<Model, Service> {
  constructor(readonly command: CardCommand) {}

  check(): boolean {
    return true; // any command can be sent at any moment
  }

  run(model: Model, system: Service): void {
    const expected = modelStep(this.command, model.card);
    model.card = expected.card;
    const actual = system.handle(this.command);
    if (!sameValue(actual, expected.response)) {
      throw new Error(`${this.toString()}: the model says ${responseToText(expected.response)}, the system says ${responseToText(actual)}`);
    }
  }

  toString(): string {
    return commandToText(this.command);
  }
}

const amount = fc.integer({ min: 1, max: 100 });
const anyCommand = [
  amount.map((n) => new Lockstep({ kind: "sell", amount: n })),
  amount.map((n) => new Lockstep({ kind: "redeem", amount: n })),
  fc.constant(new Lockstep({ kind: "reverse" })),
  fc.constant(new Lockstep({ kind: "expire" })),
  fc.constant(new Lockstep({ kind: "balance" })),
];

/** The system answers what the model answers, to any sequence of commands. */
const agrees = (newSystem: () => Service) =>
  fc.property(fc.commands(anyCommand), (commands) => {
    fc.modelRun(() => ({ model: { card: initialCard }, real: newSystem() }), commands);
  });
```
<!-- Vive en ejemplos/cap27/nucleo.test.ts. `Service` es cualquier objeto con un handle(command). -->

Las piezas son las de los objetos del capítulo 18. `check` dice si el comando se puede mandar en
ese momento (acá, siempre). `run` recibe el modelo y el sistema: le pregunta al modelo qué tendría
que pasar, actualiza el modelo, le manda el comando al sistema y compara. `fc.commands` genera
secuencias de esos comandos, y `fc.modelRun` corre una secuencia desde una tarjeta nueva y un
sistema nuevo. fast-check busca hasta mil secuencias. Primera corrida:

```text salida=oraculo-1
[Sell 1,Expire,Reverse]
command       model               system
Sell 1        Ok                  Ok
Expire        Ok                  Ok
Reverse       IsExpired           NothingToReverse   <--
```
<!-- Generado por ejemplos/cap27/nucleo.test.ts con la semilla 27: el desacuerdo aparece en la segunda secuencia, y fast-check lo achica a tres comandos. -->

Vender, vencer, revertir. El modelo dice “la tarjeta está vencida”; el sistema dice “no hay nada
que revertir”. **Esto no es un error: es una pregunta.** ¿Qué pasa si un comercio anula una compra
hecha con una tarjeta que después venció? ¿Se le devuelve el saldo a una tarjeta que ya no se
puede usar? Nadie lo había decidido. El modelo tuvo que decir algo, porque `modelStep` contesta
para todas las combinaciones. El sistema también dijo algo, sin que nadie se diera cuenta: su
reverso sólo mira que la tarjeta no esté disponible, nunca si venció. Con un canje antes del
vencimiento, le devolvía saldo a una tarjeta vencida.

Decidimos que vale lo del modelo y cambiamos el sistema para que haga lo mismo. Segunda corrida:

```text salida=oraculo-2
[Sell 1,Redeem 1,Reverse,Reverse]
command       model               system
Sell 1        Ok                  Ok
Redeem 1      Ok                  Ok
Reverse       Ok                  Ok
Reverse       NothingToReverse    Ok   <--
```
<!-- Generado por ejemplos/cap27/nucleo.test.ts: con la semilla 27, aparece en la secuencia 263. -->

Ahora sí es un error, y de los caros. Vender, canjear, revertir, **revertir otra vez**: el
sistema devuelve el mismo canje dos veces. Busca “el último canje” sin fijarse si ya estaba
revertido, así que el dinero vuelve cada vez que alguien aprieta el botón. Los dos arreglos son
una línea cada uno:

```ts id=arreglos
if (this.card.status !== "sold") {
  return say(this.card.status === "available" ? "notSold" : "isExpired");
}
const last = this.redemptions.filter((r) => !r.reversed).at(-1);
```
<!-- Son líneas de ejemplos/cap27/service/v3.ts, el servicio con los dos arreglos. El capítulo 28 los muestra como diffs. -->

Tercera corrida: mil secuencias, todas contestadas igual por los dos. Las dos fallas eran de
cuatro comandos o menos, y son exactamente las mismas que encuentra QuickCheck contra el PHP del
repo del artículo. Ninguna es difícil de entender una vez que la ves. Lo difícil es pensar en
escribir ese test: nadie escribe a mano “revertir dos veces” o “revertir después de vencer” hasta
que le pasa en producción.

### Un patrón industrial

No es un truco de juguete. John Hughes, uno de los dos autores de QuickCheck, cuenta en
*Experiences with QuickCheck* (2016) el proyecto más grande hecho hasta entonces con la
herramienta: Volvo Cars pagó por modelos del estándar AUTOSAR, que define parte del software
básico de los autos, para comparar contra ellos el código de sus proveedores. Los modelos no iban
a ningún auto. El equipo leyó unas tres mil páginas del estándar, las convirtió en veinte mil
líneas de modelos, probó con ellos un millón de líneas de C de seis proveedores y encontró más de
doscientos problemas (Arts, Hughes, Norell y Svensson, 2015). Según Hughes, bastante más de cien
eran ambigüedades o inconsistencias **del estándar mismo**, no del código de nadie.

Es la primera corrida de arriba, multiplicada por cien. Hughes lo explica así en sus conclusiones,
dicho en otras palabras: los errores aparecen al comparar dos descripciones independientes del
comportamiento deseado, y son las diferencias entre las dos las que los revelan. A veces tiene
razón el sistema; a veces, el modelo; y a veces ninguno, porque nadie se había hecho la pregunta.

### Independiente de quién

El artículo escribe el modelo en Haskell y el sistema está en PHP, y da una razón: un modelo
escrito en el mismo lenguaje, por el mismo equipo y con las mismas costumbres tiende a tener los
mismos agujeros que el código que quiere verificar. En este libro todo es TypeScript, y la razón
sigue valiendo si se la mira bien. Lo que hace valioso a un oráculo no es el lenguaje: es que sea
**otra descripción**, escrita por otra cabeza, a partir de las reglas y no del código.

> **Leer con atención.** Un modelo sirve de oráculo en la medida en que es **independiente** de lo
> que juzga. Con agentes, la independencia que importa es la de autoría: **el modelo lo escribís
> vos (u otro agente, a partir de las reglas), y el agente que implementa no lo puede tocar.** Si
> lo puede editar, cada desacuerdo se puede resolver de cualquiera de los dos lados, y del lado
> equivocado suele ser más fácil.

Un modelo es, además, la especificación ideal para un agente, porque se chequea sola. El agente
que agrega una función al servicio no tiene que convencer a nadie de que funciona: tiene que seguir
coincidiendo con el modelo. Y el modelo es chico: se revisa con paranoia una vez, en lugar de
revisar con cansancio cada cambio.

Tiene costos, y el artículo los lista. Son dos códigos que se pueden desincronizar, así que el
modelo tiene que cubrir sólo el núcleo, las reglas que importan, y no pantallas ni reportes. El
lockstep de este capítulo es **secuencial**: un pedido por vez. No ve el doble canje de la sección
27.6, que necesita correr comandos en paralelo y chequear que el resultado se pueda explicar con
algún orden. Y contra un sistema de verdad, que resetea una base y habla por la red en cada
comando, es lento: corre en la integración continua o de noche, no en cada guardado.

## 27.9. Los tres momentos de este capítulo

> **A mano.** El negocio pide poder anular un código. Hay un estado nuevo y un evento nuevo, y
> el núcleo tiene que decir qué pasa en las veinte combinaciones. El compilador te va a ayudar,
> si lo dejás.

```ejercicio ruta=cap27-nucleo-y-cascara/01-un-estado-mas
```

> **Revisar al agente.** La cáscara que escribe la decisión del núcleo en la base. El agente
> dejó un comentario que suena razonable y es exactamente el error de la sección 27.6.

```agente ruta=cap27-nucleo-y-cascara/02-dos-sucursales
```

> **Delegar con filtro.** El oráculo, escrito por vos a partir de siete reglas. El juez lo pone en
> lockstep con cuatro servicios que escribieron agentes: uno bien y tres con un error cada uno.

```ejercicio ruta=cap27-nucleo-y-cascara/03-el-oraculo
```

```prediccion
pregunta: "En el ejercicio 03, tu modelo y el servicio correcto discrepan: con [sell 1, expire, redeem 2], tu modelo dice `insufficient` y el servicio dice `isExpired`. ¿Qué hacés primero?"
opciones:
  - "Cambio el modelo hasta que coincida: el servicio es el que va a producción"
  - "Leo las reglas y decido cuál de los dos las cumple; recién después cambio el que esté mal"
  - "Le pido al agente que cambie el servicio para que coincida con mi modelo"
correcta: "Leo las reglas y decido cuál de los dos las cumple; recién después cambio el que esté mal"
explicacion: |
  Un desacuerdo dice que las dos descripciones no son la misma; no dice cuál está mal. Acá la
  regla 7 decide: a una tarjeta vencida no se le hace nada, así que el servicio tiene razón y el
  modelo mira el saldo antes que el estado. Cambiar siempre el mismo lado, sea cual sea, es dejar
  de tener un oráculo.
```

## Ejercitación

1. **Núcleo o cáscara.** Para cada una de estas tareas de una app de turnos médicos, se pide decir
   si es núcleo o cáscara, y por qué: decidir si un turno se puede pedir; mandar el recordatorio por
   mail; leer la hora actual; calcular la multa por faltar sin avisar; guardar el turno en la base;
   mostrar el calendario de la semana.

2. **La hora como dato.** La tarea es reescribir `pastExpiry` de la sección 27.4 para que sea pura.
   ¿Qué argumento nuevo recibe? ¿Quién lo calcula? Vale la pena escribir dos tests por ejemplos que
   serían imposibles con la versión que lee el reloj.

3. **Otro mundo.** Te proponemos escribir un `World` de Rune para un contador de vidas: el estado es
   un número de 0 a 5, las acciones son `"hit"` y `"heal"`, y `draw` lo muestra como una fila de
   cinco celdas con `"<3"` o vacías. Y después, una propiedad: con cualquier secuencia de acciones,
   el estado nunca sale de 0 a 5.

4. **La ley de la cáscara.** El ejercicio consiste en escribir una versión de `play` que “mejora” al
   pintor: si la tecla repite la anterior, la ignora. Si corrés la ley de la sección 27.2 contra tu
   versión, ¿qué contraejemplo da fast-check? ¿En qué parte del programa debería vivir esa regla, si
   alguien la pidiera?

5. **Otro mutante.** Se pide escribir un mutante del núcleo de las gift cards que la propiedad “se
   canjea a lo sumo una vez” **no** atrape, pero que esté mal. ¿Qué propiedad lo atraparía?

6. **Una tercera sucursal.** Con la tabla en memoria de la sección 27.6, la tarea es escribir
   `threeBranches`: tres sucursales leen, después las tres escriben. ¿Cuántos regalos entrega cada
   escritura? ¿Y si el orden de las escrituras cambia?

7. **Lo que el lockstep no ve.** Te proponemos explicar con tus palabras por qué el lockstep de la
   sección 27.8 no puede encontrar el doble canje de la sección 27.6, aunque corra un millón de
   secuencias.

8. **Para discutir.** “Si tenemos el modelo y el modelo es correcto, ¿para qué queremos el
   sistema? Que el agente genere el sistema a partir del modelo.” Hughes contesta algo parecido en
   sus conclusiones. ¿Qué se perdería? Puede ayudar pensar en la primera corrida de la sección 27.8.

## Lo que el agente no decide por vos

Dónde va la línea entre el núcleo y la cáscara, y qué tiene que ser verdad del núcleo. Un agente
puede escribir una cáscara impecable y un núcleo prolijo, pero no sabe que el doble canje es el
riesgo que importa, ni que a una tarjeta vencida no se le devuelve nada: eso es del negocio, y
alguien lo tiene que decidir y escribir antes de que el agente genere. Escribir el modelo, o
pedírselo a una cabeza distinta de la que implementa; cuidar que el agente que implementa no lo
pueda tocar; revisar con el mismo cuidado las dos o tres escrituras de la cáscara que no son
mecánicas; y, cuando el modelo y el sistema no coinciden, decidir quién tiene razón: eso sigue
siendo tuyo.

## Referencias

- **Sawady O'Connor, F. (2026).** “Primero el filtro, después el generador”. blog.ragnagrok.com.
  https://blog.ragnagrok.com/es/2026-10-26-primero-el-filtro-despues-el-generador. Su repo, con
  el núcleo en Rust, la propiedad, el mutante y la carrera de dos sucursales:
  https://github.com/Ragnagrok/first-the-filter-then-the-generator
- **Sawady O'Connor, F. (2026).** “Un oráculo que nunca se deploya”. blog.ragnagrok.com.
  https://blog.ragnagrok.com/es/2026-10-30-un-oraculo-que-nunca-se-deploya. Su repo, con el modelo
  en Haskell, el servicio en PHP, los dos errores y sus arreglos:
  https://github.com/Ragnagrok/an-oracle-that-never-ships
- **Bernhardt, G. (2012).** *Functional Core, Imperative Shell* (screencast). Destroy All
  Software. https://www.destroyallsoftware.com/screencasts/catalog/functional-core-imperative-shell
- **Fowler, M. (2004, revisado en 2024).** “Strangler Fig”.
  https://martinfowler.com/bliki/StranglerFigApplication.html
- **Hughes, J. (2016).** “Experiences with QuickCheck: Testing the Hard Stuff and Staying Sane”.
  En *A List of Successes That Can Change the World*, LNCS 9600, pp. 169–186. Springer.
  https://doi.org/10.1007/978-3-319-30936-1_9 (las tres mil páginas, las veinte mil líneas de
  modelos y los más de doscientos problemas, “well over 100” del estándar mismo, están en la
  sección sobre AUTOSAR).
- **Arts, T., Hughes, J., Norell, U. y Svensson, H. (2015).** “Testing AUTOSAR Software with
  QuickCheck”. *IEEE ICST Workshops 2015*. https://doi.org/10.1109/ICSTW.2015.7107466
- **fast-check.** “Model based testing”: `fc.commands` y `fc.modelRun`.
  https://fast-check.dev/docs/advanced/model-based-testing/
- **quinn** (QUIC en Rust, con un núcleo sans-IO): https://github.com/quinn-rs/quinn ·
  **str0m** (WebRTC sans-IO): https://github.com/algesten/str0m
