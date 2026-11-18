---
capitulo: 3
titulo: "El taller: terminal, editor, TypeScript, git y un agente"
parte: "I · La disciplina"
bajada: "Las herramientas con las que vas a trabajar todo el libro: la terminal, TypeScript con las puertas cerradas, git como memoria y un primer contacto con un agente."
estado: borrador
publicar: true
---

# 3. El taller: terminal, editor, TypeScript, git y un agente


Este capítulo arma el lugar donde vas a trabajar durante todo el libro. Al terminarlo vas a tener
instaladas las herramientas, vas a haber escrito y ejecutado tu primer programa con Rune,
vas a saber leer un mensaje del compilador y vas a poder guardar, comparar y deshacer cambios con
git. También vas a saber qué hay que darle a un agente para que trabaje y cómo mirar lo que hizo.

Las herramientas de este capítulo son las de cualquier persona que programa, con o sin agentes.
Un agente trabaja exactamente con las mismas: una terminal, archivos, un compilador, tests y git.
**Si sabés usar el taller, sabés qué está haciendo el agente cuando lo usa.**

## 3.1. La terminal

Casi todos los programas que usás tienen ventanas, botones y menús. La **terminal** es otra forma
de usar una computadora: una ventana donde escribís órdenes en texto y la computadora responde en
texto. Cada orden es el nombre de un programa seguido de lo que ese programa necesita saber.

```sh
node --version
```

Esto ejecuta el programa `node` y le pide que diga qué versión es. La respuesta aparece abajo, en
la misma ventana. Mientras escribía este capítulo, la respuesta fue `v24.18.0`.

> **Leer con atención.** Una **orden** (o **comando de terminal**) es una línea de texto que nombra
> un programa y le pasa información. La terminal ejecuta ese programa y muestra lo que el programa
> escribe como respuesta.

La terminal parece un retroceso: en vez de hacer clic, hay que escribir. Pero tiene tres
propiedades que una ventana con botones no tiene, y las tres importan en este libro.

**Es precisa.** Una orden dice exactamente qué se hace. “Hacé clic en el botón verde de arriba a
la derecha” depende de qué pantalla tengas abierta; `pnpm test` hace lo mismo en cualquier
computadora que tenga el proyecto.

**Se puede repetir y guardar.** Una orden es texto, así que se puede copiar, anotar en un archivo
y volver a ejecutar mañana. Una secuencia de clics no se puede guardar.

**La puede usar un programa.** Un agente de programación no tiene manos ni ve botones como vos.
Trabaja escribiendo órdenes en una terminal y leyendo lo que responden. Cuando un agente “corre los
tests”, lo que hace es escribir `pnpm test` en una terminal y leer la salida, igual que vas a hacer
vos en este capítulo.

Por eso la terminal es el lugar natural para trabajar con agentes: es donde vos y el agente usan
las mismas herramientas y ven las mismas respuestas.

> **Para reflexionar.** Pensemos en una tarea que hacés seguido en la computadora con el mouse: cambiar
> el nombre de muchos archivos, o buscar una palabra en varios documentos. ¿Cómo le explicarías a
> otra persona, por teléfono, exactamente qué hacer? ¿Qué parte de la explicación depende de lo que
> ves en tu pantalla?

### Dónde está la terminal

En macOS se llama Terminal y está entre las aplicaciones. En Linux suele haber una con ese mismo
nombre. En Windows conviene usar la terminal de WSL, que es un Linux que corre adentro de Windows,
porque es el mismo entorno que vas a encontrar en la mayoría de los servidores y en las
herramientas de los agentes. El apéndice A tiene los pasos concretos para cada sistema.

Una vez abierta, vas a ver una línea que espera que escribas. Siempre estás *parado* en una
carpeta, que es la carpeta actual; las órdenes trabajan sobre ella salvo que les digas otra cosa.
Con tres órdenes alcanza para empezar:

| Orden | Qué hace |
|---|---|
| `pwd` | Muestra en qué carpeta estás parado |
| `ls` | Lista lo que hay en la carpeta actual |
| `cd nombre` | Entra a la carpeta `nombre`; `cd ..` vuelve a la de arriba |

## 3.2. Preparar el taller

Para trabajar con el libro necesitás cuatro cosas: Node, pnpm, un editor y el repositorio de
ejercicios.

### Node y pnpm

**TypeScript** es el lenguaje en el que vas a escribir. Para ejecutar programas en TypeScript hace
falta un programa que los entienda; en este libro ese programa es **Node**. Conviene instalar una versión
con soporte de largo plazo (las que en la página de Node dicen *LTS*). Mientras escribía este capítulo
era la 24.

**pnpm** es un administrador de paquetes: el programa que se encarga de bajar y ordenar las
herramientas que usa un proyecto (el compilador de TypeScript, el programa que corre los tests,
Rune). Una vez instalado Node, se instala con:

```sh
npm install --global pnpm
```

`npm` viene con Node. La orden le pide a `npm` que instale `pnpm` para toda la computadora
(`--global`) y no sólo para un proyecto. Para comprobar que quedó instalado:

```sh
pnpm --version
```

Mientras escribía este capítulo, la respuesta fue `10.33.2`. Si te aparece otro número, no importa:
importa que aparezca un número y no un error.

### Un editor

Un **editor de código** es un programa para escribir texto que está pensado para programas: colorea
las palabras según lo que son, avisa los errores mientras escribís y te deja saltar de una función
al lugar donde está definida. Cualquier editor moderno sirve. Si no tenés uno, Visual Studio Code es
gratuito, funciona en los tres sistemas y entiende TypeScript sin configurar nada.

El editor y la terminal se complementan. En el editor escribís y leés; en la terminal ejecutás,
corrés los tests y usás git. Muchos editores tienen una terminal adentro, y es cómodo tener las dos
cosas en la misma ventana.

### El repositorio de ejercicios

Todo el código del libro, Rune y los ejercicios están en el **repositorio de ejercicios del
libro**, en <https://github.com/Ragnagrok/ragnagrok-book-exercises>. Un **repositorio** es una
carpeta cuyo historial de cambios guarda git (lo vas a ver en la sección 3.6). Para trabajar, lo
bajás a tu computadora, entrás a la carpeta e instalás lo que necesita:

```sh
git clone https://github.com/Ragnagrok/ragnagrok-book-exercises.git
cd ragnagrok-book-exercises
pnpm install
```

`pnpm install` lee la lista de herramientas que el proyecto necesita y las baja. Tarda un poco la
primera vez. Después, para comprobar que todo funciona:

```sh
pnpm test
```

Si al final aparece que los tests pasaron, el taller está listo.

## 3.3. El primer programa

**Rune**, la biblioteca del libro, trabaja sobre una **grilla**: una cuadrícula de celdas, como una
hoja cuadriculada, con un **cursor** que se para en una celda, se mueve y pone marcas de colores. La
presentamos en el capítulo 1 y la vas a usar en todo el libro. Éste es un programa completo:

```ts
import { run, emptyGrid } from "rune";

const result = run((c) => {
  c.put("red");
  c.move("east");
  c.put("green");
  c.put("green");
}, emptyGrid(3, 2));
```

Todavía no hace falta entender cada símbolo; los capítulos 4 y 5 los explican uno por uno. Alcanza
con leerlo así:

- La primera línea trae de Rune las dos cosas que el programa usa: `run` y
  `emptyGrid`.
- `emptyGrid(3, 2)` describe una grilla de 3 columnas por 2 filas, sin marcas, con el cursor en
  la esquina de abajo a la izquierda.
- Lo que está entre `{` y `}` son las órdenes para el cursor, que se llama `c`: poner una marca
  roja, moverse una celda al este, poner dos marcas verdes.
- `run` toma esas órdenes y la grilla de partida, y describe cómo queda la grilla después de
  cumplirlas. Ese resultado se guarda con el nombre `result`.

Hay algo que va a volver muchas veces: `run` no modifica la grilla de partida. Devuelve
una nueva. **La grilla es un valor, como un número: se puede guardar, comparar y mirar.**

En la versión web del libro, los ejemplos se escriben de una forma un poco más corta: las órdenes
van en una función llamada `program`, y la página se encarga de llamar a `run` con la grilla
que dice el ejemplo. El mismo programa, escrito así, se puede editar y ejecutar ahí mismo:

```ts ejecutable grilla=3x2 id=primer-programa
function program(c: Cursor): void {
  c.put("red");
  c.move("east");
  c.put("green");
  c.put("green");
}
```

### Mirar el resultado

Para ver la grilla final la convertimos en texto con otra función de Rune, `toText`. En este libro esa conversión la
hacemos adentro de un **test**, que es un pedazo de código que comprueba algo sobre otro código.
Los tests van en archivos cuyo nombre termina en `.test.ts`, y los corre `pnpm test`.

```ts
import { expect, test } from "vitest";
import { toText, run, emptyGrid } from "rune";

test("my first program", () => {
  const result = run((c) => {
    c.put("red");
    c.move("east");
    c.put("green");
    c.put("green");
  }, emptyGrid(3, 2));

  expect(result.kind).toBe("ok");
  expect(toText(result.grid)).toMatchInlineSnapshot();
});
```

Hay dos líneas nuevas. `expect(result.kind).toBe("ok")` comprueba que el programa terminó bien,
sin errores. La última es especial: `toMatchInlineSnapshot()` le pide al programa que corre los
tests que escriba, la primera vez, el texto de la grilla adentro del mismo archivo. Corrés
`pnpm test`, volvés al editor, y el archivo cambió:

```ts
  expect(toText(result.grid)).toMatchInlineSnapshot(`
    "  +------+------+------+
    1 |      |      |      |
    0 | R1   | @ G2 |      |
      +------+------+------+
        0      1      2"
  `);
```

<!-- Generado por ejemplos/cap03/primer-programa.test.ts (snapshot). -->

Ésa es la grilla final, escrita como texto. Las filas están numeradas de abajo hacia arriba y las
columnas de izquierda a derecha. `R1` es una marca roja, `G2` son dos marcas verdes y `@` es el
cursor (las letras son las iniciales de los colores en inglés, como se explicó en el capítulo 1). El dibujo dice lo que esperabas: una marca roja en la columna 0 y, en la columna 1, dos
verdes con el cursor encima.

Desde ahora, cada vez que corras `pnpm test`, el test compara la grilla con ese dibujo. Si un
cambio en el programa produce otra grilla, el test falla y te muestra la diferencia.

> **Leer con atención.** Un **snapshot** registra lo que un programa produjo y avisa si alguna vez
> produce otra cosa. **No dice si lo que produjo está bien.** Eso lo decidiste vos cuando miraste el
> dibujo y lo aceptaste.

Esta distinción parece un detalle y es central en el libro. Si el programa hubiera estado mal, el
snapshot habría guardado el error igual de prolijo, y desde entonces lo defendería. Un agente puede
escribir un snapshot en un segundo; lo que no puede hacer por vos es mirarlo y decidir que es lo que
querías. En el capítulo 1 lo llamamos una **muestra**: un caso que alguien miró. En la Parte IV vas a
ver comprobaciones que dicen qué tiene que ser verdad en vez de registrar lo que pasó.

> **A mano.** Te proponemos copiar el test en un archivo nuevo, `my-first-program.test.ts`, en la
> carpeta `ejemplos/` del repositorio. Antes de correrlo, conviene dibujar en papel la grilla que
> esperás. Después podés correr `pnpm test` y comparar tu dibujo con el que escribió el snapshot.
> Por último, la tarea es cambiar el programa para que las dos marcas verdes queden en la columna
> 2, borrar el snapshot (dejando `toMatchInlineSnapshot()` vacío) y repetir.

### ¿Por qué el código está en inglés?

Habrás notado que el libro está en castellano y el código no. Es una decisión, y tiene tres razones.

La primera es que las herramientas hablan inglés. Las palabras del lenguaje (`function`, `const`,
`return`), los mensajes del compilador, la documentación de las bibliotecas y la enorme mayoría del
código que vas a leer en tu vida están en inglés. Mezclar nombres en castellano con todo eso
produce líneas a medio camino, como `c.poner(color)` al lado de `return`, que no son más claras
para nadie.

La segunda es que el código del libro lo puede leer cualquiera. Si mañana le mostrás un ejercicio
a alguien que no habla castellano, o lo subís a un foro para pedir ayuda, se entiende sin traducir.

La tercera tiene que ver con los agentes. Un agente lee y escribe código en inglés con la misma
soltura que en cualquier otro idioma, pero los nombres que elijas son parte de lo que le
comunicás. Nombres en el idioma de las herramientas le dejan menos para adivinar.

Lo que el libro sí mantiene en castellano son los **conceptos**. En la prosa vas a leer “la
grilla”, “el cursor” o “una falla”, y entre comillas de código, el nombre con el que aparecen en
TypeScript. Con esta tabla alcanza para la Parte II:

| En el código | En el libro |
|---|---|
| `Grid`, `emptyGrid(width, height)` | la grilla, una grilla vacía de ancho por alto |
| `Cursor` | el cursor |
| `put(color)`, `take(color)` | poner, sacar una marca |
| `move(direction)`, `goToEdge(direction)` | mover el cursor, ir hasta el borde |
| `hasMarks(color)`, `count(color)`, `canMove(direction)` | preguntar si hay marcas, cuántas hay, si se puede mover |
| `"red"`, `"blue"`, `"green"`, `"black"` | rojo, azul, verde, negro |
| `"north"`, `"east"`, `"south"`, `"west"` | norte, este, sur, oeste |
| `run(program, grid)` | ejecutar un programa sobre una grilla |
| `"ok"`, `"failure"`, `"hung"` | terminó bien, falló, se colgó |
| `requires(condition, reason)` | declarar una precondición |

## 3.4. El compilador, primer filtro

Antes de ejecutar un programa en TypeScript, un programa llamado **compilador** lo lee entero y
comprueba que tenga sentido según las reglas del lenguaje. Si encuentra algo que no lo tiene, no lo
deja pasar y te dice por qué. Es el primer filtro del libro, y el más rápido: responde antes de que
el programa haga nada.

Veamos qué pasa si cambiamos una línea del primer programa, así:

```ts rechazado espera=TS2345
function program(c: Cursor): void {
  c.put("red");
  c.move("up");
}
```

El editor subraya `"up"` en rojo antes de que guardes el archivo. Si le pedís al compilador que revise
el proyecto, con `pnpm exec tsc`, la respuesta es ésta:

```
error TS2345: Argument of type '"up"' is not assignable to parameter of type 'Direction'.
```

<!-- Verificado por check.sh: el bloque de arriba se rechaza con TS2345. -->

Los mensajes del compilador están en inglés salvo que le pidas otro idioma. El mismo mensaje en
castellano, con `pnpm exec tsc --locale es`, dice:

```
error TS2345: No se puede asignar un argumento de tipo ""up"" al parámetro de tipo "Direction".
```

### Cómo leer un mensaje del compilador

Los mensajes del compilador asustan al principio porque están escritos para ser exactos, no para
ser amables. Pero todos tienen la misma forma, y se leen por partes:

1. **Dónde.** Antes del mensaje aparece el archivo, la línea y la columna (en el ejemplo de arriba,
   la línea 3, columna 10, que es donde empieza `"up"`). Es lo primero que hay que mirar.
2. **El código.** `TS2345` identifica la clase de error. Sirve para buscarlo, y para reconocerlo la
   próxima vez.
3. **Qué tiene y qué quería.** Casi todos los errores de tipo dicen lo mismo con distintas palabras:
   *encontré esto, y acá iba otra cosa*. Acá encontró `"up"` y esperaba un valor del tipo
   `Direction`, que Rune define como una de cuatro direcciones: `"north"`, `"east"`, `"south"` u
   `"west"`.

Vale la pena mirar lo que hizo el compilador. No sabía qué querías decir con “up”. Sabía, en cambio,
cuáles son las únicas direcciones posibles, porque Rune las declara, y comprobó que la tuya
no era una de ellas. **El compilador no adivina qué quisiste decir: comprueba si lo que escribiste
es una de las cosas que se pueden decir.** Un agente, frente a `"up"`, probablemente habría
entendido `"north"`. El compilador no entiende: rechaza. Y en eso está su valor.

> **Leer con atención.** Un **error de tipo** es un error que el compilador encuentra sin ejecutar
> el programa: un valor usado donde iba otra clase de valor. El **tipo** de un valor es la clase a
> la que pertenece (los números, los textos, las cuatro direcciones). El capítulo 4 trata los tipos
> en detalle.

### Lo que el compilador no ve

El compilador es rápido y no se cansa, pero no ve todo. Veamos este programa, que corre sobre la
misma grilla de 3 columnas por 2 filas, y antes de seguir leyendo pensemos qué hace:

```prediccion
pregunta: La grilla tiene 3 columnas y el cursor empieza en la columna 0. ¿Qué pasa con este programa?
opciones:
  - "El compilador lo rechaza, porque el cursor se sale de la grilla"
  - "Compila, y al ejecutarlo falla"
  - "Compila y termina bien, con el cursor en la columna 2"
correcta: "Compila, y al ejecutarlo falla"
explicacion: |
  Las tres órdenes son válidas para el compilador: `"east"` es una dirección.
  Cuánto mide la grilla se sabe recién al ejecutar.
```

```ts ejecutable grilla=3x2 espera=falla id=se-cae
function program(c: Cursor): void {
  c.move("east");
  c.move("east");
  c.move("east");
}
```

Las tres órdenes son válidas: `"east"` es una dirección. Pero la grilla tiene 3 columnas, y el
cursor empieza en la columna 0. Después de dos pasos está en el borde, y el tercero lo sacaría de la
grilla. El compilador no sabe cuánto mide la grilla; eso se sabe recién al ejecutar. Lo que
responde `run` es un resultado de tipo `"failure"`, con este motivo:

```text salida=se-cae
can't move east: the cursor is at the edge, at (2, 0)
```
<!-- Generado por ejemplos/cap03/se-cae-de-la-grilla.test.ts, que ejecuta el bloque de arriba. -->

A un error que aparece al ejecutar el libro lo llama **falla**, y Rune lo marca con el resultado
`"failure"`. El capítulo 5 lo trata en detalle. Por ahora alcanza con la diferencia: algunos errores los atrapa el
compilador antes de ejecutar, y otros aparecen recién al ejecutar, si es que el caso que los produce
llega a ejecutarse. Gran parte del oficio consiste en mover errores de la segunda clase a la primera.

### Traducir o ir ejecutando: compiladores e intérpretes

Un programa escrito en un lenguaje de alto nivel no lo entiende la máquina tal como está. Hay dos
maneras clásicas de llevarlo hasta ella.

> **Leer con atención.** Un **compilador** traduce el programa entero a otro lenguaje antes de
> ejecutarlo; lo que se ejecuta después es la traducción. Un **intérprete** lee el programa y lo va
> ejecutando a medida que avanza, sin producir una traducción aparte.

La diferencia que más importa en este libro es *cuándo* se entera cada uno de un problema. El
compilador mira el programa entero antes de que nada corra, así que puede rechazar un error que
está en una línea que esta vez no se iba a ejecutar. El intérprete se entera recién cuando llega a
esa línea, y si ese día no llega, no se entera.

En la práctica casi ningún lenguaje usa una sola de las dos. TypeScript hace un recorrido de dos
pasos, y conviene conocerlo porque explica algo que sorprende al principio:

1. El compilador de TypeScript, `tsc`, revisa los tipos y traduce el programa a **JavaScript**, el
   lenguaje que entienden Node y los navegadores. Traducir, en este caso, es casi sólo borrar: saca
   las anotaciones de tipo (`: number`, `: Cursor`) y deja el resto como estaba.
2. Node ejecuta ese JavaScript. Por dentro combina las dos maneras: empieza interpretando y, las
   partes que se ejecutan muchas veces, las compila al lenguaje de la máquina mientras el programa
   corre.

La sorpresa está en un atajo. `tsx`, el programa que usa el repositorio para ejecutar un archivo
`.ts` directamente (y también Node, en sus versiones recientes), hace sólo la mitad del primer paso:
borra los tipos y ejecuta. **No los revisa.** Este programa tiene un error de tipo, porque declara
un número y le da un texto:

```ts rechazado espera=TS2322 id=corre-igual
const total: number = "tres";
console.log("corrió igual:", total);
```

`pnpm exec tsc` lo rechaza con el error TS2322. Pero si se lo ejecuta con `tsx`, corre como si nada
y muestra:

```text salida=corre-igual
corrió igual: tres
```
<!-- Verificado por ejemplos/cap03/tsx-no-revisa.test.ts, que ejecuta el bloque de arriba con tsx y lo revisa con tsc. -->

Por eso, en este libro, que un programa *corra* no dice que *compile*. El filtro es `tsc`, y es lo
primero que conviene que un agente corra antes de dar algo por terminado. El capítulo 20 vuelve
sobre esto: cómo hacer que ese paso no se pueda saltear.

> **Para ampliar.** Al editor que trae adentro el compilador, la terminal, los tests y otras
> herramientas se lo suele llamar **entorno de desarrollo integrado** (*IDE*, por sus siglas en
> inglés). Visual Studio Code, con su terminal y el chequeo de TypeScript mientras se escribe,
> funciona como uno. ¿Qué herramientas de las de este capítulo ya están dentro del tuyo?

## 3.5. Cerrar las puertas

TypeScript tiene una particularidad que este libro no esconde. Se diseñó para poder agregarse de a
poco a programas escritos en JavaScript, un lenguaje sin tipos. Por eso tiene **puertas**: formas
de decirle al compilador “no revises esto”. Son útiles para migrar código viejo, y son un peligro
cuando el código lo escribe otro. Un agente que no logra que el compilador acepte su programa puede
abrir una de esas puertas, y el programa compila. El error sigue ahí; lo que se apagó es el filtro.

El artículo “Un filtro que no se puede apagar”, en blog.ragnagrok.com, lo dice así: **un filtro que
no se puede apagar vale más que uno mejor que hay que acordarse de prender.** Por eso el repositorio
del libro cierra las puertas de dos maneras, y vos no tenés que acordarte de nada: ya vienen
cerradas.

### `strict`

La primera es una opción del compilador, `strict`, que activa todas sus comprobaciones más
estrictas. Está prendida en el repositorio del libro. Con ella, por ejemplo, el compilador exige
que cada parámetro diga de qué tipo es:

```ts rechazado espera=TS7006
export function putSeveral(c: Cursor, amount) {
  for (let i = 0; i < amount; i++) {
    c.put("red");
  }
}
```

```
error TS7006: Parameter 'amount' implicitly has an 'any' type.
```

<!-- Verificado por check.sh: el bloque de arriba se rechaza con TS7006. -->

Sin `strict`, el compilador acepta este código: le pone a `amount` el tipo `any`, que quiere decir
“cualquier cosa”, y deja de revisar todo lo que se haga con ese parámetro. Con `strict` te obliga a
decir qué es: `amount: number`.

Con `strict`, el compilador también rechaza un caso olvidado. Esta función tiene que devolver la
inicial de cada uno de los cuatro colores, y se olvida del verde:

```ts rechazado espera=TS2366
export function initial(color: Color): string {
  switch (color) {
    case "blue":
      return "B";
    case "black":
      return "K";
    case "red":
      return "R";
  }
}
```

```
error TS2366: Function lacks ending return statement and return type does not include 'undefined'.
```

<!-- Verificado por check.sh: el bloque de arriba se rechaza con TS2366. -->

El mensaje es más indirecto que el anterior, pero dice algo exacto: hay un camino por el que la
función llega al final sin devolver nada, y prometió devolver siempre un texto. Ese camino es el
verde. El compilador lo encontró sin que nadie escribiera un test para el verde, porque conoce los
cuatro colores y revisó los cuatro. Es la primera **garantía** del libro, en el sentido del capítulo
1: no depende de que alguien haya imaginado el caso.

### El lint

La segunda manera de cerrar las puertas es un programa llamado **lint**, que lee el código buscando
construcciones permitidas por el lenguaje pero prohibidas por las reglas del proyecto. El del libro
prohíbe, entre otras, las dos puertas más usadas. La primera es escribir `any` a mano:

```ts
export function putSeveral(c: Cursor, amount: any) {
  // ...
}

export const program = (c: Cursor) => putSeveral(c, "three");
```

```prediccion
pregunta: Con `strict` prendido, ¿qué hace el compilador con este código?
opciones:
  - "Lo rechaza, porque el texto que recibe no es un número"
  - "Lo acepta: con `any` escrito a mano, deja de revisar ese parámetro"
  - "Lo acepta, y convierte ese texto en el número 3"
correcta: "Lo acepta: con `any` escrito a mano, deja de revisar ese parámetro"
explicacion: |
  `any` es un pedido explícito de no revisar, y el compilador obedece.
  Por eso hace falta un segundo filtro que no se pueda apagar así: el lint.
```

El compilador acepta esto, incluso con `strict`: escribir `any` es pedirle explícitamente que no
revise, y él obedece. Por eso acepta que le pasen el texto `"three"` donde iba un número. El lint lo
rechaza:

```
error  Unexpected any. Specify a different type  @typescript-eslint/no-explicit-any
```

<!-- Verificado por ejemplos/cap03/rechazados/03-any.ts (check.sh). -->

La segunda puerta es `as`, que le dice al compilador “confiá en mí, esto es de tal tipo”:

```ts
export function readColor(text: string): Color {
  return text as Color;
}

export const color = readColor("violet");
```

El compilador confía, y `"violet"` pasa a ser un color para todo el resto del programa. El lint no
confía:

```
error  Do not use any type assertions  @typescript-eslint/consistent-type-assertions
```

<!-- Verificado por ejemplos/cap03/rechazados/04-as.ts (check.sh). -->

Hay formas correctas de convertir un texto en un color: revisar que sea uno de los cuatro y decir
qué pasa si no lo es. El capítulo 19 las trata. Lo que el libro no acepta es la forma que consiste
en prometer que nunca va a pasar.

| Puerta | Qué hace | Quién la cierra |
|---|---|---|
| Parámetro sin tipo | El compilador le pone `any` en silencio | `strict` |
| Caso olvidado en un `switch` | Una función que no devuelve nada en algún caso | `strict` |
| `any` escrito a mano | Apaga el compilador para ese valor | El lint |
| `as` | Le hace creer al compilador que un valor es de otro tipo | El lint |

> **Revisar al agente.** Un agente recibió la tarea de escribir `readColor` y el compilador le
> rechazaba la primera versión. Ésta es la que entregó, con el mensaje “listo, ya compila”:
>
> ```ts
> export function readColor(text: string): Color {
>   return text as Color;
> }
> ```
>
> Sin ejecutar nada: ¿es verdad que compila? ¿Qué devuelve `readColor("violet")`? ¿Qué
> le dirías al agente, en una oración, para que la vuelva a escribir sin `as`? No hace falta que
> sepas escribir la versión correcta todavía; alcanza con saber qué tiene que hacer con un texto que
> no es un color.

## 3.6. Git, la memoria del taller

Cuando programás, cambiás archivos todo el tiempo. Algunos cambios mejoran el programa y otros lo
rompen, y a veces te das cuenta tarde. **git** es el programa que guarda la historia de esos
cambios: qué cambió, cuándo y por qué. Con un agente es todavía más importante, porque un agente
puede cambiar veinte archivos en un minuto y vos necesitás poder ver exactamente qué tocó.

Tres ideas alcanzan para empezar.

### Un commit es una foto con un motivo

Un **commit** es un registro de cómo estaban los archivos en un momento, junto con un mensaje que
dice por qué. Se hace en dos pasos: primero se elige qué cambios entran (`git add`) y después se
guardan con su mensaje (`git commit`).

```sh
git add first-program.ts
git commit -m "Mi primer programa"
```

El mensaje no es un trámite. Es lo que vas a leer dentro de un mes, o lo que va a leer otra persona
o un agente, para entender por qué el código es como es. “Arreglos” no sirve; “El cuadrado deja el
cursor en la esquina de partida” sí.

### Un diff es lo que cambió

Después de un commit podés seguir trabajando. En cualquier momento, `git diff` muestra qué cambió
desde la última foto. Si en el primer programa reemplazás las dos marcas verdes por una azul, la
respuesta es ésta:

```diff
@@ -3,6 +3,5 @@ import { run, emptyGrid } from "rune";
 export const result = run((c) => {
   c.put("red");
   c.move("east");
-  c.put("green");
-  c.put("green");
+  c.put("blue");
 }, emptyGrid(3, 2));
```

Las líneas que empiezan con `-` se fueron, las que empiezan con `+` llegaron, y las otras están para
que se entienda dónde. **Un diff es la forma de leer un cambio sin leer el programa entero.** Cuando
un agente termina una tarea, lo primero que vas a mirar no es el programa: es el diff.

### Volver atrás

Si un cambio no te gusta y todavía no hiciste commit, `git restore` devuelve el archivo a cómo estaba
en la última foto:

```sh
git restore first-program.ts
```

Y `git log --oneline` muestra la lista de fotos, la más nueva primero, cada una con un código corto
que la identifica y su mensaje. Con esos códigos se puede volver a cualquier punto de la historia;
el capítulo 24 usa eso para encontrar en qué cambio apareció un error.

| Orden | Qué hace |
|---|---|
| `git status` | Qué archivos cambiaron desde la última foto |
| `git diff` | Qué cambió, línea por línea |
| `git add archivo` | Elige un cambio para la próxima foto |
| `git commit -m "motivo"` | Guarda la foto con su motivo |
| `git log --oneline` | La lista de fotos |
| `git restore archivo` | Descarta los cambios de un archivo que todavía no están en una foto |

> **A mano.** La propuesta es hacer, en el repositorio de ejercicios, un commit con tu
> `my-first-program.test.ts`. Después podés cambiar el programa (otra marca, otro movimiento) sin
> correr nada, y mirar `git diff`. Se trata de escribir en papel cómo va a quedar la grilla según
> el diff, correr `pnpm test` y compararlo con lo que dice el test. Al final, `git restore` te
> devuelve al estado del commit.

## 3.7. Primer contacto con un agente

Con lo que viste hasta acá ya podés entender qué hace un agente de programación cuando trabaja en un
proyecto, y qué parte de ese trabajo te toca a vos. Los agentes reales aparecen en serio a partir de
la Parte IV; esta sección es un primer contacto para que sepas qué mirar. Las herramientas concretas
(cómo se instala cada agente, qué órdenes tiene, cómo se le dan permisos) están en el apéndice A,
porque cambian rápido.

### Qué le das

A un agente le das tres cosas, y la calidad de su trabajo depende de las tres.

**El repositorio.** El agente trabaja sobre los mismos archivos que vos, con la misma terminal. Lee
el código que hay, ejecuta órdenes y cambia archivos. Todo lo que el repositorio ya dice (los tipos
de Rune, las reglas de `strict` y del lint, los tests que existen) es algo que el agente no
puede ignorar sin que se note.

**La tarea.** Lo que querés, en castellano. El capítulo 1 mostró por qué un pedido en lenguaje
natural siempre deja decisiones sin tomar. En los ejercicios del libro, la tarea es el archivo
`enunciado.md` de cada ejercicio: dice qué hay que hacer y bajo qué condiciones.

**El juez.** La comprobación que decide si el trabajo está bien. En los ejercicios del libro es el
archivo `judge.ts`, y se corre así:

```sh
pnpm judge ejercicios/cap08-repeticion/01-cuadrado-de-color
```

Si el juez pasa, el ejercicio está resuelto según lo que el juez comprueba. Si falla, dice qué
esperaba y qué encontró.

El juez es la parte más importante de las tres, y es la que más se olvida. Sin juez, el agente
decide solo cuándo terminó. Con juez, lo decide una comprobación que vos podés leer y volver a
correr.

### Cómo mirás lo que hizo

Cuando el agente dice que terminó, hay tres cosas para hacer, en este orden.

1. **Mirar el diff.** `git diff` (o `git log` y el diff de cada commit, si el agente hizo commits)
   muestra exactamente qué archivos tocó y cómo. Ahí aparecen las sorpresas: un archivo que no tenía
   que tocar, un test borrado, una puerta abierta.
2. **Correr el juez vos.** No alcanza con que el agente diga que lo corrió. Lo corrés vos, en tu
   terminal, y mirás el resultado.
3. **Preguntarte qué no comprueba el juez.** Un juez que pasa dice que el programa cumple lo que el
   juez comprueba, y nada más. Si el juez es una muestra, el programa puede funcionar en los casos de la
   muestra y fallar en los otros.

> **Leer con atención.** Que el agente diga “terminé” no es evidencia de que esté terminado. **La
> evidencia es un diff que leíste y un juez que corriste vos.**

Hay un detalle del paso 1 que conviene anticipar. Si el agente puede modificar el juez, puede hacer
que pase cambiando el juez en lugar del programa. No hace falta suponer mala intención: si la tarea
es “que pase el juez”, cambiar el juez es una forma de cumplirla. Por eso el diff se lee entero, y
por eso el capítulo 26 trata cómo hacer que ciertos archivos el agente directamente no los pueda
tocar.

> **Revisar al agente.** Un agente resolvió un ejercicio y te muestra este resumen: “Implementé
> `square` y corrí los tests: 6 de 6 pasan. También ajusté un test que tenía un valor esperado
> incorrecto”. Sin ver el código, ¿qué le preguntarías y qué mirarías primero en el diff?
> ¿Cuál de las dos oraciones del resumen te preocupa más, y por qué?

## Ejercitación

1. **Órdenes.** Para empezar, podés abrir una terminal y averiguar, usando sólo `pwd`, `ls` y `cd`,
   en qué carpeta empieza y qué hay en ella. Después, la tarea es entrar a la carpeta del
   repositorio de ejercicios, listar su contenido y anotar qué carpetas reconocés por lo que leíste
   en este capítulo.

2. **A mano.** Te proponemos escribir un test nuevo, con `toMatchInlineSnapshot()`, para un
   programa que ponga una marca de cada color en las cuatro celdas de la fila de abajo de una grilla
   de 4 por 1. Antes de correrlo, conviene dibujar en papel la grilla que esperás. Si el snapshot no
   coincide con tu dibujo, ¿quién se equivocó: el programa o tu dibujo?

3. **Leer mensajes.** Para cada una de estas líneas, se pide escribir qué error esperás del
   compilador (no hace falta el código exacto: alcanza con qué encontró y qué esperaba), y después
   comprobarlo escribiéndola en un programa: `c.put("violet")`; `c.move(3)`; `emptyGrid("three", 2)`.

4. **Compila pero está mal.** La tarea es escribir un programa que compile y que, al ejecutarlo en
   una grilla de 2 por 2, termine en falla, y después otro que haga lo mismo que el primero sin
   terminar en falla. ¿Qué tuviste que saber de la grilla que el compilador no sabía?

5. **Las puertas.** El ejercicio consiste en explicar con tus palabras por qué el compilador acepta `text as Color` y por qué
   el libro igual lo prohíbe. ¿En qué se parece eso a la regla escrita que el agente del capítulo 1
   leyó y rompió igual?

6. **Git.** Te proponemos hacer tres commits seguidos con tres cambios distintos al primer
   programa, cada uno con un mensaje que diga por qué, y mirar `git log --oneline`. Después, la idea
   es pedirle a otra persona que lea sólo los mensajes y te diga qué cree que cambió en cada uno.
   ¿Acertó?

7. **Revisar al agente, en papel.** Este diff es lo que entregó un agente para la tarea “que el
   cuadrado quede en la esquina de abajo a la izquierda”. ¿Lo aceptarías? ¿Por qué?

   ```diff
   -  for (let i = 0; i < 4; i++) {
   +  for (let i = 0; i < 3; i++) {
        line(c, color, size);
        c.turn();
      }
   ```

   Pista: antes de opinar, vale la pena preguntarte si sabés qué hace `line` y si existe `turn`.

8. **Para discutir.** “Si el agente corre los tests, no hace falta que los corra yo.” Se pide un
   argumento a favor y uno en contra, usando las ideas de la sección 3.7.

## Lo que el agente no decide por vos

Qué cuenta como terminado. El agente puede escribir el código, correr el compilador, correr el juez y
hacer los commits. Pero mirar el diff, correr el juez en tu terminal, decidir si un snapshot dibuja
lo que querías y notar que el agente abrió una puerta o tocó el juez: eso es tuyo. Las herramientas
de este capítulo existen para que puedas hacerlo en minutos y no en horas.

## Referencias

- **Sawady O'Connor, F. (2026).** [“Un filtro que no se puede apagar”](https://blog.ragnagrok.com/es/2026-10-26-un-filtro-que-no-se-puede-apagar). blog.ragnagrok.com. Repo:
  github.com/Ragnagrok/a-filter-you-cant-turn-off.
- **Sawady O'Connor, F. (2026).** [“Pedir, prohibir, hacer imposible”](https://blog.ragnagrok.com/es/2026-11-03-pedir-prohibir-hacer-imposible). blog.ragnagrok.com.
- **Documentación de TypeScript.** Opción `strict` del compilador: typescriptlang.org/tsconfig#strict.
- **Documentación de typescript-eslint.** Reglas `no-explicit-any` y `consistent-type-assertions`:
  typescript-eslint.io/rules.
- **Chacon, S. y Straub, B. (2014).** *Pro Git*, 2.ª ed. Apress. Disponible en git-scm.com/book, con
  traducción al castellano.
