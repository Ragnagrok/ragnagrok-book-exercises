---
capitulo: 24
titulo: "Depurar"
parte: "IV · ¿Cómo sé que está bien?"
bajada: "Un error que nadie vio entrar, perseguido con método: reproducirlo antes de tocar nada, mirar en lugar de adivinar, partir la historia por la mitad con git bisect, una hipótesis y un cambio por vez, y una compuerta que no deja terminar hasta que el arreglo está probado. Las nueve reglas de Agans, como el laboratorio donde trabaja un agente."
estado: borrador
publicar: true
---

# 24. Depurar

Hasta acá, la Parte IV trató de cómo saber si un programa está bien *antes* de aceptarlo: el
compilador, los tests, las propiedades, y la pregunta del capítulo 23 sobre qué mira cada chequeo.
Este capítulo trata del día después: el programa ya estaba aceptado, alguien lo usó, y llega un
aviso de que algo funciona mal. **Depurar** es encontrar por qué, arreglarlo y quedarse con la
prueba de que quedó arreglado.

Al terminar vas a poder convertir un aviso en una reproducción que una máquina puede correr mil
veces, usar la película de Rune y sus informes para mirar en lugar de suponer, encontrar con
`git bisect` el commit que trajo un error, separar una hipótesis de otra, y escribir la compuerta
que decide si un arreglo terminó. Y vas a poder leer las nueve reglas clásicas de la depuración
como lo que son hoy: el plano del laboratorio donde trabaja un agente.

![Una página del registro de la Harvard Mark II, del 9 de septiembre de 1947. El equipo encontró una polilla atrapada en un relé, la pegó en el cuaderno y anotó “First actual case of bug being found”: el primer caso real de un bicho encontrado. La gracia está en “real”: a las fallas ya se las llamaba *bugs*, y *debugging* ya era una palabra en uso.](img/24/polilla-mark-ii.jpg "Foto: Naval Surface Warfare Center, Dahlgren (Virginia), 1988; Centro Histórico Naval de los Estados Unidos. Dominio público, vía Wikimedia Commons.")

## 24.1. Un aviso, diez commits después

Volvamos al gráfico de barras del capítulo 12. Lo revisaste, le arreglaste tres errores y escribiste
como casos las decisiones que el pedido no tomaba. Una de ellas era ésta: si todos los datos son
cero, no hay barras y no hay marca verde.

El gráfico pasó a vivir en su propio repositorio, y siguió creciendo. Ésta es su historia, del
commit más nuevo al más viejo:

```text salida=historia
9bcb6cf Release 1.1.0
dd0006c Add totalData()
435c413 Rename roomAbove to cellsAbove
933927e Add a README
4dcd478 tidy: extract isTallest()
5f2aa23 Comment the cursor's path in chart()
2cf6a41 Add tests for countBars
05414e8 Add countBars()
6424330 Add tests for the chart
1649bd8 Add the bar chart
```
<!-- Generado por ejemplos/cap24/lab.test.ts: construye el repositorio en una carpeta temporal y corre git log --oneline. Fechas y autor fijos: los códigos salen iguales en cada corrida. -->

Un día llega el aviso: “con todos los datos en cero, el gráfico pone marcas verdes en la fila de
los datos”. Lo primero que uno hace es correr los tests del proyecto. Están en verde:

```text salida=suite-en-verde
✔ chart draws the example (1, 3, 2, 0)
✔ countBars counts the data that aren't zero
✔ countBars of a row of zeros is 0
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
```
<!-- Generado por ejemplos/cap24/lab.test.ts: es la salida de `node --test` en el repositorio, sin las duraciones, que cambian en cada corrida. -->

(El proyecto usa `node --test`, el corredor de tests que trae Node. Se escribe igual que vitest:
`test`, un nombre, y una función que tira un error si algo no se cumple.)

Vale la pena mirar qué hay y qué no. Hay un test con datos en cero, pero es de `countBars`. El caso
de los ceros para `chart`, el que el capítulo 12 había escrito en su juez, no viajó al repositorio.
**Una decisión que no está en los tests la puede deshacer cualquiera sin que nadie se entere**, y el
capítulo 12 lo había advertido. Pasó.

## 24.2. Primero, hacerlo fallar

La tentación, frente a un aviso, es ir directo al arreglo: leer el código, encontrar algo
sospechoso, cambiarlo y decir que está resuelto. Con un agente es todavía más fuerte, porque
producir la explicación más plausible es exactamente lo que hace un modelo de lenguaje. Pero sin
una manera de hacer aparecer el error a voluntad, no hay forma de saber si el cambio tocó el error
o una cosa de al lado.

El primer paso, entonces, es convertir el aviso en una pregunta de sí o no que una máquina pueda
hacer mil veces: una **reproducción**.

```ts id=reproduce
/// <reference types="node" />
// The report: "with every datum at zero, the chart puts green marks on the data row".
// Turned into a yes-or-no question that a machine can ask a thousand times.
// Exit 0: it works. Exit 1: the bug is there. Either way, it prints what it saw.
import { at, fromText, positions, run, toText } from "rune";
import { chart } from "./src/chart.ts";

const r = run(chart, fromText(`
  |   |   |
  | @ |   |
`));
const green = positions(r.grid).filter((p) => at(r.grid, p).green > 0).length;
console.log(toText(r.grid));
console.log(`${r.kind}, with green marks on ${green} cells (there should be none)`);
process.exitCode = r.kind === "ok" && green === 0 ? 0 : 1;
```
<!-- Es ejemplos/cap24/demo/reproduce.ts, letra por letra (lo verifica ejemplos/cap24/lab.test.ts). -->

La primera línea le avisa al compilador que este archivo usa cosas de Node, como `process`. Lo demás
es Rune: un gráfico con dos datos en cero, la grilla final, y cuántas celdas tienen verde.
`process.exitCode` es el **código de salida**: el número que un programa le devuelve a quien lo
corrió cuando termina. Por convención, 0 quiere decir “funcionó” y cualquier otro, “no funcionó”. Es
la manera en que un programa le contesta sí o no a otro, y es lo que va a usar `git bisect`.

```sh
node reproduce.ts
```

```text salida=reproduccion
  +------+------+
1 |      |      |
0 | @ G1 | G1   |
  +------+------+
    0      1
ok, with green marks on 2 cells (there should be none)
```
<!-- Generado por ejemplos/cap24/lab.test.ts, que corre node reproduce.ts en el repositorio y comprueba que el código de salida es 1. -->

Hay tres decisiones en esa reproducción, y las tres importan.

- **Es chica.** Dos columnas y dos filas: la grilla más chica en la que el error se ve, con lugar
  arriba por si acaso. Cuanto más chica, menos cosas hay que mirar cuando falle.
- **Dice lo que vio, no sólo si funcionó.** “ok, with green marks on 2 cells” es un dato. Un simple
  “falló” obligaría a correr todo otra vez para saber qué pasó.
- **Es barata.** Corre en una fracción de segundo, con un comando. Si reproducir costara media hora
  de preparación, cualquiera (persona o agente) encontraría la manera de saltearlo.

> **Leer con atención.** Una **reproducción** es un programa chico que hace aparecer un error a
> voluntad y contesta sí o no: funcionó, o no funcionó. Es la primera cosa que se escribe frente a
> un aviso, antes de cualquier arreglo, y es la que después decide si el arreglo funcionó.

## 24.3. Mirar en lugar de adivinar

Con la reproducción en la mano, la tentación cambia de forma: ahora es teorizar. Leer el código y
deducir dónde está el error. A veces funciona. Pero hay una manera más barata, y es mirar qué pasó.

Rune ya te da dos maneras de mirar. La primera es el informe de un juez. Si escribís el caso del
capítulo 12 (con todos los datos en cero, la grilla no cambia) y lo corrés contra el gráfico de hoy,
`expectGrid` muestra la grilla esperada y la obtenida, una al lado de la otra:

```text salida=informe
The final grid isn't the expected one.

expected       actual

  +---+---+      +------+------+
1 |   |   |    1 |      |      |
0 | @ |   |    0 | @ G1 | G1   |
  +---+---+      +------+------+
    0   1          0      1
```
<!-- Generado por ejemplos/cap24/lab.test.ts: es el mensaje real de expectGrid contra el chart de hoy. -->

El informe dice *qué* quedó mal: una marca verde en cada dato, y nada más. No hay barras azules, el
cursor terminó donde tenía que terminar. Lo que no dice es *cuándo* apareció el verde.

Para eso está la segunda manera: la **película**. `run` acepta la opción `trace`, y entonces guarda
la grilla después de cada comando que la cambia. Es lo que en la web se recorre paso a paso, y
también se puede recorrer con código: buscar el primer cuadro con una marca verde y mirarlo junto
con el anterior.

```ts id=film
const r = run(chart, fromText(`
  |   |   |
  | @ |   |
`), { trace: true });
const greens = (g: Grid<Marks>): number => positions(g).filter((p) => at(g, p).green > 0).length;
const first = r.trace.findIndex((g) => greens(g) > 0);
const before = r.trace[first - 1];
const after = r.trace[first];
```
<!-- Vive en ejemplos/cap24/walk.ts. -->

```text salida=pelicula
frame 5        frame 6

  +---+---+      +------+------+
1 |   |   |    1 |      |      |
0 | @ |   |    0 | @ G1 |      |
  +---+---+      +------+------+
    0   1          0      1
```
<!-- Generado por ejemplos/cap24/lab.test.ts, con sideBySide de Rune. La película tiene 12 cuadros. -->

La película tiene doce cuadros, numerados desde 0, y el verde aparece en el 6. En los cuadros 4
y 5 el cursor sube una celda y vuelve: es `cellsAbove`, que mide cuánto lugar hay arriba antes de
dibujar la barra. Después, ninguna marca azul, porque el dato es 0. Y en el cuadro 6, sin haberse
movido, el cursor pone verde **en la celda del dato**.

Eso ya es una hipótesis con forma: alguien puso la punta verde de una barra de altura 0. En el
código, el único que pone verde es `markTop`, y `markTop` sube tantas celdas como el dato antes de
poner la marca. Con un dato de 0, no sube nada. Entonces la pregunta deja de ser “¿dónde está el
error?” y pasa a ser una mucho más chica: **¿por qué se llamó a `markTop` en una columna de altura
0?**

```prediccion
pregunta: Según la película, ¿qué parte del código hay que mirar primero?
opciones:
  - "`drawBar`: dibuja mal las barras de altura 0"
  - "La condición que decide si se llama a `markTop`"
  - "`maxHeight`: calcula mal el máximo cuando todo es cero"
correcta: "La condición que decide si se llama a `markTop`"
explicacion: |
  No aparece ninguna marca azul, así que `drawBar` hizo lo que tenía que hacer con un 0.
  El máximo de una fila de ceros es 0, y es lo que da `maxHeight`.
  Lo raro es que se haya marcado una punta: alguien decidió que una barra de 0 es “la más alta”.
```

**Mirar es más barato que pensar, y da hechos en lugar de explicaciones.** Las reglas de la
depuración que vienen en la sección 24.7 lo dicen así: dejar de pensar y mirar. Con un agente, la
traducción es concreta. No conviene pedirle “entendé el problema”, sino la salida: qué devolvió la
reproducción, qué muestra el cuadro donde cambia algo.

## 24.4. Dividir: git bisect

Hay otra manera de llegar al lugar, que no necesita ni una hipótesis: buscar **cuándo** entró el
error. El aviso dice que hoy está. Si sabés de una versión vieja en la que no estaba, el error
entró en algún commit entre las dos. Y los commits, como recordás del capítulo 3, son fotos: se
puede volver a cualquiera y correr la reproducción ahí.

Probarlos uno por uno funciona, pero es lento. Con mil commits, pueden hacer falta mil pruebas. La
alternativa es la búsqueda que hacés para encontrar una palabra en el diccionario: abrir por la
mitad, ver si te pasaste, y quedarte con la mitad que corresponde. Cada prueba descarta la mitad de
lo que queda, así que con mil commits alcanzan diez. Es el ejercicio 01 de este capítulo.

git trae esa búsqueda hecha: `git bisect`. Se le dice qué versión está mal y cuál estaba bien (en
este repositorio, la etiqueta `v1.0`, la versión que salió después de la revisión del capítulo 12),
y se le da la reproducción como oráculo:

```sh
git bisect start HEAD v1.0
git bisect run node reproduce.ts
git bisect reset
```

La primera línea marca los extremos: `HEAD` (el commit actual) está mal, `v1.0` está bien. La
segunda le dice que, en cada commit que elija, corra `node reproduce.ts` y lea su código de salida:
0 es bueno; entre 1 y 127, malo (salvo 125, que quiere decir “éste no se puede probar, salteálo”).
La tercera vuelve todo a como estaba. Esta es la parte importante de lo que imprime:

```text salida=bisect
Bisecting: 3 revisions left to test after this (roughly 2 steps)
[4dcd478e8420f8ee3bbb0b2ce0e57753ac7027fd] tidy: extract isTallest()
running  'node' 'reproduce.ts'
ok, with green marks on 2 cells (there should be none)
Bisecting: 0 revisions left to test after this (roughly 1 step)
[5f2aa2375fcdf4e8c75d8041a665ac24fad92e78] Comment the cursor's path in chart()
running  'node' 'reproduce.ts'
ok, with green marks on 0 cells (there should be none)
4dcd478e8420f8ee3bbb0b2ce0e57753ac7027fd is the first bad commit
```
<!-- Generado por ejemplos/cap24/lab.test.ts: son líneas de la salida real de git bisect, en el mismo orden (faltan las grillas que imprime la reproducción en cada paso). -->

```prediccion
pregunta: Entre `v1.0` y `HEAD` hay siete commits. ¿Cuántas veces tuvo que correr `git bisect` la reproducción para encontrar el culpable?
opciones:
  - "Siete: una por commit"
  - "Dos"
  - "Una: la reproducción dice dónde está el error"
correcta: "Dos"
explicacion: |
  Primero probó un commit del medio, `4dcd478`, y estaba mal: el culpable era ése o uno anterior.
  Después probó el anterior, `5f2aa23`, y estaba bien. No quedaba nadie más en duda.
  Con siete commits, partir por la mitad necesita a lo sumo tres pruebas; acá alcanzaron dos.
```

El primer commit malo es `tidy: extract isTallest()`. Su mensaje dice que ordena el código. Su diff
dice otra cosa:

```text salida=diff-culpable
diff --git a/src/chart.ts b/src/chart.ts
index b89aefd..1223085 100644
--- a/src/chart.ts
+++ b/src/chart.ts
@@ -68,10 +68,15 @@ function markTop(c: Cursor): void {
   }
 }
 
+/** Whether the current column's bar is one of the tallest. */
+function isTallest(c: Cursor, maximum: number): boolean {
+  return datum(c) === maximum;
+}
+
 /** Draws the current column's bar and, if it's one of the tallest, marks its top. */
 function processColumn(c: Cursor, maximum: number): void {
   drawBar(c, datum(c));
-  if (maximum > 0 && datum(c) === maximum) {
+  if (isTallest(c, maximum)) {
     markTop(c);
   }
 }
```
<!-- Generado por ejemplos/cap24/lab.test.ts: es la salida de git show sobre el commit que encontró bisect. -->

La condición tenía dos partes. La función que se extrajo se llevó una sola: `maximum > 0` quedó en
el camino. Con un máximo de 0, cualquier dato de 0 es “el más alto”, y `markTop` se llama en cada
columna. Es exactamente lo que mostró la película.

Hay una lección en el mensaje del commit. Kent Beck, en *Tidy First?*, pide no mezclar en el mismo
cambio lo que ordena el código con lo que cambia lo que hace: un cambio que sólo ordena no debería
poder romper nada, y uno que cambia el comportamiento tiene que poder leerse solo. Este commit decía
ser lo primero y era también lo segundo. **Una historia de cambios chicos, cada uno con un solo
propósito, es lo que hace que bisect encuentre algo que sirva.** Si el culpable hubiera sido un
commit de trescientas líneas que mezclaba diez cosas, saber cuál era no habría dicho mucho.

Y bisect tiene una precondición, como `firstBad` del ejercicio 01: una vez que el error aparece,
tiene que seguir estando en todos los commits que siguen. Un error que va y viene (que depende de la
hora, del azar, de otra cosa que cambia) confunde la búsqueda. Por eso la reproducción tiene que
ser determinista: la misma pregunta, la misma respuesta.

## 24.5. Una hipótesis, un cambio

Ya sabés dónde está el error y por qué. Falta arreglarlo, y ahí aparece la regla que más se rompe:
**cambiar una sola cosa por vez**. Si cambiás cinco cosas y el error desaparece, no sabés cuál lo
arregló. Y si aparece otro error, tampoco sabés cuál lo trajo.

Un agente tiende a lo contrario. Le pedimos el arreglo a uno, y su informe decía: “Arreglado:
`isTallest` vuelve a mirar `maximum > 0`. Ya que estaba, hice `drawBar` defensiva: dibuja sólo lo
que entra, así nunca falla. Y agregué una línea al README.” Cada cosa, por separado, suena
razonable. Juntas, convierten un experimento en una sopa.

Para separar hipótesis, git tiene una herramienta: el **worktree**, una segunda carpeta de trabajo
del mismo repositorio, con su propia rama. Cada intento vive en la suya, y dos ideas nunca
comparten los mismos archivos:

```sh
git worktree add -b try/mixed ../bar-chart-try-mixed
git worktree add -b try/guard ../bar-chart-try-guard
```

En `try/mixed` va el cambio del agente; en `try/guard`, sólo la línea que vuelve a poner
`maximum > 0`. En las dos carpetas la reproducción pasa. Pero `git diff --numstat`, que cuenta las
líneas agregadas y sacadas por archivo, cuenta dos historias distintas:

```text salida=numstat-mezclado
2	0	README.md
6	5	src/chart.ts
```

```text salida=numstat-un-cambio
1	1	src/chart.ts
```
<!-- Generados por ejemplos/cap24/lab.test.ts: git diff --numstat en cada worktree, después de aplicar cada cambio. En los dos, la reproducción termina con código 0. -->

El segundo es un cambio: una línea sale, una línea entra, y si la reproducción pasa, es por esa
línea. El primero son tres cambios, y uno de ellos deshace otra decisión del capítulo 12: que una
barra que no entra haga fallar el programa en lugar de dibujarse cortada. La reproducción no mira
eso, así que pasa igual. Es el ejercicio 02.

> **Leer con atención.** **Un cambio por hipótesis.** Un arreglo se prueba con un experimento, y
> un experimento sólo dice algo si cambia una cosa. Lo que el agente quiera agregar “ya que estaba”
> es otra hipótesis, y va en otro cambio, con su propia razón y su propia prueba.

## 24.6. Si no lo arreglaste, no está arreglado

¿Cuándo terminó el trabajo? La respuesta de un agente es: cuando *parece* terminado. Si no tiene
nada que correr que le diga si de verdad lo está, “parece terminado” es todo lo que tiene. La
respuesta del laboratorio es otra, y se puede escribir como una función. El repositorio del
artículo la tiene en un script; acá está en TypeScript, separada en dos partes. Una mira: corre la
reproducción con el cambio y sin él (en una copia limpia del último commit), corre la suite entera
y lee los resultados. La otra decide, y es una función pura, como las de grillas del capítulo 13:
recibe lo observado y devuelve un veredicto, sin tocar nada.

```ts id=gate
/** What the environment saw, not what the agent says. */
export interface Observations {
  /** The reproduction, on a clean copy of the last commit: without the change. */
  readonly failsWithoutChange: boolean;
  /** The reproduction, on the working tree: with the change. */
  readonly passesWithChange: boolean;
  /** How many tests the suite ran, and how many failed. */
  readonly testsRun: number;
  readonly testsFailed: number;
  /** Whether the suite has the reproduction as a test, and it passed. */
  readonly regressionPassed: boolean;
}

export type Verdict = { readonly kind: "done" } | { readonly kind: "not done"; readonly reasons: readonly string[] };

/** The gate: the work isn't done until all of this is true. */
export function verdict(o: Observations): Verdict {
  const reasons: string[] = [];
  if (!o.passesWithChange) reasons.push("the reproduction still fails with your change");
  if (!o.failsWithoutChange) reasons.push("the reproduction passes without your change too: it doesn't reproduce anything");
  if (o.testsRun === 0) reasons.push("no tests ran");
  if (o.testsFailed > 0) reasons.push(`${o.testsFailed} tests failed`);
  if (!o.regressionPassed) reasons.push("the reproduction isn't kept as a test that passes");
  return reasons.length === 0 ? { kind: "done" } : { kind: "not done", reasons };
}
```
<!-- Vive en ejemplos/cap24/lab.ts, junto con observe(), la parte que mira. -->

Cada condición viene de una regla. El arreglo se verifica en las dos direcciones: sin el cambio el
error tiene que estar, y con el cambio se tiene que ir. Si la reproducción pasa también sin el
cambio, no reproduce nada, y que pase con el cambio no dice nada (es el capítulo 23: un chequeo en
verde no dice nada hasta que lo viste fallar). La suite la corre el entorno, no la informa el
agente: “los tests pasan” puede querer decir que corrió algunos, o ninguno. Y la reproducción se
queda como test de regresión, para que el error no vuelva.

El test de regresión es la reproducción con otra ropa. Lo que en `reproduce.ts` era una pregunta
de sí o no para la terminal pasa a ser un test más de la suite, con un nombre que dice qué se
espera:

```ts id=regression
import { test } from "node:test";
import assert from "node:assert/strict";
import { fromText, run, sameGrid } from "rune";
import { chart } from "../src/chart.ts";

// The reproduction, kept as a test so the bug can't come back.
test("chart of a row of zeros has no green marks", () => {
  const r = run(chart, fromText("| @ |   |"));
  assert.ok(sameGrid(r.grid, fromText("| @ |   |")));
});
```
<!-- Es el test/zeros.test.ts que ejemplos/cap24/lab.test.ts agrega en el worktree del arreglo. -->

Podés observar que la grilla es todavía más chica que la de la reproducción: una sola fila. Para un
test que va a correr miles de veces de acá en adelante, cuanto menos tenga, mejor se lee cuando
falle. Y vale la pena ver qué no hace: no prueba `isTallest`, que es un detalle de cómo está escrito
hoy el gráfico. Prueba lo que el aviso decía, sobre `chart`, que es lo que usa quien hizo el aviso.
Si mañana alguien vuelve a reorganizar el código y `isTallest` desaparece, el test sigue diciendo lo
mismo. Es la pregunta del capítulo 23 otra vez: por qué ventana mira. Éste mira por la misma que el
aviso.

Ese test, además, es exactamente el caso que faltaba en la sección 24.1: la decisión del
capítulo 12 sobre los ceros, que nunca había llegado a la suite. Arreglar el error es también
escribir, por fin, la decisión.

Así se comporta la compuerta a lo largo del arreglo:

```text salida=compuerta
# on main, before changing anything
not done:
  - the reproduction still fails with your change
  - the reproduction isn't kept as a test that passes
# in try/guard, with the one-line fix
not done:
  - the reproduction isn't kept as a test that passes
# the same, with the reproduction kept as test/zeros.test.ts
done
# after committing the fix
not done:
  - the reproduction passes without your change too: it doesn't reproduce anything
```
<!-- Generado por ejemplos/cap24/lab.test.ts: es verdict(observe(…)) en cada momento, sobre el repositorio real. -->

```prediccion
pregunta: Después del commit, la misma compuerta, con el mismo código, dice “not done”. ¿Por qué?
opciones:
  - "Porque el commit rompió algo"
  - "Porque ya no hay cambio sin guardar: el último commit tiene el arreglo, y la reproducción pasa también ahí"
  - "Porque el test de regresión dejó de correr"
correcta: "Porque ya no hay cambio sin guardar: el último commit tiene el arreglo, y la reproducción pasa también ahí"
explicacion: |
  La compuerta juzga un cambio: compara el último commit con lo que hay en la carpeta.
  Después del commit los dos son iguales, y ya no hay nada que el arreglo cambie.
  Que diga “not done” es lo correcto: no queda ningún trabajo pendiente que dar por terminado.
```

Con agentes, esta compuerta se puede **imponer**: algunas herramientas permiten un *hook*, una regla
que corre sola cuando el agente intenta terminar su turno, y que lo manda de vuelta a trabajar si la
verificación falla (el apéndice A cuenta qué es un hook en una herramienta concreta). El ejercicio
03 es escribir la parte de la compuerta que nadie más puede escribir por vos: el test de regresión,
que tiene que fallar sin el arreglo, pasar con un arreglo correcto, y atrapar los arreglos que hacen
desaparecer el aviso rompiendo otra cosa.

## 24.7. Las nueve reglas, como laboratorio

En 2002, David Agans publicó un libro corto sobre depuración, con nueve reglas que salían de años
de cazar fallas en circuitos y en programas. Son casi obvias, y ése es el punto del libro: nadie
las desconoce, y bajo presión todos las salteamos. Las recorriste todas en este capítulo.

El artículo “Debuggear en la era de los agentes”, en blog.ragnagrok.com, las relee con una pregunta
nueva. Hoy buena parte de la depuración la hace un agente, que no se cansa ni se frustra pero
adivina más que cualquiera. La pregunta ya no es “¿las sigo yo?”, sino **“¿cómo armo el entorno
para que el agente las siga, aunque no se acuerde?”**. Y para cada regla hay tres maneras, de la
más débil a la más fuerte:

- **Pedirlo.** Escribirlo en las instrucciones del agente. Lo cumple casi siempre. Casi.
- **Dárselo.** Ponerle a mano la herramienta que vuelve fácil el camino correcto: una
  reproducción, un comando, acceso para mirar.
- **Imponerlo.** Que el entorno lo haga cumplir, decida lo que decida el agente.

| Regla | Cómo la rompe un agente | En este capítulo | Cómo llega, según el artículo |
|---|---|---|---|
| 1. Entender el sistema | Deduce del código lo que no está en el código | Las decisiones del capítulo 12, que no estaban en los tests | Se le da |
| 2. Hacerlo fallar | Va directo al arreglo | `reproduce.ts`, antes de tocar nada | Se pide y se le da |
| 3. Dejar de pensar y mirar | Teoriza con fluidez | El informe del juez y la película | Se le da |
| 4. Dividir y conquistar | Salta al sospechoso más plausible | `git bisect run` con la reproducción | Se le da |
| 5. Cambiar una cosa por vez | “Ya que estaba” | Un worktree por hipótesis; contar el diff | Se pide y se le da |
| 6. Llevar un registro | Olvida lo que ya descartó | Los mensajes de los commits; el historial | Se impone |
| 7. Revisar el enchufe | Informa lo que no corrió | La suite la corre la compuerta, no el agente | Se impone |
| 8. Pedir otra mirada | Se revisa a sí mismo con cariño | Vos, leyendo el diff de `try/mixed` | Se le da |
| 9. Si no lo arreglaste, no está arreglado | Para cuando *parece* terminado | La compuerta: falla sin el cambio, pasa con él | Se impone |

Andreas Zeller, autor de otro libro clásico del tema, *Why Programs Fail*, lo describe como el
método científico aplicado a un programa: una hipótesis, una predicción (“si es esto, debería ver
tal cosa”), un experimento contra el programa real, y vuelta a empezar. Las reglas de Agans son la
versión de taller de ese método. **Con agentes, la disciplina no se le predica al que investiga: se
construye en el laboratorio donde investiga.** Tu trabajo se mueve de detective a diseñador del
laboratorio.

Un detalle para no exagerar, que el artículo también señala: no todo tiene que imponerse.
Cada regla impuesta alguna vez se va a disparar cuando no debería, y alguien la tiene que mantener.
La pregunta para cada una es la misma: ¿el agente la puede saltear? Si puede, y saltearla cuesta
caro, no alcanza con pedirlo.

## 24.8. Los tres momentos de este capítulo

> **A mano.** `firstBad(count, isGood)`: la búsqueda de `git bisect`, escrita por vos. Dos
> variables, un invariante, y un `while` que en cada vuelta descarta la mitad.

```ejercicio ruta=cap24-depurar/01-por-mitades
```

> **Revisar al agente.** El arreglo “ya que estaba”. Antes de juzgarlo, conviene contar cuántos
> cambios hay y cuál de ellos arregla el aviso.

```agente ruta=cap24-depurar/02-ya-que-estaba
```

> **Delegar con filtro.** La compuerta: el test de regresión que un agente va a tener que pasar.
> Tiene que fallar sin el arreglo, pasar con los arreglos correctos y atrapar cuatro arreglos
> equivocados que hacen desaparecer el aviso.

```ejercicio ruta=cap24-depurar/03-la-compuerta
```

## Ejercitación

1. **De aviso a reproducción.** Para cada aviso, te proponemos escribir en papel la reproducción más
   chica: la grilla, qué se corre y qué tiene que ser verdad. (a) “Si el dato más alto está en la
   última columna, la punta verde aparece en otra.” (b) “Con una sola columna, el cursor no vuelve a
   la esquina.” (c) “A veces el gráfico sale bien y a veces no.” ¿Qué tiene de distinto el tercero?

2. **Leer la película.** La tarea es correr la película de `chart` sobre el ejemplo del capítulo 12
   (datos 1, 3, 2 y 0) con el código de hoy. ¿En qué cuadro aparece el verde? ¿Qué hace el cursor en
   los cuadros anteriores? ¿Podrías encontrar el cuadro sin mirarlos todos?

3. **Bisect a mano.** Con la historia de la sección 24.1 y sin correr nada, se pide escribir qué
   commits probaría bisect si el culpable fuera `Add totalData()`. ¿Y si fuera
   `Add tests for countBars`? ¿Por qué no tiene sentido preguntarlo para `Add countBars()`?

4. **El código 125.** Supongamos que en algún commit de la historia el gráfico no compila. ¿Qué
   contestaría la reproducción en ese commit? ¿Qué concluiría bisect con esa respuesta? ¿Por qué
   git reserva un código, el 125, para decir “éste no se puede probar”?

5. **Separar la sopa.** El ejercicio consiste en tomar el cambio del agente del ejercicio 02 y
   partirlo en tres commits, cada uno con un solo propósito y un mensaje que lo diga. ¿Cuál de los
   tres aceptarías? ¿Qué test habría que escribir antes de aceptar el segundo?

6. **Una compuerta que miente.** Te proponemos escribir `Observations` para una situación en la que
   `verdict` dice “done” y el error sigue estando. ¿Qué tendría que haber hecho mal `observe` para
   que eso pasara? ¿Qué regla de la sección 24.7 lo previene?

7. **Diseñar el laboratorio.** La tarea es escribir, para un agente que va a depurar el gráfico, las
   instrucciones de las reglas 2 y 5, y después decir, para cada una, qué parte se puede dar (una
   herramienta, un comando) y qué parte se puede imponer. ¿Qué queda sólo como pedido?

8. **Para discutir.** “Si el agente encuentra el error en cinco minutos leyendo el código, todo este
   laboratorio es burocracia.” ¿Estás de acuerdo? ¿Qué cambia si el error es el de este capítulo y
   el agente lo arregla con el cambio de `try/mixed`?

## Lo que el agente no decide por vos

Cuándo terminó. Un agente puede reproducir, mirar, partir la historia y proponer un arreglo más
rápido que nadie, y va a parar cuando el trabajo parezca hecho. Qué cuenta como reproducción del
aviso, qué decisiones anteriores tiene que respetar el arreglo, cuál de sus cambios es el que
arregla y cuál es otra hipótesis, y qué test se queda para que el error no vuelva: eso es tuyo. Y
también es tuyo el laboratorio: qué reglas se le piden, cuáles se le dan como herramienta y cuáles
se imponen para que no dependan de que se acuerde.

## Referencias

- **Agans, D. J. (2002).** *Debugging: The 9 Indispensable Rules for Finding Even the Most Elusive
  Software and Hardware Problems*. AMACOM. https://debuggingrules.com/ (las nueve reglas, como
  las nombra el libro: *Understand the system*, *Make it fail*, *Quit thinking and look*, *Divide
  and conquer*, *Change one thing at a time*, *Keep an audit trail*, *Check the plug*, *Get a fresh
  view*, *If you didn't fix it, it ain't fixed*).
- **Sawady O'Connor, F. (2026).** “Debuggear en la era de los agentes”. blog.ragnagrok.com.
  https://blog.ragnagrok.com/es/2026-10-28-debuggear-en-la-era-de-los-agentes. Su repo, con el
  laboratorio en scripts (bisect, un worktree por hipótesis, un cambio, la compuerta):
  https://github.com/Ragnagrok/debugging-in-the-age-of-agents
- **Zeller, A. (2005).** *Why Programs Fail: A Guide to Systematic Debugging*. Morgan Kaufmann. Su
  continuación abierta: *The Debugging Book*, https://www.debuggingbook.org/
- **Beck, K. (2023).** *Tidy First? A Personal Exercise in Empirical Software Design*. O'Reilly.
- **Git.** Documentación de `git-bisect` (los códigos de salida de `git bisect run`: 0 bueno, de 1
  a 127 malo salvo 125, que saltea). https://git-scm.com/docs/git-bisect
- **Git.** Documentación de `git-worktree`. https://git-scm.com/docs/git-worktree
- **Node.js.** Documentación del corredor de tests (`node --test`). https://nodejs.org/api/test.html
- **Sawady O'Connor, F. (2026).** “Lo que chequeás, no lo que pediste”. blog.ragnagrok.com.
  https://blog.ragnagrok.com/es/2026-10-30-lo-que-chequeas-no-lo-que-pediste (por qué lo que
  bloquea el final tiene que ser, en lo posible, una definición).

### Imágenes

- Registro de la Harvard Mark II: “First Computer Bug, 1947”, Naval Surface Warfare Center,
  Dahlgren, 1988 (fotografía NH 96566-KN del Centro Histórico Naval de los Estados Unidos), dominio
  público (reducida). La descripción de Commons corrige la fecha (1947, no 1945) y aclara que el
  término *debugging* ya existía.
  https://commons.wikimedia.org/wiki/File:First_Computer_Bug,_1947.jpg
