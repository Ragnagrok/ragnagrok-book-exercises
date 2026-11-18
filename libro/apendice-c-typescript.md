---
capitulo: 103
titulo: "Apéndice C. El TypeScript de este libro"
parte: "Apéndices"
bajada: "El subconjunto de TypeScript que usa el libro, capítulo por capítulo; la configuración del compilador y del lint que le cierra las puertas, línea por línea; lo que el libro evita a propósito; y un glosario de conceptos y construcciones."
estado: borrador
publicar: true
---

# Apéndice C. El TypeScript de este libro

TypeScript es un lenguaje grande. Tiene construcciones para migrar programas viejos de JavaScript,
para describir bibliotecas que no se escribieron en TypeScript y para decirle al compilador que no
mire. Este libro usa una parte chica, y la usa con las puertas cerradas. Este apéndice dice cuál es
esa parte, dónde aparece cada pieza, qué configuración la cierra y qué se deja afuera, con la
razón de cada cosa.

**La idea de fondo es la del capítulo 20: un filtro sirve si no se puede apagar.** Todo lo que
sigue es la forma concreta de esa idea en este repositorio.

La versión es **TypeScript 5.9.3**, no la 7, porque el lint que usa el libro necesita la interfaz
de JavaScript del compilador, y el compilador nativo de la versión 7 todavía no la ofrece (está en
`DECISIONES.md`).

## C.1. Lo que se usa, capítulo por capítulo

| Cap. | Lo que aparece | Para qué |
|---|---|---|
| 3 | `import … from "rune"`; `function program(c: Cursor): void`; `export`; llamadas a métodos (`c.put("red")`); un programa como función flecha dentro de `run` (`(c) => { … }`) | El primer programa. Las opciones `strict` y el lint, por primera vez |
| 4 | Valores y expresiones: `number`, `string`, `boolean`; operadores; `===`; uniones de literales (`Color`, `Direction`: **variantes sin datos**); registros literales (`{ x: 0, y: 0 }`); `const` | Una expresión describe un valor; un tipo clasifica valores |
| 5 | Secuencia de comandos; `run` y su resultado (`r.kind`); `requires` | Comandos, efectos y fallas |
| 6 | Procedimientos propios: `function drawBar(c: Cursor): void { … }`; comentarios de documentación `/** … */` | Subtareas con nombre y contrato |
| 7 | Parámetros con tipo (`color: Color`, `length: number`) | Huecos en un procedimiento |
| 8 | `for (let i = 0; i < n; i++)`; funciones que devuelven un valor (`return`, tipo de respuesta) | Repetición simple; funciones |
| 9 | `if`/`else`; `&&`, `\|\|`, `!`; `switch` sobre una variante; `never` para el caso imposible | Alternativas; el caso olvidado que el compilador ve |
| 10 | `while` | Repetición condicional y recorridos |
| 11 | `let`, reasignación, `i++`; acumuladores | Variables |
| 12 | Nada nuevo: un programa largo con todo lo anterior | Leer un programa ajeno |
| 13 | `interface`, `type`, `readonly`; tipos genéricos (`Grid<T>`); `Record<K, V>`; `for (const p of …)` | Registros; la grilla con contenido propio |
| 14 | Uniones discriminadas por `kind` (**variantes con datos**); estrechar el tipo preguntando por `kind`; `switch` exhaustivo con `never` | Hacer irrepresentable lo ilegal |
| 15 | Listas: `T[]`, `readonly T[]`, `[a, b]`, `.length`, corchetes, `.at(i)`; `map`, `filter`, `reduce`, `some`, `find`; `undefined` | Recorridos con nombre; el índice que el tipo no vigila |
| 16 | `Map<K, V>`, `Set<T>`; `??` | Diccionarios y conjuntos |
| 17 | Módulos: varios archivos, `export` y lo que no se exporta | Interfaz e implementación |
| 18 | `class`, `constructor`, `new`, `this`, campos privados `#campo`, `implements`, `extends`, `instanceof`, `throw` | Objetos; cuándo una unión es mejor que una jerarquía |
| 19 | Tipos con marca (`string & { readonly __brand: "Email" }`); predicados de tipo (`text is Email`); `JSON.parse`; `bigint`, de pasada | Parsear en vez de validar |
| 20 | `unknown`; `typeof`; `?.`; las puertas (`any`, `as`, `!`, `@ts-ignore`, `@ts-expect-error`, `eslint-disable`) mostradas para ver cómo el lint las rechaza | El compilador como filtro |
| 21 | `describe`, `it`, `expect` de vitest | Tests por ejemplos |
| 22 | `fc.property`, `fc.assert` y generadores de fast-check; `rune/arbitraries` | Propiedades |

Los capítulos 23 a 32 se están escribiendo. Hasta acá, lo que agregan es sobre todo **uso**
(especificaciones, jueces, revisiones, el núcleo de un juego), no construcciones nuevas del
lenguaje. Esta tabla se completa cuando estén.

Dos observaciones sobre la tabla. La primera: **las clases llegan tarde a propósito.** Hasta el
capítulo 18, el lector escribe funciones, registros y variantes. El `Cursor` es un objeto con
métodos, pero su tipo es una `interface`; la única clase de Rune, `Failure`, el lector la usa sin
escribir ninguna. La segunda: **las variantes aparecen dos veces**, sin datos en el capítulo 4 y
con datos en el 14, y son el mismo concepto. Por eso no hay enums (sección C.4).

## C.2. Las opciones del compilador

Éste es el `tsconfig.json` del repositorio, completo:

```jsonc id=tsconfig
{
  // El TypeScript del libro: strict y sin APIs de Node ni del navegador en el código del lector.
  "compilerOptions": {
    "target": "es2022",
    "lib": ["es2022"],
    "module": "esnext",
    "moduleResolution": "bundler",
    "strict": true,
    "noFallthroughCasesInSwitch": true,
    "noImplicitReturns": true,
    "noEmit": true,
    "skipLibCheck": true,
    "allowImportingTsExtensions": true,
    "types": [],
    "paths": {
      "rune": ["./rune/src/index.ts"],
      "rune/arbitraries": ["./rune/src/arbitraries.ts"]
    }
  },
  "include": ["rune", "ejercicios", "ejemplos", "interactivo"],
  // El código que el compilador tiene que rechazar se chequea aparte, archivo por archivo.
  "exclude": ["ejemplos/**/rechazados/**"]
}
```
<!-- ejemplos/apendice-c/configuracion.test.ts verifica que este bloque es tsconfig.json, letra por letra. -->

Línea por línea:

| Línea | Qué hace | Por qué está |
|---|---|---|
| `"target": "es2022"` | El JavaScript que el compilador tendría como destino | Una versión que corre en cualquier Node y navegador actuales |
| `"lib": ["es2022"]` | Qué funciones y objetos predefinidos existen: los del lenguaje, y nada más | El código del lector no tiene ni la ventana del navegador ni `console`. Lo que un programa describe se muestra con `toText` y se juzga con un juez |
| `"module": "esnext"` y `"moduleResolution": "bundler"` | Los módulos son los del estándar (`import` y `export`), resueltos como lo hacen las herramientas modernas | Así funcionan vitest, tsx y el compilador del navegador |
| `"strict": true` | Prende toda la familia de chequeos estrictos (lista abajo) | Es la primera puerta cerrada (capítulo 3) |
| `"noFallthroughCasesInSwitch": true` | Un `case` que hace algo tiene que terminar con `break`, `return` o `throw` | Que un caso “se caiga” al siguiente sin decirlo es un error clásico, y no sale en un test que no pase por ese caso |
| `"noImplicitReturns": true` | Todos los caminos de una función que devuelve algo dicen qué devuelven | Que el camino olvidado no pase en silencio, aunque el tipo admita `undefined` |
| `"noEmit": true` | El compilador chequea pero no escribe archivos `.js` | Al código lo ejecutan vitest y tsx directamente; el compilador sólo juzga |
| `"skipLibCheck": true` | No revisa los archivos de tipos (`.d.ts`) de las dependencias | Los errores de las bibliotecas no son del lector; con esto el chequeo además es más rápido |
| `"allowImportingTsExtensions": true` | Permite importar con la extensión: `from "./basics.ts"` | El mismo `import` funciona en el compilador, en tsx y en el navegador |
| `"types": []` | No suma al ámbito global los tipos de ningún paquete instalado, aunque esté (`@types/node` lo está, para las herramientas) | Junto con `lib`, deja afuera las APIs de Node: leer archivos o la red no es algo que el código del lector pueda hacer por accidente |
| `"paths"` | `"rune"` y `"rune/arbitraries"` apuntan al código fuente de Rune | Se importa `from "rune"` como cualquier biblioteca, y se lee su código como cualquier archivo del repositorio |
| `"include"` | Qué carpetas se chequean: Rune, los ejercicios, los ejemplos y el núcleo interactivo | Todo el código del libro pasa por el mismo filtro |
| `"exclude"` | Deja afuera `ejemplos/**/rechazados/**` | Ese código *tiene* que ser rechazado. `check.sh` lo compila aparte, archivo por archivo, y exige que se rechace por la razón que dice su primera línea |

### Qué prende `strict`

Según la referencia de TypeScript, `strict` equivale a prender nueve opciones juntas: `alwaysStrict`,
`strictNullChecks`, `strictBindCallApply`, `strictBuiltinIteratorReturn`, `strictFunctionTypes`,
`strictPropertyInitialization`, `noImplicitAny`, `noImplicitThis` y `useUnknownInCatchVariables`.
Las dos que más se ven en el libro:

- **`noImplicitAny`**: un parámetro sin tipo no se convierte en `any` en silencio (el `TS7006` del
  capítulo 3).
- **`strictNullChecks`**: `undefined` y `null` no entran en cualquier tipo. Una búsqueda que puede
  no encontrar nada lo dice en su tipo (`Position | undefined`), y el compilador no te deja usar
  el resultado hasta que te ocupes de ese caso.

En TypeScript 5.9, la versión del libro, `strict` está apagado si nadie lo prende. Lo comprobamos
con un `tsconfig.json` que no la menciona: el compilador acepta `function f(x) { return x; }` sin ningún error. La referencia
actual de la opción ya la da prendida por defecto, para las versiones posteriores. Hasta que el
libro cambie de versión, la línea queda escrita: **una opción que importa no se deja librada al
valor por defecto.**

### Las dos opciones que no son de `strict`

`noFallthroughCasesInSwitch` y `noImplicitReturns` no están en la familia de `strict`; hay que
pedirlas aparte. Esto es lo que rechaza cada una.

```ts id=fallthrough
export function stepTowards(c: Cursor, d: Direction): void {
  switch (d) {
    case "east":
      c.move("east");
    case "north":
      c.move("north");
      break;
    case "south":
      c.move("south");
      break;
    case "west":
      c.move("west");
      break;
  }
}
```

```text
error TS7029: Fallthrough case in switch.
```
<!-- Verificado por ejemplos/apendice-c/rechazados/01-fallthrough.ts (check.sh). -->

El este también da un paso al norte, porque al `case "east"` le falta el `break`. Sin la opción,
el programa compila y hace eso.

```ts id=return-olvidado
export function warmest(colors: readonly Color[]): Color | undefined {
  for (const c of colors) {
    if (c === "red") {
      return c;
    }
  }
}
```

```text
error TS7030: Not all code paths return a value.
```
<!-- Verificado por ejemplos/apendice-c/rechazados/02-return-olvidado.ts (check.sh). -->

La función dice que puede no encontrar nada (`Color | undefined`), así que con `strict` solo
compila: llegar al final sin `return` es, técnicamente, devolver `undefined`. La opción pide que
se escriba: `return undefined;` al final. Es la diferencia entre olvidarse de un caso y decidirlo.

### `lib` y `types`: un lenguaje sin consola

```ts id=sin-consola
console.log(toText(emptyGrid(2, 2)));
```

```text
error TS2584: Cannot find name 'console'. Do you need to change your target library? Try changing the 'lib' compiler option to include 'dom'.
```
<!-- Verificado por ejemplos/apendice-c/rechazados/03-sin-consola.ts (check.sh). -->

El mensaje sugiere agregar `dom` a `lib`. En este libro, no: un programa del lector no imprime,
**describe** una grilla, y la grilla se muestra con `toText` o se compara con un juez. Las
herramientas que sí necesitan Node (los tests, los scripts de `check.sh`) lo piden explícitamente
en su primera línea, con `/// <reference types="node" />`, o usan su propia configuración
(`tsconfig.config.json`, para los archivos de configuración).

### Una puerta que queda abierta

Hay una opción que el libro **no** prende y que conviene conocer: `noUncheckedIndexedAccess`. Sin
ella, leer una lista con corchetes (`rain[4]`) tiene el tipo de los elementos aunque el índice esté
fuera de rango. El capítulo 15 la discute y explica la decisión: con esta configuración, la
precondición de un índice la cuidás vos, o usás `.at(i)`, cuyo tipo sí dice que puede no haber
nada.

## C.3. Las reglas del lint

`strict` no alcanza: el lenguaje deja escribir `any`, `as` y `!` aunque esté prendido, y el
compilador obedece. El segundo filtro es el lint, con esta configuración:

```js id=eslint
// The "locked" TypeScript: rules that forbid the ways around the compiler.
// It's the "locked" configuration of github.com/Ragnagrok/a-filter-you-cant-turn-off, with two
// more doors closed (section 20.7): no @ts- comment passes, with or without a reason, and no
// comment can switch a rule off.
import tseslint from "typescript-eslint";

// The rules live apart because eslint.rechazados.config.mjs uses the same ones.
export const rules = {
  "@typescript-eslint/no-explicit-any": "error",
  "@typescript-eslint/no-non-null-assertion": "error",
  "@typescript-eslint/consistent-type-assertions": ["error", { assertionStyle: "never" }],
  "@typescript-eslint/no-unsafe-assignment": "error",
  "@typescript-eslint/no-unsafe-return": "error",
  "@typescript-eslint/no-unsafe-member-access": "error",
  "@typescript-eslint/no-unsafe-call": "error",
  "@typescript-eslint/no-unsafe-argument": "error",
  "@typescript-eslint/switch-exhaustiveness-check": "error",
  "@typescript-eslint/ban-ts-comment": [
    "error",
    { "ts-check": true, "ts-expect-error": true, "ts-ignore": true, "ts-nocheck": true },
  ],
};

// The configuration is this file and nothing else: an `// eslint-disable…` comment in the code
// has no effect (ESLint only warns about it, and check.sh treats warnings as failures).
export const linterOptions = { noInlineConfig: true };

export default tseslint.config(
  // Code the book says gets rejected is checked separately, file by file (check.sh).
  { ignores: ["ejemplos/**/rechazados/**", "dist/**", "interactivo/generado/**"] },
  {
    files: ["rune/**/*.ts", "ejercicios/**/*.ts", "ejemplos/**/*.ts", "interactivo/**/*.ts"],
    extends: [tseslint.configs.base],
    languageOptions: { parserOptions: { projectService: true } },
    linterOptions,
    rules,
  },
);
```
<!-- ejemplos/apendice-c/configuracion.test.ts verifica que este bloque es eslint.config.mjs, letra por letra. -->

Las piezas de la configuración, primero:

- **`tseslint.configs.base`** sólo prepara el lint para leer TypeScript. No prende ninguna regla:
  las únicas que corren son las diez de `rules`. Es una lista corta a propósito, para que cada
  regla tenga una razón que se pueda explicar.
- **`projectService: true`** le da al lint los tipos que calcula el compilador. Sin eso, las reglas
  `no-unsafe-*` y `switch-exhaustiveness-check` no podrían saber qué es `any` ni qué casos tiene una
  variante.
- **`linterOptions: { noInlineConfig: true }`** hace que ningún comentario del código cambie la
  configuración: un `// eslint-disable-next-line` queda escrito, pero no apaga nada, y ESLint
  avisa que no tiene efecto. `check.sh` corre el lint con `--max-warnings 0`, así que ese aviso
  también frena. La razón está en la sección 20.7: una regla que se apaga con un comentario, desde
  el mismo archivo que escribe el agente, es un pedido con más pasos.
- **`ignores`** deja afuera el código que tiene que ser rechazado (se chequea aparte, con
  `eslint.rechazados.config.mjs`, que usa las mismas `rules`), lo que se genera (`dist/`,
  `interactivo/generado/`) y nada más.

Y las reglas:

| Regla | Qué rechaza | Dónde se ve |
|---|---|---|
| `no-explicit-any` | Escribir `any` | Cap. 3 |
| `no-non-null-assertion` | El `!` que dice “esto no es `undefined`, confiá” (`cards.find(…)!.balance`) | Caps. 16 y 20 |
| `consistent-type-assertions` con `assertionStyle: "never"` | Toda afirmación de tipo: `texto as Color` y la forma vieja `<Color>texto`. `as const` sigue permitido, porque no afirma nada que el compilador no sepa | Caps. 3, 19 y 20 |
| `no-unsafe-assignment`, `no-unsafe-return`, `no-unsafe-member-access`, `no-unsafe-call`, `no-unsafe-argument` | Usar un `any` que llegó de otro lado sin haberlo escrito: guardarlo, devolverlo, pedirle un campo, llamarlo o pasarlo como argumento | Cap. 20, y abajo |
| `switch-exhaustiveness-check` | Un `switch` sobre una variante que no cubre todos los casos, aunque tenga un `default` que los tape | Caps. 9, 14 y 18 |
| `ban-ts-comment`, con todos los comentarios prohibidos | Los comentarios que le dan órdenes al compilador en una línea o un archivo: `@ts-ignore`, `@ts-nocheck`, `@ts-check` y `@ts-expect-error`, **con explicación o sin ella**. Con las opciones de fábrica, `@ts-expect-error` pasa si trae una explicación de tres caracteres o más | Cap. 20 |

Las `no-unsafe-*` son las menos visibles, porque cierran una puerta que nadie abrió a mano.
`JSON.parse` devuelve `any`, y un `any` entra en cualquier lado:

```ts id=json-campo
export function nameOf(body: string): string {
  const data = JSON.parse(body);
  return String(data.name);
}
```

```text
5:9   error  Unsafe assignment of an `any` value           @typescript-eslint/no-unsafe-assignment
6:22  error  Unsafe member access .name on an `any` value  @typescript-eslint/no-unsafe-member-access
```
<!-- Verificado por ejemplos/apendice-c/rechazados/04-json-campo.ts (check.sh). -->

El compilador lo acepta: con `any`, deja de mirar. El lint ve que nadie comprobó que `name`
exista. La salida es la del capítulo 20: recibir `unknown` y parsear, preguntando antes de usar.

## C.4. Lo que el libro evita, y por qué

| Lo que se evita | En su lugar | Por qué |
|---|---|---|
| `enum` | Variantes: uniones de literales (`"red" \| "blue" \| …`) sin datos, y uniones discriminadas por `kind` con datos | Un solo concepto para todo el libro (capítulo 4 sin datos, capítulo 14 con datos). Una unión de literales es sintaxis que se borra al ejecutar: el valor es el texto `"red"`, y se lee igual en el código, en los mensajes del compilador y en la salida. Ver `DECISIONES.md` |
| Clases, hasta el capítulo 18 | Funciones, registros (`interface`) y variantes | Lo que se quiere enseñar primero es que la grilla es un valor que se pasa, se devuelve y se compara. Un objeto que cambia por dentro es la otra cara, y se presenta cuando ya hay con qué contrastarlo. El capítulo 18 termina preguntando cuándo conviene cada cosa |
| `any` | Un tipo dicho, o `unknown` y una función que lo revise | Con `any` el compilador deja de mirar ese valor y todo lo que se haga con él |
| `as` | Una función que demuestra lo que afirma: `parseColor`, un predicado de tipo como `isEmail` | `as` no convierte nada; le pide al compilador que crea. El agente que no logra compilar lo escribe, y el error queda donde estaba |
| `!` | Preguntar (`if (x === undefined) …`) o `??` con un valor por defecto | Es un `as` corto: “no es `undefined`, confiá” |
| `@ts-ignore` y sus parientes | Arreglar el error, o decir en el tipo lo que se sabe | Apagan el filtro en una línea, sin dejar rastro en el tipo |
| `default` que tapa casos de una variante | Un `case` por variante, y `never` si se quiere un error explícito | Cuando la variante crezca, un `default` silencioso absorbe el caso nuevo sin que nadie decida qué hacer con él |
| `console.log` en el código del lector | `toText` y los jueces | Un programa del libro describe una grilla o un valor; mirarlo y juzgarlo es otra cosa |

Ninguna de estas prohibiciones es una opinión sobre TypeScript en general. Son las puertas que un
agente usa cuando se traba (capítulo 20), cerradas en un repositorio donde el código lo escribe
otro. En un proyecto que migra JavaScript viejo, `any` puede ser la única forma de empezar.

## C.5. Glosario

| Concepto (en el libro) | En TypeScript | Cap. |
|---|---|---|
| Valor, expresión | `3`, `"red"`, `neighbor(p, "north")` | 4 |
| Tipo | `number`, `string`, `boolean`, `Color`; se anota con `:` | 4 |
| Nombre para un valor | `const` | 4 |
| Variante sin datos | Unión de literales: `type Color = "red" \| "blue" \| "green" \| "black"` | 4 |
| Registro, campo | Objeto literal `{ x: 1, y: 2 }`; su tipo, con `interface` o `type` | 4 y 13 |
| Comando | Llamada a un método del cursor: `c.move("north")` | 5 |
| Procedimiento | `function name(…): void` | 6 |
| Precondición, contrato | `requires(condition, reason)`; el comentario `/** … */` que la documenta | 5 y 6 |
| Parámetro, argumento | `function line(c: Cursor, length: number)`; `line(c, 3)` | 7 |
| Función | `function f(…): T { … return …; }` | 8 |
| Repetición simple | `for (let i = 0; i < n; i++)` | 8 |
| Alternativa | `if (…) { … } else { … }` | 9 |
| Alternativa indexada | `switch` con un `case` por variante | 9 |
| Caso imposible | `never` | 9 y 14 |
| Repetición condicional | `while (…)` | 10 |
| Variable | `let` | 11 |
| Inmutable | `readonly`; `readonly T[]` | 13 |
| Tipo genérico, parámetro de tipo | `Grid<T>`, `function at<T>(g: Grid<T>, …)` | 13 |
| Variante con datos | Unión discriminada: `{ kind: "ok"; … } \| { kind: "failure"; reason: string; … }` | 14 |
| Lista | Arreglo: `T[]`, `[1, 2, 3]` | 15 |
| Recorrido con nombre | `map`, `filter`, `reduce` | 15 |
| Nada | `undefined` | 15 |
| Diccionario, conjunto | `Map<K, V>`, `Set<T>` | 16 |
| Módulo, su interfaz | Un archivo; lo que exporta (`export`) | 17 |
| Clase, objeto, instancia | `class`, `new`, `this` | 18 |
| Privado | Campo `#name` | 18 |
| Tipo con marca | `string & { readonly __brand: "Email" }` | 19 |
| Predicado de tipo | `function isEmail(text: string): text is Email` | 19 |
| Cualquier cosa, sin revisar | `any` (prohibido por el lint) | 3 y 20 |
| Cualquier cosa, hay que mirar | `unknown` | 20 |
| Afirmación de tipo | `as` (prohibido por el lint) | 3 y 20 |
| Test por ejemplos | `it("…", () => { expect(…).toBe(…); })` de vitest | 21 |
| Propiedad, generador | `fc.property(…)`, `fc.Arbitrary<T>` de fast-check | 22 |
| Juez | `Judge<Implementation>` de Rune (apéndice B) | 5 y 21 |

## Referencias

- **Microsoft.** TSConfig Reference: `strict`, `noFallthroughCasesInSwitch`, `noImplicitReturns`,
  `types`, `allowImportingTsExtensions`, `moduleResolution`. <https://www.typescriptlang.org/tsconfig/>.
  Consultada el 16 de noviembre de 2026.
- **typescript-eslint.** Documentación de las reglas citadas, en
  <https://typescript-eslint.io/rules/> (por ejemplo,
  <https://typescript-eslint.io/rules/switch-exhaustiveness-check/>).
- **Sawady O'Connor, F. (2026).** “Un filtro que no se puede apagar”. blog.ragnagrok.com.
  <https://blog.ragnagrok.com/es/2026-10-26-un-filtro-que-no-se-puede-apagar>. Su repositorio, del
  que sale la configuración “bloqueada”: <https://github.com/Ragnagrok/a-filter-you-cant-turn-off>
- `tsconfig.json`, `eslint.config.mjs`, `eslint.rechazados.config.mjs` y `check.sh`, en el
  repositorio del libro: la fuente de verdad de este apéndice.
