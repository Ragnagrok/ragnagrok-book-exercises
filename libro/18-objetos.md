---
capitulo: 18
titulo: "Objetos"
parte: "III · Modelar información"
bajada: "Un objeto junta datos que cambian con las operaciones que los cambian, y tiene identidad. Clases, campos privados, polimorfismo a través de interfaces, la herencia y lo que cuesta, y cuándo conviene una variante en lugar de una jerarquía de clases."
estado: borrador
publicar: true
---

# 18. Objetos

Desde el capítulo 3 escribiste `c.move("east")` cientos de veces. El cursor nunca fue un número
ni un registro: era algo a lo que se le pedían cosas, que recordaba dónde estaba y que no dejaba
ver cómo lo recordaba. Era un **objeto**. Este capítulo le pone nombre a eso y te da la
herramienta para construir los tuyos: las clases. Al terminarlo vas a poder escribir una clase con
campos privados, constructor y métodos; distinguir dos objetos iguales de un mismo objeto;
usar varias clases a través de una sola interfaz; reconocer cuándo la herencia te cobra más de lo
que te da; y decidir, para un conjunto de casos, si conviene una variante como las del capítulo 14
o una familia de clases.

## 18.1. El cursor era un objeto

Esta es la parte de Rune donde nace el cursor que recibe tu programa, adentro de la función
`run`. No hace falta entenderla entera; alcanza con mirar su forma:

```ts id=cursor
  const cursor: Cursor = {
    move(d) {
      countStep();
      if (!canMove(d)) {
        throw new Failure(`can't move ${d}: the cursor is at the edge, at (${current.cursor.x}, ${current.cursor.y})`);
      }
      changeTo(withCursor(current, neighborOf(current.cursor, d)));
    },
    goToEdge(d) {
      countStep();
      let p = current.cursor;
      while (inside(current, neighborOf(p, d))) p = neighborOf(p, d);
      changeTo(withCursor(current, p));
    },
    put(c) {
      countStep();
      changeTo(update(current, current.cursor, (m) => ({ ...m, [c]: m[c] + 1 })));
    },
```

Es un registro, como los del capítulo 13, salvo que sus campos son funciones. Y esas funciones
comparten algo que no está en el registro: la variable `current`, la grilla de ese momento, que
vive en `run` y que tu programa no puede nombrar. Cada `move` y cada `put` la cambian. Tu programa
sólo ve las siete operaciones de la interfaz `Cursor`.

Ahí están las tres cosas que hacen a un objeto. Tiene **estado**: la grilla actual, que cambia con
cada comando. Tiene **comportamiento**: las operaciones que se le pueden pedir, llamadas
**métodos**. Y tiene **identidad**: cada vez que `run` corre, nace un cursor nuevo, distinto de
todos los anteriores, aunque empiece sobre la misma grilla.

> **Leer con atención.** Un **objeto** es un valor que junta un estado con las operaciones que
> lo consultan y lo cambian, sus **métodos**. Quien lo usa le pide cosas por su nombre
> (`c.move("east")`) sin ver cómo está guardado el estado. Cada objeto tiene una **identidad**
> propia: dos objetos pueden estar en el mismo estado y seguir siendo dos.

En el capítulo 17 un módulo escondía la representación de la huerta detrás de sus funciones. Un
objeto hace lo mismo, pero en chico y muchas veces: cada objeto es una pequeña barrera de
abstracción con su propio estado adentro.

## 18.2. Clases: un molde para objetos

Escribir cada objeto a mano, como el cursor de Rune, sirve cuando hay uno solo. Cuando hacen falta
muchos con la misma forma, se escribe un molde: una **clase**. Ésta es la de un turnero, la
maquinita de la panadería que da números para esperar a que te llamen:

```ts id=turnero
/** A ticket dispenser, like the one at the bakery: take a number and wait to be called. */
export class TicketMachine {
  readonly place: string;
  #issued = 0;
  #called = 0;

  constructor(place: string) {
    requires(place !== "", "a ticket machine needs the name of its place");
    this.place = place;
  }

  /** Gives the next ticket: 1, 2, 3… */
  take(): number {
    this.#issued = this.#issued + 1;
    return this.#issued;
  }

  /** Gives `n` tickets in a row, for a group. Precondition: `n` is at least 1. */
  takeMany(n: number): number[] {
    requires(Number.isInteger(n) && n >= 1, `a group takes at least 1 ticket, not ${n}`);
    const tickets: number[] = [];
    for (let i = 0; i < n; i++) {
      tickets.push(this.take());
    }
    return tickets;
  }

  /** Calls the next ticket and says which one it is. Precondition: somebody is waiting. */
  call(): number {
    requires(this.waiting() > 0, "nobody is waiting");
    this.#called = this.#called + 1;
    return this.#called;
  }

  /** How many tickets were given and not called yet. */
  waiting(): number {
    return this.#issued - this.#called;
  }
}
```

Una clase tiene tres clases de cosas adentro:

- **Campos**: `place`, `#issued` y `#called`. Son el estado de cada turnero. `place` es público y
  `readonly`: se puede leer desde afuera, no cambiar. Los que empiezan con `#` son **privados**:
  sólo existen para el código de la clase.
- **Un constructor**: la función que prepara cada objeto nuevo. Recibe el nombre del lugar,
  chequea su precondición y lo guarda.
- **Métodos**: `take`, `takeMany`, `call` y `waiting`. Son las operaciones que se le pueden pedir.

Adentro de la clase aparece una palabra nueva: `this`. Quiere decir “el objeto al que le están
pidiendo esto”. Cuando escribís `bakery.take()`, adentro de `take` el `this` es `bakery`, y
`this.#issued` es el contador de *ese* turnero.

Los objetos se crean con `new`:

```ts
const bakery = new TicketMachine("bakery");
bakery.take(); // 1
bakery.take(); // 2
bakery.take(); // 3
bakery.call(); // 1
bakery.waiting(); // 2
```

> **Leer con atención.** Una **clase** describe la forma de un grupo de objetos: qué campos
> tienen, cómo se construyen y qué métodos entienden. Cada objeto construido con `new` a partir de
> ella es una **instancia** de la clase, con sus propios valores en cada campo.

Veamos lo que la clase cuida. Nadie de afuera puede tocar `#issued` ni `#called`, así que la
única manera de cambiarlos es a través de los métodos, y los métodos mantienen una regla: nunca se
llama a más gente de la que sacó número. `call` lo chequea con `requires`. Es exactamente lo que
hacía la huerta del capítulo 17 con sus reglas, y por la misma razón: **las reglas de un estado que
cambia se cuidan en el único lugar que lo puede cambiar**.

Hay una diferencia con la huerta que conviene ver de frente. La huerta era un valor: `sow`
devolvía una huerta nueva y la anterior quedaba igual. El turnero **cambia**: después de
`bakery.take()`, `bakery` ya no es el que era. Esa es la otra cara de los objetos, y la que más
cuesta razonar. Un mismo nombre describe cosas distintas en distintos momentos del programa, como
las variables del capítulo 11, pero ahora adentro de algo que se pasa de mano en mano.

### Un método suelto pierde su `this`

El `this` no es parte del método: lo pone la llamada. `bakery.take()` dice “`take`, con `bakery`
como `this`”. Si sacás el método del objeto y lo llamás solo, no hay `this`:

```ts
const take = bakery.take;
take();
```

```text salida=this-perdido
TypeError: Cannot read properties of undefined (reading '#issued')
```
<!-- Generado por ejemplos/cap18/objetos.test.ts. -->

El compilador no lo detecta. Y es un error que los agentes cometen con cierta frecuencia, en
cuanto pasan un método como argumento a otra función (`tickets.map(bakery.take)`, por ejemplo). La
salida es envolverlo en una función flecha, que sí recuerda a quién llamar: `() => bakery.take()`.

```prediccion
pregunta: Con un ticket machine nuevo, ¿qué describe `bakery.takeMany(3)` seguido de `bakery.call()` y `bakery.waiting()`?
opciones:
  - "[1, 2, 3], después 1, después 2"
  - "[1, 2, 3], después 3, después 0"
  - "[0, 1, 2], después 0, después 3"
  - "[3], después 1, después 2"
correcta: "[1, 2, 3], después 1, después 2"
explicacion: |
  `takeMany` llama tres veces a `take`, que da 1, 2 y 3.
  `call` llama al primero que sacó número, el 1, y quedan dos esperando.
```

## 18.3. Identidad e igualdad

Dos turneros construidos igual:

```ts
const bakery = new TicketMachine("bakery");
const other = new TicketMachine("bakery");
bakery.take();
other.waiting(); // 0
bakery === other; // false
```

Tienen el mismo lugar y empezaron en el mismo estado, y son dos turneros. Sacar número en uno no
cambia el otro. `===`, entre objetos, no compara el contenido: pregunta si son **el mismo objeto**.
Eso es la identidad.

Y al revés: dos nombres pueden referirse al mismo objeto.

```ts
const counter = bakery;
counter.take();
bakery.waiting(); // 1
```

`counter` no es una copia de `bakery`: es otro nombre para el mismo turnero. Lo que se le pide a
uno se ve desde el otro. Con los registros inmutables de los capítulos 13 a 17 esto no importaba,
porque nada cambiaba. Con objetos que cambian, importa todo: si una función recibe un turnero y
saca número, el que la llamó lo ve. A esto se lo llama **compartir una referencia**, y es la fuente
de una buena parte de los errores difíciles de encontrar en programas con objetos.

> **Leer con atención.** La **identidad** de un objeto es lo que lo distingue de cualquier otro,
> aunque estén en el mismo estado. `a === b` entre objetos dice si `a` y `b` son el mismo objeto,
> no si se parecen. Dos nombres que se refieren al mismo objeto ven los mismos cambios.

### Lo que la igualdad por campos no ve

¿Y si querés saber si dos turneros están en el mismo estado? La tentación es compararlos campo por
campo, como se compara una grilla con `sameGrid` o con `toEqual` de vitest. Veamos esto: dos
turneros, uno nuevo y otro que ya dio cinco números. El test del capítulo comprueba lo siguiente:

- `a.waiting()` es 0 y `b.waiting()` es 5;
- `expect(a).toEqual(b)` **pasa**;
- `expect(a).toStrictEqual(b)` **pasa**;
- `sameValue(a, b)`, la igualdad de Rune, da **`true`**.

Las tres herramientas comparan los campos que pueden ver, y los campos con `#` no los ve nadie de
afuera: tampoco ellas. Para las tres, un turnero es un objeto con un solo campo, `place`, y los
dos dicen `"bakery"`. **Comparar objetos por sus campos no compara su estado privado.**

> **Revisar al agente.** Un agente que escribe tests para una clase con campos privados tiende a
> escribir `expect(after).toEqual(expected)`. El test pasa, se ve razonable y no prueba nada:
> pasaría con cualquier estado. Un test de un objeto tiene que preguntarle cosas por su
> interfaz (`waiting()`, `call()`), igual que el juez de un módulo.

## 18.4. Privado de verdad

TypeScript tiene dos maneras de hacer privado un campo, y no son lo mismo.

Los campos con `#` son privados para el lenguaje. Desde afuera de la clase no se pueden leer ni
escribir, y el compilador lo dice:

```ts rechazado espera=TS18013
class TicketMachine {
  #issued = 0;

  take(): number {
    this.#issued = this.#issued + 1;
    return this.#issued;
  }
}

const bakery = new TicketMachine();
bakery.#issued = 100;
```

```text
error TS18013: Property '#issued' is not accessible outside class 'TicketMachine' because it has a private identifier.
```

<!-- Verificado por check.sh: el bloque ts rechazado de arriba. -->

Pero aunque el compilador no estuviera, el campo seguiría cerrado: `#` es parte de JavaScript
desde la edición de 2022 del estándar, y el motor que corre el programa lo hace cumplir. Por eso
`toEqual` no lo ve.

La otra manera es la palabra `private`, que es sólo de TypeScript:

```ts rechazado espera=TS2341
class TicketMachine {
  private issued = 0;

  take(): number {
    this.issued = this.issued + 1;
    return this.issued;
  }
}

const bakery = new TicketMachine();
bakery.issued = 100;
```

```text
error TS2341: Property 'issued' is private and only accessible within class 'TicketMachine'.
```

<!-- Verificado por check.sh: el bloque ts rechazado de arriba. -->

Parece igual. No lo es. El compilador deja, a propósito, una puerta: el acceso con corchetes.
Esto compila sin ningún error ni advertencia:

```ts id=soft-private
/** What an agent wrote "to restore the counter after a restart". It compiles. */
export function restore(t: SoftTicketMachine, last: number): void {
  t["issued"] = last;
}
```

Y cuando el programa corre, `private` ya no existe: `issued` es un campo común, que cualquier
código puede leer y escribir. El test del capítulo lo comprueba: después de `restore(t, 100)`, el
siguiente número es 101.

**`private` es un acuerdo que el compilador vigila; `#` es una pared.** Para un agente la
diferencia es enorme. Un agente que “necesita” un campo privado y encuentra un `private` tiene una
salida que compila; con `#` no la tiene, y se ve obligado a pedir lo que necesita por la
interfaz (o a decirte que la interfaz no alcanza, que es información valiosa). En el código de
este libro, los campos privados van con `#`.

### La puerta del capítulo 17

En el capítulo 17 quedó una puerta entornada: un módulo esconde nombres, no formas, y por eso un
agente pudo fabricar una huerta a mano con un tomate maduro en el día cero. Con una clase con campos
`#`, esa puerta se cierra:

```ts rechazado espera=TS2741
class TicketMachine {
  #issued = 0;

  take(): number {
    this.#issued = this.#issued + 1;
    return this.#issued;
  }
}

const fake: TicketMachine = { take: () => 100 };
```

```text
error TS2741: Property '#issued' is missing in type '{ take: () => number; }' but required in type 'TicketMachine'.
```

<!-- Verificado por check.sh: el bloque ts rechazado de arriba. -->

Un objeto armado a mano no tiene el campo `#issued`, y no hay manera de dárselo desde afuera. La
única forma de obtener un `TicketMachine` es con `new TicketMachine(…)`, que pasa por el constructor
y su precondición.

Hay un detalle más, que sorprende la primera vez. Dos clases distintas con exactamente los mismos
campos privados no son intercambiables:

```ts rechazado espera=TS2322
class TicketMachine {
  #issued = 0;

  take(): number {
    this.#issued = this.#issued + 1;
    return this.#issued;
  }
}

class Copy {
  #issued = 0;

  take(): number {
    this.#issued = this.#issued + 1;
    return this.#issued;
  }
}

const t: TicketMachine = new Copy();
```

```text
error TS2322: Type 'Copy' is not assignable to type 'TicketMachine'.
  Property '#issued' in type 'Copy' refers to a different member that cannot be accessed from within type 'TicketMachine'.
```

<!-- Verificado por check.sh: el bloque ts rechazado de arriba. -->

En general, TypeScript compara los tipos por su forma. Con los campos privados hace una excepción:
el `#issued` de `TicketMachine` es *de* `TicketMachine`, y el de `Copy` es otro. (Por eso los
esqueletos de los ejercicios de este capítulo muestran sólo la cara pública de cada clase: los
campos privados los ponés vos, y si el esqueleto trajera los suyos, tu clase no podría coincidir con
la de él.)

## 18.5. Polimorfismo: muchas clases, una interfaz

Volvamos a la grilla. Un **sello** es algo que se apoya sobre la grilla y deja marcas: un punto,
una barra, un marco. Cada uno se apoya de una manera distinta, pero todos responden a las mismas dos
preguntas: cómo se presiona y cuántas marcas deja. Esa es una interfaz, en el sentido del capítulo
13, que ahora implementan clases:

```ts ejecutable grid=11x3 id=sellos
interface Stamp {
  /** Presses the stamp with its south-west corner on the cursor's cell. The cursor ends where it started. */
  press(c: Cursor): void;
  /** How many marks `press` puts. */
  marks(): number;
}

class Dot implements Stamp {
  readonly color: Color;

  constructor(color: Color) {
    this.color = color;
  }

  press(c: Cursor): void {
    c.put(this.color);
  }

  marks(): number {
    return 1;
  }
}

class Bar implements Stamp {
  readonly color: Color;
  readonly length: number;

  constructor(color: Color, length: number) {
    requires(Number.isInteger(length) && length >= 1, `a bar is at least 1 long, not ${length}`);
    this.color = color;
    this.length = length;
  }

  press(c: Cursor): void {
    for (let i = 0; i < this.length; i++) {
      c.put(this.color);
      if (i < this.length - 1) c.move("east");
    }
    for (let i = 0; i < this.length - 1; i++) c.move("west");
  }

  marks(): number {
    return this.length;
  }
}

class Frame implements Stamp {
  readonly color: Color;
  readonly width: number;
  readonly height: number;

  constructor(color: Color, width: number, height: number) {
    requires(Number.isInteger(width) && Number.isInteger(height) && width >= 2 && height >= 2, "a frame is at least 2 by 2");
    this.color = color;
    this.width = width;
    this.height = height;
  }

  press(c: Cursor): void {
    const sides: readonly (readonly [Direction, number])[] = [
      ["east", this.width - 1],
      ["north", this.height - 1],
      ["west", this.width - 1],
      ["south", this.height - 1],
    ];
    for (const [d, steps] of sides) {
      for (let i = 0; i < steps; i++) {
        c.put(this.color);
        c.move(d);
      }
    }
  }

  marks(): number {
    return 2 * this.width + 2 * this.height - 4;
  }
}

/** Presses the stamps from west to east, four columns apart. */
function pressInARow(c: Cursor, stamps: readonly Stamp[]): void {
  for (let i = 0; i < stamps.length; i++) {
    if (i > 0) {
      for (let k = 0; k < 4; k++) c.move("east");
    }
    stamps[i].press(c);
  }
}

function program(c: Cursor): void {
  pressInARow(c, [new Dot("green"), new Bar("blue", 3), new Frame("red", 3, 3)]);
}
```

```text salida=sellos
  +------+------+------+------+------+------+------+------+------+------+------+
2 |      |      |      |      |      |      |      |      | R1   | R1   | R1   |
1 |      |      |      |      |      |      |      |      | R1   |      | R1   |
0 | G1   |      |      |      | B1   | B1   | B1   |      | @ R1 | R1   | R1   |
  +------+------+------+------+------+------+------+------+------+------+------+
    0      1      2      3      4      5      6      7      8      9      10
```
<!-- Generado por ejemplos/cap18/objetos.test.ts, que ejecuta el bloque de arriba. -->

`implements Stamp` le pide al compilador que verifique que la clase tiene los métodos de la
interfaz, con los tipos de la interfaz. Y `pressInARow` es la parte interesante: recibe una lista
de `Stamp` y le pide `press` a cada uno sin saber de qué clase es. Para la primera vuelta del
ciclo ese `press` es el de `Dot`; para la segunda, el de `Bar`. Qué código corre lo decide el
objeto, no la función que lo llama.

> **Leer con atención.** Hay **polimorfismo** cuando un mismo código trabaja con valores de
> distintas formas a través de una interfaz común, y cada valor responde a su manera. En
> `pressInARow`, `stamps[i].press(c)` es una sola línea que hace cosas distintas según el sello.

```prediccion
pregunta: ¿Cuánto suman los `marks()` de los tres sellos de `program`?
opciones:
  - "12"
  - "13"
  - "16"
  - "No se puede saber sin presionarlos"
correcta: "12"
explicacion: |
  El punto da 1 y la barra de 3, 3.
  El marco de 3 por 3 da 2 · 3 + 2 · 3 − 4 = 8: las cuatro esquinas no se cuentan dos veces.
  Se puede saber sin presionarlos porque `marks()` es parte de la interfaz.
  Que lo que dice `marks()` coincida con lo que hace `press` es otra cuestión, y es el ejercicio 03.
```

Hay polimorfismo de este tipo también en el juez de cada ejercicio: un `Judge` es una lista de
casos, y cada caso trae su propia función `check`. El que corre el juez no sabe qué hace cada una:
la llama. Por eso un juez se puede extender con casos nuevos sin tocar lo que lo corre.

## 18.6. Herencia, y lo que cuesta

Las clases tienen una herramienta más, la **herencia**: una clase puede *extender* a otra, y
recibe todos sus campos y métodos, a los que puede agregar o reemplazar. Rune la usa sólo para sus
errores. Una falla es un `Error` de JavaScript con un campo más, el motivo:
`class Failure extends Error`. Así `run` la puede reconocer con `e instanceof Failure` y
distinguirla de cualquier otro error. Es un uso razonable: extiende una clase del lenguaje para que
se la pueda reconocer, y no le cambia nada.

Ahora un uso menos inocente. Queremos un turnero que, además, cuente cuántos números dio. La
manera más corta parece extender `TicketMachine` y sumar uno en cada método que da números:

```ts id=counting
/** A ticket machine that also says how many tickets it gave. Written by extending TicketMachine. */
export class CountingTicketMachine extends TicketMachine {
  #given = 0;

  override take(): number {
    this.#given = this.#given + 1;
    return super.take();
  }

  override takeMany(n: number): number[] {
    this.#given = this.#given + n;
    return super.takeMany(n);
  }

  given(): number {
    return this.#given;
  }
}
```

`override` avisa que el método reemplaza a uno de la clase de arriba, y `super.take()` llama al
original. Parece correcto: cada método suma lo que da. Ahora la misma idea sin herencia, con un
turnero guardado adentro al que se le pasa el trabajo:

```ts id=counted
/** The same, written by keeping a TicketMachine inside and passing the work to it. */
export class CountedTicketMachine {
  readonly #inner: TicketMachine;
  #given = 0;

  constructor(place: string) {
    this.#inner = new TicketMachine(place);
  }

  take(): number {
    this.#given = this.#given + 1;
    return this.#inner.take();
  }

  takeMany(n: number): number[] {
    this.#given = this.#given + n;
    return this.#inner.takeMany(n);
  }

  call(): number {
    return this.#inner.call();
  }

  waiting(): number {
    return this.#inner.waiting();
  }

  given(): number {
    return this.#given;
  }
}
```

Un grupo de tres saca números en cada uno. ¿Cuántos dice cada uno que dio?

```text salida=contar-de-mas
extends: 6
wraps:   3
```
<!-- Generado por ejemplos/cap18/objetos.test.ts. -->

La versión con herencia cuenta seis. El `takeMany` original, el de `TicketMachine`, da los números
llamando a `this.take()`. Y en un `CountingTicketMachine`, `this.take()` es el `take` reemplazado,
que también suma. El grupo se cuenta dos veces: una en `takeMany` y otra, de a uno, en cada `take`.

Para escribir bien `CountingTicketMachine` había que saber que `takeMany` de `TicketMachine` usa
`take` por dentro. Eso no está en ninguna interfaz: es un detalle de la implementación. Y si mañana
alguien cambia `takeMany` para que no use `take` (un cambio que, para cualquier otro usuario de
`TicketMachine`, no cambia nada), `CountingTicketMachine` se rompe en el sentido contrario. **La
herencia atraviesa la barrera de abstracción**: la clase de abajo depende de cómo está escrita la de
arriba, no sólo de lo que promete. Joshua Bloch dedica a este problema uno de los ítems de
*Effective Java*, con un ejemplo del mismo tipo, y la recomendación que da es preferir la
composición, que es la segunda versión (Bloch, 2018). La misma recomendación aparece, con esas
palabras, en el libro de patrones de diseño de Gamma, Helm, Johnson y Vlissides (1994).

`CountedTicketMachine` usa al turnero sólo por su interfaz. El `takeMany` de adentro llama al `take`
de adentro, no al de afuera, y la cuenta da bien pase lo que pase con la implementación de
`TicketMachine`. Su costo es que hay que escribir `call` y `waiting` aunque sólo pasen el pedido. Y
que, por los campos `#`, un `CountedTicketMachine` no es un `TicketMachine` para el compilador: si
una función espera un `TicketMachine`, no lo acepta. La salida es la de siempre: que esa función
pida una interfaz con los métodos que usa, y no una clase.

> **Para reflexionar.** Los agentes heredan con facilidad, porque es la manera más corta de
> “reusar” una clase: tres líneas y un `extends`. ¿Qué tendrías que leer, de la clase de arriba,
> para confiar en una subclase que escribió un agente? ¿Y si la clase de arriba también la
> escribió un agente, y la puede cambiar otro mañana?

## 18.7. ¿Variante o jerarquía?

Los mismos tres sellos se pueden escribir sin clases, con una variante como las del capítulo 14 y
dos funciones con `switch`:

```ts id=stamps-variant
export type Stamp =
  | { readonly kind: "dot"; readonly color: Color }
  | { readonly kind: "bar"; readonly color: Color; readonly length: number }
  | { readonly kind: "frame"; readonly color: Color; readonly width: number; readonly height: number };

/** Presses `s` with its south-west corner on the cursor's cell. The cursor ends where it started. */
export function press(c: Cursor, s: Stamp): void {
  switch (s.kind) {
    case "dot":
      c.put(s.color);
      break;
    case "bar":
      for (let i = 0; i < s.length; i++) {
        c.put(s.color);
        if (i < s.length - 1) c.move("east");
      }
      for (let i = 0; i < s.length - 1; i++) c.move("west");
      break;
    case "frame": {
      const sides: readonly (readonly [Direction, number])[] = [
        ["east", s.width - 1],
        ["north", s.height - 1],
        ["west", s.width - 1],
        ["south", s.height - 1],
      ];
      for (const [d, steps] of sides) {
        for (let i = 0; i < steps; i++) {
          c.put(s.color);
          c.move(d);
        }
      }
      break;
    }
  }
}

/** How many marks `press` puts. */
export function marks(s: Stamp): number {
  switch (s.kind) {
    case "dot":
      return 1;
    case "bar":
      return s.length;
    case "frame":
      return 2 * s.width + 2 * s.height - 4;
  }
}
```

Las dos versiones hacen lo mismo. Lo que cambia es cómo está organizado el código, y eso se nota
el día que hay que agregar algo. Hay dos clases de agregados posibles, y cada versión hace fácil
una y difícil la otra.

**Agregar un caso.** Queremos un sello nuevo, una cruz. Con clases, se escribe `class Cross
implements Stamp` y no se toca nada más: `pressInARow` la acepta sin enterarse. Con la variante,
hay que agregar `{ kind: "cross"; … }` al tipo y un `case` en *cada* `switch`. Lo bueno es que no
hace falta buscarlos: el compilador los encuentra. En `marks`, que devuelve un número, el `switch`
incompleto deja un camino sin `return`:

```ts rechazado espera=TS2366
type Stamp =
  | { readonly kind: "dot"; readonly color: Color }
  | { readonly kind: "bar"; readonly color: Color; readonly length: number }
  | { readonly kind: "cross"; readonly color: Color; readonly arm: number };

function marks(s: Stamp): number {
  switch (s.kind) {
    case "dot":
      return 1;
    case "bar":
      return s.length;
  }
}
```

```text
error TS2366: Function lacks ending return statement and return type does not include 'undefined'.
```

<!-- Verificado por check.sh: el bloque ts rechazado de arriba. -->

En `press`, que no devuelve nada, el compilador no tiene de qué quejarse: un `switch` que no hace
nada con la cruz es un procedimiento válido. Ahí lo atrapa el lint del libro, con la regla de
`switch` exhaustivo del capítulo 9:

```ts id=press-without-cross
export function press(c: Cursor, s: Stamp): void {
  switch (s.kind) {
    case "dot":
      c.put(s.color);
      break;
    case "bar":
      for (let i = 0; i < s.length; i++) {
        c.put(s.color);
        if (i < s.length - 1) c.move("east");
      }
      for (let i = 0; i < s.length - 1; i++) c.move("west");
      break;
  }
}
```

```text
error  Switch is not exhaustive. Cases not matched: "cross"  @typescript-eslint/switch-exhaustiveness-check
```

<!-- Verificado por ejemplos/cap18/rechazados/press-without-cross.ts (check.sh). -->

**Agregar una operación.** Ahora queremos una pregunta nueva para todos los sellos: qué colores
usa. Con la variante, se escribe una función nueva, `colors(s)`, con su `switch`, en un solo lugar,
y no se toca nada de lo que ya estaba. Con clases, hay que agregar el método a la interfaz y a
*cada* clase. El compilador también los encuentra:

```ts rechazado espera=TS2420
interface Stamp {
  press(c: Cursor): void;
  marks(): number;
  colors(): Color[];
}

class Dot implements Stamp {
  readonly color: Color;

  constructor(color: Color) {
    this.color = color;
  }

  press(c: Cursor): void {
    c.put(this.color);
  }

  marks(): number {
    return 1;
  }
}
```

```text
error TS2420: Class 'Dot' incorrectly implements interface 'Stamp'.
  Property 'colors' is missing in type 'Dot' but required in type 'Stamp'.
```

<!-- Verificado por check.sh: el bloque ts rechazado de arriba. -->

| | Agregar un caso (un sello nuevo) | Agregar una operación (una pregunta nueva) |
|---|---|---|
| **Variante** | Tocar cada función; el compilador y el lint dicen cuáles | Una función nueva, en un lugar |
| **Clases con una interfaz** | Una clase nueva, en un lugar | Tocar cada clase; el compilador dice cuáles |

Philip Wadler le puso nombre a esta tensión en 1998: el **problema de la expresión** (*the
expression problem*). Dicho en palabras simples: cuando tenés casos y operaciones, una
organización hace barato agregar casos y la otra hace barato agregar operaciones, y conseguir las
dos cosas a la vez, sin tocar lo que ya está y con el compilador chequeando todo, es difícil en
casi cualquier lenguaje (Wadler, 1998).

No hay una respuesta que valga siempre. Hay una pregunta que decide casi siempre: **¿quién agrega
los casos?**

- Si los casos los decidís vos, son pocos y cambian poco, el conjunto es **cerrado**, y conviene
  una variante. El `Result` de Rune es así: un programa termina bien, falla o se cuelga, y no hay
  una cuarta manera. Cada función que mira un `Result` tiene un `switch`, y si algún día apareciera
  un cuarto caso, el compilador listaría todos los lugares que hay que revisar.
- Si los casos los agregan otros (otro módulo, otro equipo, el usuario de una biblioteca, un
  agente mañana), el conjunto es **abierto**, y conviene una interfaz. Los casos de un juez son
  así: cada ejercicio trae los suyos, y lo que corre el juez no los conoce.

Con agentes, esta elección tiene una consecuencia más. Una variante cerrada le da al compilador
una lista: cada vez que un agente agrega un caso, el compilador le muestra (y te muestra) todos los
lugares donde ese caso tiene que tener respuesta. Una interfaz abierta deja agregar un caso sin
tocar nada, y eso es cómodo y es un riesgo: nadie revisa que la clase nueva cumpla lo que la
interfaz *promete*, más allá de los tipos de sus métodos. El compilador verifica que `Cross`
tenga `press` y `marks`; no verifica que `marks` diga la verdad sobre `press`. Eso lo tiene que
verificar un juez, y es el ejercicio 03 de este capítulo.

## 18.8. Objetos y agentes

Los agentes escriben clases con mucha naturalidad: buena parte del código del que aprendieron está
escrito así. Lo que conviene mirar cuando entregan una:

1. **La cara pública.** Igual que con un módulo, antes que los cuerpos: qué métodos y campos
   públicos tiene, qué promete cada uno, qué regla del estado cuida cada método que lo cambia.
2. **`#` o `private`.** Un `private` tiene una puerta con corchetes. Si el estado importa, `#`.
3. **El estado de quién.** Un campo `static`, o una variable del módulo que usan los métodos, es
   estado compartido entre todos los objetos de la clase. Puede ser lo que querés; casi nunca lo
   es. El ejercicio 02 es ese error.
4. **Lo que se devuelve.** Un método que devuelve un arreglo privado tal cual le entrega a quien
   llama una referencia a su estado, y quien llama lo puede cambiar sin pasar por ninguna regla.
   Se devuelve una copia, o un tipo `readonly`.
5. **Los tests.** Un `toEqual` entre objetos con campos `#` no compara nada. Los tests preguntan
   por la interfaz.
6. **Los `extends`.** Cada subclase depende de la implementación de la clase de arriba. ¿Hacía falta
   heredar, o alcanzaba con guardar un objeto adentro?
7. **Los métodos sueltos.** Un método pasado como argumento (`map(t.take)`) pierde su `this`.

## 18.9. Los tres momentos de este capítulo

> **A mano.** La ronda de mate: un cebador, gente que se suma y se va, y el mate que pasa en orden.
> El estado son dos campos privados, y la parte difícil es mantenerlos de acuerdo cuando alguien
> se va.

```ejercicio ruta=cap18-objetos/01-la-ronda-de-mate
```

> **Revisar al agente.** El turnero de este capítulo, escrito por un agente que lo probó con tres
> números y un llamado. Antes de juzgarlo, conviene leer sólo las declaraciones de sus campos.

```agente ruta=cap18-objetos/02-dos-turneros
```

```prediccion
pregunta: Con el ticket machine del agente, la panadería da cinco números. Después se construye el ticket machine de la farmacia. ¿Qué número da su primer `take()`?
opciones:
  - "1"
  - "6"
  - "5"
  - "Falla: la farmacia no tiene a nadie esperando"
correcta: "6"
explicacion: |
  El agente declaró los contadores con `static`: son de la clase, no de cada ticket machine.
  Hay un solo par de contadores para todos los ticket machines del programa.
  Su prueba no lo podía ver porque usaba un solo ticket machine.
```

> **Delegar con filtro.** Un sello nuevo, la cruz. Agregarla es fácil: una clase más, sin tocar
> nada. Lo que el compilador no puede verificar es que su `marks()` diga la verdad sobre su
> `press`. Te proponemos escribir esa ley como juez, para todos los sellos, antes de leer al agente.

```ejercicio ruta=cap18-objetos/03-un-sello-nuevo
```

```agente ruta=cap18-objetos/03-un-sello-nuevo
```

La cruz del agente se ve bien: un centro y cuatro brazos del color pedido. Pero dibuja cada brazo
desde el centro, y el centro recibe cuatro marcas en lugar de una. En colores no se nota. La ley
“`press` pone exactamente `marks()` marcas” lo nota en el primer caso, y la escribiste una sola
vez para todos los sellos, los que hay y los que vengan.

## Ejercitación

1. **Estado, comportamiento, identidad.** Para el cursor de Rune, el turnero y un sello `Bar`,
   ¿cuál es su estado, cuáles son sus métodos y cambia con el tiempo? ¿Alguno no tiene
   estado que cambie? ¿Hacía falta que fuera una clase?

2. **Dos nombres.** La tarea es escribir una función `serveAll(t: TicketMachine): void` que llame a
   todos los que están esperando, y llamarla con la panadería. ¿Qué dice `waiting()` después, desde
   afuera? ¿Por qué? Conviene compararlo con lo que pasaba en el capítulo 17 si una función recibía
   una huerta y la “cambiaba”.

3. **Un test que no prueba.** Te proponemos escribir un test con `toEqual` que compare un turnero
   nuevo con uno que dio diez números, y comprobar que pasa. Después, reescribirlo para que pregunte
   por la interfaz y falle. ¿Qué métodos usaste?

4. **De `private` a `#`.** Si tomás `SoftTicketMachine` de la sección 18.4 y pasás su campo a `#`,
   ¿qué pasa con `restore`? Si el reinicio del turnero fuera un pedido real, ¿qué método agregarías
   a la interfaz, con qué contrato y qué precondición?

5. **Arreglar la herencia.** Hay dos maneras de arreglar `CountingTicketMachine` sin dejar de
   heredar: sacar el `override` de `takeMany`, o dejarlo y no sumar en él. ¿Cuál funciona con el
   `TicketMachine` de hoy? ¿Cuál seguiría funcionando si alguien cambiara `takeMany` de
   `TicketMachine` para que no use `take`?

6. **Variante o clases.** Para cada conjunto, se pide decidir si lo escribirías como variante o como
   interfaz con clases, y por qué: los estados de un pedido en un comercio (en preparación,
   enviado, entregado, cancelado); los medios de pago que acepta una tienda en línea; las piezas de
   un juego de ajedrez; los formatos de archivo que un programa sabe exportar, si otros pueden
   agregar formatos.

7. **La cruz como variante.** El ejercicio consiste en agregar la cruz a la versión con variante de
   los sellos. Antes de escribir los `case`, podés correr el compilador y el lint: ¿cuántos lugares
   te señalan? Después, agregar la operación `colors` a la versión con clases y contar lo mismo.

8. **Pedirle una clase.** Podés pedirle a un agente “una clase para una heladera que lleve la cuenta
   de lo que hay adentro” y revisar su respuesta con la lista de la sección 18.8. ¿Usó `#` o
   `private`? ¿Devuelve sus arreglos tal cual? ¿Escribió tests con `toEqual`?

## Lo que el agente no decide por vos

Qué es un objeto y qué es un valor. Un agente va a escribir clases porque es lo más común en el
código del que aprendió, y va a escribirlas bien en lo mecánico. Lo que no decide por vos es si
ese estado tiene que cambiar o alcanzaba con devolver uno nuevo, de quién es cada campo, qué reglas
cuida cada método, y si un conjunto de casos es cerrado (y merece una variante que el compilador
pueda recorrer entera) o abierto (y merece una interfaz y un juez que verifique lo que cada caso
nuevo promete). Esas son decisiones de diseño, y se notan meses después, cuando alguien, quizás
otro agente, agrega un caso o una operación.

## Referencias

- **Bloch, J. (2018).** *Effective Java*. 3.ª edición. Addison-Wesley. Ítem 18: “Favor
  composition over inheritance”.
- **Ecma International (2022).** *ECMAScript 2022 Language Specification* (ECMA-262, 13.ª
  edición). Campos y métodos privados de clase. https://262.ecma-international.org/13.0/
- **Gamma, E., Helm, R., Johnson, R. y Vlissides, J. (1994).** *Design Patterns: Elements of
  Reusable Object-Oriented Software*. Addison-Wesley. Capítulo 1 (“Favor object composition over
  class inheritance”).
- **Microsoft (2025).** *The TypeScript Handbook*. “Classes”.
  https://www.typescriptlang.org/docs/handbook/2/classes.html
- **Wadler, P. (1998).** “The Expression Problem”. Mensaje a la lista java-genericity, 12 de
  noviembre de 1998. https://homepages.inf.ed.ac.uk/wadler/papers/expression/expression.txt
