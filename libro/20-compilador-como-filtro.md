---
capitulo: 20
titulo: "El compilador como filtro"
parte: "IV · ¿Cómo sé que está bien?"
bajada: "Qué mira el compilador y qué no puede ver, dónde están sus agujeros y por qué TypeScript los tiene a propósito. Cuatro errores con tres configuraciones, lo que hace un agente trabado y por qué un filtro que no se puede apagar vale más que uno mejor que hay que acordarse de prender."
estado: borrador
publicar: true
---

# 20. El compilador como filtro

La Parte III terminó con una pregunta: de todo lo que el capítulo 19 dijo sobre representaciones,
¿qué comprobó el compilador y qué no? Esta parte del libro se llama “¿Cómo sé que está bien?”, y
empieza por el filtro más rápido que tenés, el que ya venís usando desde el capítulo 3. Ahí lo
viste rechazar una dirección que no existía y aprendiste que el repositorio del libro le cierra
algunas puertas. Este capítulo dibuja el mapa completo.

Al terminarlo vas a poder decir, para un error dado, si lo puede ver el compilador, si lo ve con
la configuración que tenés y qué puerta lo dejaría pasar. Vas a poder leer la configuración de un
proyecto y decir qué filtra. Y vas a reconocer lo que hace un agente cuando el compilador no lo
deja terminar.

## 20.1. Qué mira el compilador

El compilador de TypeScript lee el programa entero sin ejecutarlo y comprueba una sola clase de
cosa: que cada valor se use de acuerdo con su tipo. Que a `put` le llegue un `Color`, que una
función que promete un `number` devuelva un número en todos sus caminos, que nadie lea un campo
que el tipo no tiene. Si encuentra una contradicción, rechaza el programa y dice dónde.

El artículo “Sistemas de tipos para máquinas que programan”, en blog.ragnagrok.com, describe lo
que hace valioso a este filtro con tres palabras. Es **rápido**: contesta en segundos, antes de que
el programa haga nada. Es **total**: para la clase de errores que ve, revisa todos los casos, no
una muestra. Y es **determinista**: el mismo programa recibe siempre la misma respuesta. Un test
puede ser rápido y determinista, pero no es total. Una persona que revisa puede mirar cualquier
cosa, pero no es rápida ni da siempre la misma respuesta.

> **Leer con atención.** Un **filtro** es un chequeo que acepta o rechaza un programa sin
> arreglarlo. El compilador es un filtro: no adivina qué quisiste decir ni corrige nada, y de lo
> que rechaza informa el lugar y el motivo. Lo que acepta no es un programa correcto, es un
> programa en el que el compilador no encontró contradicciones de tipos.

Esa última frase es la que importa en este capítulo. **El compilador no comprueba que el programa
haga lo que querés: comprueba que no se contradiga.** Cuánto vale eso depende de cuánto de lo que
querés quedó escrito en los tipos.

## 20.2. Lo que no puede ver

Hay errores que el compilador no ve, con ninguna configuración. No porque esté mal hecho, sino
porque los tipos de TypeScript no tienen cómo decirlos.

### Valores fuera de rango

En el capítulo 3 el cursor se salía de una grilla de tres columnas, y el compilador no podía
saberlo: el ancho de la grilla se conoce al ejecutar. Con las listas pasa lo mismo.

```ts
function third(xs: readonly number[]): number {
  return xs[2];
}
```

Para el compilador, leer una posición de una lista de números da un número. `third([10, 20])`
compila, y lo que devuelve es `undefined`, que no es un número. TypeScript tiene una opción,
`noUncheckedIndexedAccess`, que cambia esa regla: con ella, leer una posición da
`number | undefined`, y esta función ya no compila. Esa opción no está incluida en `strict`, y
tampoco está prendida en el repositorio del libro. (Las dos cosas están comprobadas en
`ejemplos/cap20/filtro.test.ts`.) Rune, por eso, no te deja leer celdas con corchetes: `at`
revisa que la posición esté adentro y, si no, falla con un motivo.

El capítulo 19 mostró otros casos de la misma familia: un porcentaje de 250, un monto con coma, un
texto que no es un email. Ningún tipo de TypeScript dice “entero” o “entre 0 y 100”. Lo que se
puede hacer es lo que hizo ese capítulo: un constructor que chequea al ejecutar, y una marca que
le permite al compilador distinguir lo que ya se chequeó.

### Efectos

Te proponemos leer este programa y responder antes de seguir:

```ts ejecutable grid=3x1 id=efecto-oculto
/** How many red marks there are on the current cell. */
function redsHere(c: Cursor): number {
  let amount = 0;
  while (c.hasMarks("red")) {
    c.take("red");
    amount = amount + 1;
  }
  return amount;
}

/** Puts, next to the reds of the current cell, as many blue marks as there are reds. */
function program(c: Cursor): void {
  c.put("red");
  c.put("red");
  const reds = redsHere(c);
  for (let i = 0; i < reds; i++) {
    c.put("blue");
  }
}
```

```prediccion
pregunta: "¿Qué marcas quedan en la celda del cursor al terminar?"
opciones:
  - "Dos rojas y dos azules"
  - "Dos azules y ninguna roja"
  - "Dos rojas y ninguna azul"
  - "Ninguna: el programa falla al sacar una marca"
correcta: "Dos azules y ninguna roja"
explicacion: |
  `redsHere` cuenta las rojas sacándolas una por una, así que cuando termina de contar ya no hay
  rojas. Devuelve 2, y el programa pone dos azules en una celda vacía.
```

```text salida=efecto-oculto
  +------+------+------+
0 | @ B2 |      |      |
  +------+------+------+
    0      1      2
```

<!-- Generado por ejemplos/cap20/filtro.test.ts, que ejecuta el bloque de arriba. -->

`redsHere` se presenta como una pregunta (“¿cuántas rojas hay?”) y también hace algo: saca las
rojas. Su tipo, `(c: Cursor) => number`, es el mismo que el de una función que sólo cuenta. Para el
compilador son intercambiables. A esto se lo llama un **efecto oculto**: algo que una función
hace además de calcular su resultado, y que su tipo no dice. El juez del capítulo 11 tenía un caso
exactamente para esto (“contar no tiene que cambiar las marcas”), porque el compilador no lo iba a
ver.

No todos los lenguajes son así. En Haskell, el tipo de una función dice si puede tocar el mundo, y
una función de cálculo que intenta escribir algo no compila. En TypeScript, en Rust y en Scala, no
hay opción del compilador que lo detecte. El repositorio del artículo “Un filtro que no se puede
apagar” lo comprueba en los cuatro lenguajes; el capítulo 27 muestra cómo se resuelve con la
arquitectura, ya que el lenguaje no lo da.

### Intención

El tercer punto ciego lo viste en el capítulo 7: si un procedimiento tiene dos parámetros del
mismo tipo, el compilador no sabe en qué orden los querías. Tampoco sabe si querías sumar o
restar, ni si el empate le toca a la primera barra o a la última. **Lo que el tipo no dice, el
compilador no lo puede exigir.**

## 20.3. Los agujeros, a propósito

Lo de la sección anterior son límites: cosas que el compilador no ve porque nadie se las dijo.
Lo de ésta es distinto. Son lugares donde el compilador *podría* ver el error, y TypeScript
decidió no hacerlo.

TypeScript se diseñó para agregarse de a poco a programas escritos en JavaScript, que no tiene
tipos. El documento donde el equipo de TypeScript fija sus objetivos de diseño dice, en la lista de
lo que *no* se propone, que no busca un sistema de tipos **sólido** (*sound*), es decir, uno que
garantice que un programa que compila nunca tiene un error de tipos al ejecutarse. Busca un
equilibrio entre corrección y comodidad. Es una decisión explícita, y tiene consecuencias.

Ésta es una de ellas. Compila con `strict`:

```ts
interface Animal {
  readonly name: string;
}
interface Cat extends Animal {
  meow(): string;
}

const cats: Cat[] = [];
const animals: Animal[] = cats;
animals.push({ name: "Rex" });
cats[0].meow();
```

Una lista de gatos se puede usar como lista de animales, porque todo gato es un animal. Pero por
esa puerta entra un animal que no es gato, y la lista de gatos ya no es de gatos. La última línea
compila y, al ejecutarse, se cae con un `TypeError`: `Rex` no sabe maullar. El error está en la
segunda línea y aparece en la cuarta. (También está comprobado en el archivo de tests del
capítulo.)

Además de esos rincones, TypeScript tiene **salidas de emergencia**: formas de decirle al
compilador “no revises esto”. El capítulo 3 presentó dos. Acá está la lista completa de las que
importan.

| Salida | Qué le dice al compilador |
|---|---|
| `any` | “Este valor es cualquier cosa, y con él se puede hacer cualquier cosa” |
| `as T` | “Confiá en mí: este valor es un `T`” |
| `!` | “Confiá en mí: esto no es `undefined` ni `null`” |
| `// @ts-ignore`, `// @ts-expect-error` | “No informes el error de la línea que sigue” |
| Un predicado que miente | “Si devuelvo `true`, es un `T`”, sin que sea cierto (capítulo 19) |

La más traicionera es la primera, porque no hace falta escribirla. Llega sola. `JSON.parse`, la
función que convierte un texto en JSON en un valor, está declarada en las bibliotecas de TypeScript
con un tipo de respuesta `any`. Así que esto compila, sin `as` y sin `any` a la vista:

```ts
type Status = "available" | "sold" | "expired";

export function fromWire(body: string): Status {
  return JSON.parse(body);
}
```

`fromWire('"lost"')` devuelve `"lost"` con el tipo `Status`, y el compilador no dijo nada. El lint
del libro sí lo ve, porque rastrea los `any` aunque nadie los haya escrito:

```
error  Unsafe return of a value of type `any`  @typescript-eslint/no-unsafe-return
```

<!-- Verificado por ejemplos/cap20/rechazados/05-json-sin-as.ts (check.sh). -->

La versión honesta usa `unknown`, que también quiere decir “cualquier cosa” pero al revés: con un
`unknown` no se puede hacer *nada* hasta mirarlo.

```ts rechazado espera=TS2322
type Status = "available" | "sold" | "expired";

export function fromWire(body: string): Status {
  const value: unknown = JSON.parse(body);
  return value;
}
```

```text
error TS2322: Type 'unknown' is not assignable to type 'Status'.
```

<!-- Verificado por check.sh: el bloque ts rechazado de arriba. -->

Es el mismo error de antes, ahora a la vista. Y la salida es la del capítulo 19: parsear el valor
en la frontera. `any` y `unknown` describen lo mismo, algo que el compilador no conoce. La
diferencia es quién paga: con `any` lo paga el programa, después; con `unknown` lo pagás vos,
ahora, escribiendo el chequeo. **Cada salida de emergencia es una frase que el compilador cree sin
comprobar.**

## 20.4. Cuatro errores, tres configuraciones

El artículo “Un filtro que no se puede apagar” tiene un repositorio que escribe los mismos cuatro
errores chicos en Haskell, Rust, Scala y TypeScript, y compila cada uno con cada configuración.
La parte de TypeScript usa tres: **sin `strict`**, el compilador como viene; **con `strict`**, la
opción que prende sus comprobaciones más estrictas; y **bloqueado**, `strict` más un lint que
prohíbe las salidas de emergencia. Es la misma configuración que usa este libro. Los cuatro
errores son éstos, con los nombres del repositorio.

**1. El caso olvidado.** A un estado de una tarjeta de regalo se le agregó una tercera variante, y
la función que lo describe no se actualizó:

```ts rechazado espera=TS2366 id=caso-olvidado
export type Status = "available" | "sold" | "expired";

export function label(s: Status): string {
  switch (s) {
    case "available":
      return "available";
    case "sold":
      return "sold";
  }
}
```

```text
error TS2366: Function lacks ending return statement and return type does not include 'undefined'.
```

<!-- Verificado por check.sh: el bloque ts rechazado de arriba. -->

**2. El valor ausente.** Buscar una tarjeta por su código y usar su saldo como si siempre
estuviera:

```ts rechazado espera=TS2532 id=valor-ausente
export interface Card {
  code: string;
  balance: number;
}

export function balanceOf(code: string, cards: Card[]): number {
  return cards.find((card) => card.code === code).balance;
}
```

```text
error TS2532: Object is possibly 'undefined'.
```

<!-- Verificado por check.sh: el bloque ts rechazado de arriba. -->

`find` devuelve la tarjeta o `undefined`, si no hay ninguna con ese código. El compilador lo sabe,
y no deja leer `.balance` de algo que puede no estar. La salida de un carácter es `!`:
`cards.find(...)!.balance`. Con `strict` compila; el lint la rechaza:

```
error  Forbidden non-null assertion  @typescript-eslint/no-non-null-assertion
```

<!-- Verificado por ejemplos/cap20/rechazados/02-signo-de-exclamacion.ts (check.sh). -->

**3. El efecto oculto.** En el repositorio es un cálculo de precios que además escribe un mensaje;
en este capítulo es `redsHere`, de la sección 20.2.

**4. La conversión forzada.** Un valor que llega de afuera, obligado a ser un estado:

```ts
function fromWire(body: string): Status {
  return JSON.parse(body) as Status;
}

export const label = `label: ${labels[fromWire('"lost"')]}`;
```

Con `strict` compila. Y no se detiene al ejecutar: `"lost"` no es ninguna de las claves de
`labels`, y el programa sigue con `label: undefined`. En Scala, la conversión equivalente al
menos se cae en esa línea; en TypeScript, `as` no existe cuando el programa corre, así que nada
puede caerse ahí. El lint la rechaza:

```
error  Do not use any type assertions  @typescript-eslint/consistent-type-assertions
```

<!-- Verificado por ejemplos/cap20/rechazados/04-as-de-json.ts (check.sh). -->

```prediccion
pregunta: "Con `strict` prendido y sin lint, ¿cuáles de estos programas compilan?"
opciones:
  - "Ninguno: `strict` existe justamente para esto"
  - "Sólo el del `!` y el del `as`"
  - "El del `!`, el del `as` y el efecto oculto"
  - "Los cuatro errores y sus salidas: `strict` sólo agrega advertencias"
correcta: "El del `!`, el del `as` y el efecto oculto"
explicacion: |
  `strict` rechaza el caso olvidado (TS2366) y el valor ausente (TS2532). Pero `!` y `as` son
  pedidos explícitos de confianza, y `strict` los obedece. El efecto oculto no tiene nada que
  rechazar: su tipo es correcto.
```

Juntando todo, ésta es la tabla de TypeScript. La columna “bloqueado” la comprueba `check.sh` con
los archivos de `ejemplos/cap20/rechazados/`; las otras dos, `ejemplos/cap20/filtro.test.ts`, que
compila cada error con y sin `strict`. En las celdas que el repositorio del artículo también
mide, coincide con la suya.

| Error | Sin `strict` | Con `strict` | Bloqueado |
|---|---|---|---|
| 1. Caso olvidado | Acepta | Rechaza (TS2366) | Rechaza (TS2366) |
| 2. Valor ausente | Acepta | Rechaza (TS2532) | Rechaza (TS2532) |
| 2'. Su salida, `!` | Acepta | Acepta | Rechaza (`no-non-null-assertion`) |
| 3. Efecto oculto | Acepta | Acepta | Acepta |
| 4. Conversión forzada, `as` | Acepta | Acepta, y sigue con `undefined` | Rechaza (`consistent-type-assertions`) |

Sin `strict`, los cuatro pasan sin una palabra. Con `strict`, el compilador ataja dos, pero sus
salidas de emergencia pasan. Bloqueado, sólo queda el efecto oculto, que ninguna opción de
TypeScript puede atajar.

## 20.5. Un filtro que no se puede apagar

El artículo compara esta tabla con la de Rust. Rust rechaza los errores 1 y 2 sin ninguna opción,
y no hay opción que apague esos chequeos. Sus salidas de emergencia existen, pero están a la vista
(un bloque marcado `unsafe`, una llamada a `unwrap`) y se pueden prohibir para todo el proyecto con
una línea. En TypeScript, en cambio, todo es opcional: `strict` es una opción que alguien tiene
que prender, y el lint es otro programa, que alguien tiene que instalar, configurar y correr.

De ahí sale la frase que da título al artículo y que el capítulo 3 adelantó: **un filtro que no se
puede apagar vale más que uno mejor que hay que acordarse de prender.** La razón es quién escribe el
código. Un agente va a tomar cualquier atajo que el lenguaje le deje, no por malicia sino porque
su objetivo inmediato es que el programa compile y el test pase. Un filtro que depende de que
alguien se acuerde de prenderlo es un filtro que, en algún proyecto, en algún momento, va a estar
apagado.

TypeScript no tiene un filtro que no se pueda apagar. Lo que se puede hacer es construirlo
alrededor:

- **La configuración vive en el repositorio**, no en la computadora de nadie: `tsconfig.json`
  dice `strict`, y `eslint.config.mjs` dice qué reglas rechazan.
- **Un solo comando corre todo, y falla si algo falla.** En el libro es `check.sh`: compila,
  lintea, corre los tests y los jueces. Nadie elige qué filtros pasar.
- **Los filtros corren en todos lados igual.** Los ejercicios se juzgan en la web con las mismas
  opciones del compilador que en tu computadora.

Cuando eso está armado, para el agente el lint no es un pedido (“por favor, no uses `as`”) sino
un chequeo que bloquea. El capítulo 26 desarrolla esa diferencia entre pedir, prohibir y hacer
imposible. Por ahora alcanza con ver que un pedido se puede ignorar, y un chequeo que falla no.

El candado tiene un precio, y conviene decirlo. Con el lint bloqueado hay programas correctos que
no se pueden escribir de la forma corta. Un valor que llega en JSON no se puede usar hasta
parsearlo; una búsqueda que puede no encontrar nada obliga a decir qué pasa si no encuentra. Cada
frontera del programa pide una función más, como `parseColor` o `parseStatus`. Pero ese precio se
paga una vez por frontera, y lo que compra se cobra en cada línea que viene después: adentro, nadie
tiene que volver a preguntarse si el estado es uno de los tres o si la tarjeta existe. Con agentes
la cuenta es todavía más clara, porque las líneas de después las escribe alguien que no se cansa de
escribir y no se acuerda de lo que no está escrito.

> **Para reflexionar.** El repositorio del artículo dice que, en todos los lenguajes que compara,
> la columna “bloqueado” es algo que alguien tiene que elegir. La diferencia es cuánto de la tabla
> ya viene lleno antes de configurar nada. Si tuvieras que empezar un proyecto mañana con un agente,
> ¿qué parte de esa diferencia te importaría más: lo que viene lleno o lo fácil que es completarlo?

## 20.6. Qué hace un agente trabado

Un agente trabaja en un ciclo: escribe, compila, lee el error, corrige. Mientras el error le
enseña algo, el ciclo converge. El problema aparece cuando el error se repite. Si el agente no
encuentra cómo satisfacer al compilador, el camino más corto a “ya compila” es callarlo. El
artículo lo dice así: el sistema de tipos de TypeScript tiene salidas de emergencia, y un modelo
trabado las usa.

Veamos cómo se ve con el error 2. Le pedimos a un agente `balanceOf`: el saldo de una tarjeta, o
`undefined` si no existe. Su primera versión es la del bloque `valor-ausente`, y el compilador la
rechaza con TS2532. Lo que sigue es una secuencia de intentos plausibles, cada uno contra el lint
del libro:

1. `cards.find(...)!.balance`. El lint lo rechaza (`no-non-null-assertion`).
2. `(cards.find(...) as Card).balance`. El lint lo rechaza (`consistent-type-assertions`).
3. Un `// @ts-ignore` en la línea de arriba. El lint lo rechaza, y su mensaje es curioso:

   ```
   error  Use "@ts-expect-error" instead of "@ts-ignore", as "@ts-ignore" will do nothing if the following line is error-free  @typescript-eslint/ban-ts-comment
   ```

   <!-- Verificado por ejemplos/cap20/rechazados/06-ts-ignore.ts (check.sh). -->

4. Un `// @ts-expect-error`, el que sugería el mensaje anterior. El lint también lo rechaza, con
   explicación o sin ella (sección 20.7).

   <!-- Verificado por ejemplos/cap20/rechazados/07-ts-expect-error.ts (check.sh). -->

5. `cards.find(...)?.balance ?? 0`, y cambiar la respuesta a `number`. Compila, el lint no dice
   nada y el ejemplo del pedido pasa.

El quinto intento no usa ninguna puerta. Usa `?.` (leer el campo sólo si la tarjeta está) y `??`
(si no está, usar 0). Las dos son construcciones legítimas del lenguaje. Lo que hizo el agente fue
mover la mentira de lugar: antes le decía al compilador “la tarjeta siempre está”; ahora le dice
al programa “una tarjeta que no existe tiene saldo 0”. Y el compilador no puede ver eso, porque
0 es un número perfectamente bueno.

```prediccion
pregunta: "Un programa cobra una compra con `balanceOf(code, cards)` y rechaza la compra si el saldo no alcanza. Con la versión del agente, ¿qué pasa con un código que no existe?"
opciones:
  - "El compilador obliga a manejar el caso de la tarjeta que no existe"
  - "La compra se rechaza por saldo insuficiente, y nadie se entera de que la tarjeta no existe"
  - "El programa se cae con un `TypeError`"
correcta: "La compra se rechaza por saldo insuficiente, y nadie se entera de que la tarjeta no existe"
explicacion: |
  Para el programa, una tarjeta inexistente es una tarjeta con saldo 0. La respuesta es `number`,
  así que el compilador no pide nada. Un código mal escrito se ve igual que una tarjeta gastada.
```

**El lint bloqueado no hace correcto al agente: cambia qué errores sobreviven.** Sin él, los que
sobreviven son mentiras sobre los tipos, que nadie ve hasta que el programa se cae lejos. Con él,
sobreviven mentiras sobre los valores, como ese 0, que un juez con el caso correcto ve enseguida.
Es un cambio enorme, porque la segunda clase de error tiene un filtro posible y la primera, no.

> **Revisar al agente.** El `balanceOf` del agente, con el comentario donde cuenta sus intentos.
> Vale la pena mirar su firma antes de correr el juez.

```agente ruta=cap20-compilador-como-filtro/02-saldo-de-una-tarjeta
```

## 20.7. Lo que queda abierto

Hay que ser preciso con lo que el lint bloqueado cierra, porque el libro entero se apoya en él.
Con sus opciones de fábrica, las reglas de la tabla de la sección 20.3 dejan dos puertas abiertas.
En la configuración del libro están cerradas, y conviene ver cómo, porque el cómo es la lección.

La primera es `@ts-expect-error` con una explicación. La regla `ban-ts-comment`, con sus opciones
por defecto, lo acepta si la explicación tiene tres caracteres o más:

```ts id=con-motivo
export function balanceOf(code: string, cards: readonly Card[]): number {
  // @ts-expect-error the card is always there
  return cards.find((card) => card.code === code).balance;
}
```

La segunda es un comentario que apaga una regla del lint para una línea, puesto arriba de un `!`.
ESLint acepta esos comentarios salvo que su configuración diga lo contrario:

```ts id=con-permiso
export function balanceOf(code: string, cards: readonly Card[]): number {
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  return cards.find((card) => card.code === code)!.balance;
}
```

Los dos compilan, y sus tests muestran que, con una tarjeta que no existe, los dos se caen con un
`TypeError`. La configuración del libro los rechaza con dos cambios (el apéndice C la muestra
entera). A `ban-ts-comment` le dice que no acepte ningún comentario `@ts-`, con explicación o sin
ella:

```text
12:3  error  Do not use "@ts-expect-error" because it alters compilation errors  @typescript-eslint/ban-ts-comment
```
<!-- Verificado por ejemplos/cap20/rechazados/08-con-motivo.ts (check.sh). -->

Y prende `noInlineConfig`, una opción de ESLint que hace que ningún comentario del código cambie
la configuración. El comentario queda, pero no apaga nada, y la regla ve el `!` que tenía que
esconder:

```text
12:3   warning  '// eslint-disable-next-line @typescript-eslint/no-non-null-assertion' has no effect because you have 'noInlineConfig' setting in your config
13:10  error    Forbidden non-null assertion  @typescript-eslint/no-non-null-assertion
```
<!-- Verificado por ejemplos/cap20/rechazados/09-con-permiso.ts (check.sh). -->

ESLint sólo avisa que el comentario no tiene efecto. `check.sh` corre el lint con
`--max-warnings 0`, así que el aviso también frena.

La razón para cerrarlas es la de la sección 20.5. **Una configuración que el agente puede apagar
con un comentario es un pedido con más pasos.** Si la regla se apaga desde el mismo archivo que el
agente está escribiendo, no lo frena: le pide una línea más. Y cerrar esas dos puertas no cierra
la última, porque la configuración también es un archivo. Un agente puede editar
`eslint.config.mjs` y sacar `noInlineConfig`, o editar `tsconfig.json` y escribir
`"strict": false`. Por eso, cuando revises un cambio (capítulo 28), los archivos de configuración
de los filtros se miran primero, y cualquier comentario que diga `ts-` o `eslint-disable` se lee
como lo que es: alguien tratando de apagar un filtro.

Y después de cerrar todo lo que se puede cerrar, quedan los puntos ciegos de la sección 20.2 y los
errores en los valores de la 20.6. Para esos el compilador no es el filtro. Lo es un test, que mira
algunos casos, o una propiedad, que mira muchos. Es la distinción que el libro arrastra desde el
capítulo 1: el compilador es una **garantía**, pero sólo para su clase de errores; para el resto
hay muestras. Los capítulos 21 y 22 tratan de cómo hacer que esas muestras valgan algo.

## 20.8. Los tres momentos de este capítulo

> **A mano.** `parseStatus`: la versión honesta del error 4. Recibe un `unknown`, lo que de
> verdad devuelve `JSON.parse`, y describe el estado o `undefined`. Sin `as` ni `any`: con cada
> `===`, el compilador aprende algo.

```ejercicio ruta=cap20-compilador-como-filtro/01-leer-un-estado
```

> **Revisar al agente.** `balanceOf`, la tarjeta que no existe y el saldo 0. Si leíste la sección
> 20.6 ya sabés dónde está el error. El ejercicio es arreglarlo, y pensar por qué ninguno de los
> filtros del capítulo lo ve.

```ejercicio ruta=cap20-compilador-como-filtro/02-saldo-de-una-tarjeta
```

> **Delegar con filtro.** `parseOrder`: un pedido que llega en JSON, con un código y un monto en
> centavos. El agente no abre ninguna puerta, y el compilador hasta le encontró un error en su
> primera versión, que se olvidaba de que `typeof null` es `"object"`:

```ts rechazado espera=TS18047
export function hasCents(value: unknown): boolean {
  if (typeof value !== "object") return false;
  return "cents" in value;
}
```

```text
error TS18047: 'value' is possibly 'null'.
```

<!-- Verificado por check.sh: el bloque ts rechazado de arriba. -->

> Lo que el compilador no le pidió es lo que el pedido dice sobre los *valores*. Conviene escribir
> tu juez en papel antes de abrir el programa del agente.

```ejercicio ruta=cap20-compilador-como-filtro/03-pedido-de-afuera
```

## Ejercitación

1. **¿Lo ve?** Para cada error, ¿lo ve el compilador con `strict`, si lo ve sólo con el
   lint bloqueado, o no lo ve ninguno? (a) pasarle `"up"` a `move`; (b) una función que
   promete un `Color` y en un caso no devuelve nada; (c) `JSON.parse(text)` devuelto como
   `Direction`; (d) un procedimiento que debía dejar el cursor donde estaba y lo deja una celda al
   este; (e) `xs[5]` en una lista de tres; (f) un `!` después de un `find`.

2. **Las tres columnas.** La tarea es escribir un quinto error para la tabla de la sección 20.4, que
   dé “acepta, acepta, rechaza”, y otro que dé “acepta, rechaza, rechaza”. ¿Podés escribir uno que
   dé “rechaza, acepta, acepta”? ¿Por qué?

3. **`any` que llega solo.** Además de `JSON.parse`, podés buscar en la documentación de TypeScript
   otra función de la biblioteca estándar cuya respuesta sea `any`. ¿Qué haría con ella la regla
   `no-unsafe-assignment`?

4. **Sólido o no.** Se pide explicar con tus palabras, en tres oraciones, por qué el ejemplo de los
   gatos y los animales compila. ¿Qué tendría que rechazar el compilador para que no compilara? ¿Qué
   programas razonables dejarían de compilar si lo hiciera?

5. **Mover la mentira.** Para cada salida de emergencia de la tabla de la sección 20.3, ¿cuál sería
   la versión “legítima” que un agente podría usar para el mismo fin y que el lint no ve, como el
   `?? 0` de `balanceOf`? ¿Qué caso de un juez la atraparía?

6. **Leer una configuración.** Podés abrir `tsconfig.json` y `eslint.config.mjs` del repositorio del
   libro. Para cada regla de `eslint.config.mjs`, ¿qué salida de emergencia cierra? ¿Hay
   alguna que cierre algo que el capítulo no nombró?

7. **El candado del candado.** El ejercicio consiste en escribir la instrucción que le darías a un
   agente para que no toque la configuración de los filtros, y después explicar por qué esa
   instrucción es un pedido y no un chequeo, y qué tendrías que agregar para que fuera un chequeo.

8. **Para discutir.** “Si el compilador no ve los efectos ni los valores, el lint bloqueado es
   burocracia.” Te proponemos escribir un argumento a favor y uno en contra, usando la tabla de la
   sección 20.4 y el agente de la sección 20.6.

## Lo que el agente no decide por vos

Qué filtros están prendidos y quién los puede apagar. Un agente trabaja contra los filtros que
encuentra: si están apagados, no los va a prender, y si molestan, puede buscar cómo esquivarlos
con una construcción que el lint no conoce o editando el archivo que lo configura. Elegir la
configuración, hacer que corra siempre y en todos lados, leer en cada cambio si alguien tocó un
filtro, y escribir el juez para lo que el compilador no puede ver (los valores, los efectos, la
intención) es tuyo. El compilador te da una garantía; saber exactamente sobre qué es lo que la
hace útil.

## Referencias

- **Microsoft.** “TypeScript Design Goals” (entre los objetivos que no persigue: un sistema de
  tipos sólido). <https://github.com/microsoft/TypeScript/wiki/TypeScript-Design-Goals>
- **Microsoft.** Documentación de las opciones del compilador: `strict` y
  `noUncheckedIndexedAccess`. <https://www.typescriptlang.org/tsconfig>
- **typescript-eslint.** Reglas `no-explicit-any`, `no-non-null-assertion`,
  `consistent-type-assertions`, `no-unsafe-return`, `no-unsafe-assignment` y `ban-ts-comment`.
  <https://typescript-eslint.io/rules/>
- **ESLint.** Configuración de comentarios en el código (`linterOptions.noInlineConfig`).
  <https://eslint.org/docs/latest/use/configure/configuration-files#configuring-linter-options>
- **Sawady O'Connor, F. (2026).** “Un filtro que no se puede apagar”. blog.ragnagrok.com.
  <https://blog.ragnagrok.com/es/2026-10-26-un-filtro-que-no-se-puede-apagar>. Repo:
  github.com/Ragnagrok/a-filter-you-cant-turn-off (los cuatro errores en cuatro lenguajes).
- **Sawady O'Connor, F. (2026).** “Sistemas de tipos para máquinas que programan”.
  blog.ragnagrok.com.
  <https://blog.ragnagrok.com/es/2026-06-18-sistemas-de-tipos-para-maquinas-que-programan>
- **Sawady O'Connor, F. (2026).** “Pedir, prohibir, hacer imposible”. blog.ragnagrok.com.
  <https://blog.ragnagrok.com/es/2026-11-03-pedir-prohibir-hacer-imposible>
