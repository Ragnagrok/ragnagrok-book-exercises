---
capitulo: 21
titulo: "Tests por ejemplos"
parte: "IV · ¿Cómo sé que está bien?"
bajada: "Los jueces que usás desde la Parte II son listas de tests. Acá aparece la herramienta que usa la industria para escribirlos y correrlos, y la pregunta que importa: qué ejemplos elegir, sabiendo que un test es una muestra."
estado: borrador
publicar: true
---

# 21. Tests por ejemplos

Desde el capítulo 4 venís corriendo jueces. Un juez toma tu programa, lo prueba en varias
situaciones y te dice cuáles salieron bien. Lo escribía el libro, o lo escribías vos en papel, y lo
corría `pnpm judge`. Este capítulo le pone el nombre que le da la industria: un juez es una lista
de **tests**, y cada caso es un test por ejemplos. Al terminarlo vas a poder escribir tests con
vitest, la herramienta que usa este libro; leer lo que dice un test que falla; elegir ejemplos que
atrapen errores en lugar de ejemplos que confirmen lo que ya creías; y decir con precisión qué
garantiza un test en verde y qué no.

## 21.1. Un juez es una lista de tests

Si abrís cualquier ejercicio del libro, vas a encontrar un archivo de tres líneas, `judge.test.ts`.
Es el mismo en todos:

```ts id=adaptador
// Adapter: runs this exercise's judge with vitest, against your skeleton.ts.
// The judge is in judge.ts; the web runs that same judge in the browser.
import { it } from "vitest";
import * as implementation from "./skeleton.ts";
import { judge } from "./judge.ts";

for (const testCase of judge.cases) it(testCase.name, () => testCase.check(implementation));
```
<!-- Verificado por ejemplos/cap21/steps.test.ts: es el adaptador de los ejercicios, letra por letra. -->

La última línea dice todo. Para cada caso del juez, `it` registra un test con el nombre del caso,
y lo que el test hace es la comprobación del caso. `it` es de **vitest**, una herramienta para
escribir y correr tests en TypeScript. Cuando corriste `pnpm judge`, lo que corría era vitest, y
lo que leías era su informe.

Los jueces del libro no dependen de vitest porque tienen que correr también en la web, donde no
está. Pero son la misma idea: un nombre que dice qué se espera, una situación, y una comprobación
que tira un error si lo esperado no pasa. **Escribir un juez es escribir tests; lo único nuevo de
este capítulo es la herramienta y el criterio para elegirlos.**

## 21.2. Anatomía de un test

Para el resto del capítulo vamos a usar una función chica, que trabaja sobre las grillas de la
Parte III: cuántos pasos le quedan al cursor hasta el borde, en una dirección.

```ts id=steps-to-edge
/**
 * How many times the cursor of `g` can move towards `d` before reaching the edge.
 * On the edge itself, 0.
 */
export function stepsToEdge<T>(g: Grid<T>, d: Direction): number {
  switch (d) {
    case "north":
      return g.height - 1 - g.cursor.y;
    case "south":
      return g.cursor.y;
    case "east":
      return g.width - 1 - g.cursor.x;
    case "west":
      return g.cursor.x;
  }
}
```
<!-- Vive en ejemplos/cap21/steps.ts; ejemplos/cap21/steps.test.ts verifica que el bloque es ese código. -->

Y este es un archivo de tests para ella, con su primer test:

```ts id=first-test
describe("stepsToEdge", () => {
  it("from the middle of a 3 by 3 grid, there is one step towards the east", () => {
    // Arrange: the situation
    const g = fromText(`
      |   |   |   |
      |   | @ |   |
      |   |   |   |
    `);
    // Act: what is being tested
    const steps = stepsToEdge(g, "east");
    // Assert: what has to be true
    expect(steps).toBe(1);
  });
```
<!-- Es el comienzo de ejemplos/cap21/steps.test.ts, que vitest corre en check.sh. -->

Hay tres piezas de vitest:

- `describe` agrupa tests bajo un nombre. Es sólo orden: el informe los muestra juntos.
- `it` declara un test: un nombre y una función. El nombre se lee como una oración (“it, from the
  middle…”) y dice qué se espera, no cómo se comprueba. Cuando el test falle, el nombre es lo
  primero que vas a leer, y tiene que alcanzar para saber qué se rompió.
- `expect(valor)` arma una comprobación, y lo que sigue dice cuál: `toBe(1)` exige que el valor
  sea 1. Si no lo es, `expect` tira un error, y el test falla.

Y el cuerpo tiene tres partes, marcadas con comentarios. Es un patrón con nombre propio,
**arrange-act-assert** (preparar, actuar, afirmar), que Bill Wake bautizó en 2001. Preparar es
armar la situación: la grilla, el cursor, los datos. Actuar es hacer *una* cosa, la que se está
probando. Afirmar es decir qué tiene que ser verdad después. Un test que actúa varias veces, o
que afirma cosas sobre pasos intermedios, es difícil de leer cuando falla: no se sabe cuál de
todas las cosas se rompió.

> **Leer con atención.** Un **test por ejemplos** es una comprobación de la forma “para *esta*
> entrada, el resultado tiene que ser *éste*”. Prepara una situación concreta, ejecuta lo que se
> prueba y afirma qué tiene que ser verdad. Pasa o falla; no hay término medio.

### `toBe` y `toEqual`

Las comprobaciones más usadas son dos, y conviene no confundirlas. `toBe` compara con `Object.is`,
la igualdad más estricta de JavaScript: para números, textos y booleanos es la igualdad de
siempre; para objetos, pregunta si son *el mismo* objeto, no si tienen el mismo contenido.
`toEqual` compara el contenido, campo por campo, como `sameValue` de Rune.

```prediccion
pregunta: ¿Qué pasa con `expect({ x: 3, y: 1 }).toBe({ x: 3, y: 1 })`?
opciones:
  - "Pasa: los dos objetos tienen los mismos campos con los mismos valores"
  - "Falla: son dos objetos distintos, aunque tengan el mismo contenido"
  - "No compila: `toBe` sólo acepta números"
correcta: "Falla: son dos objetos distintos, aunque tengan el mismo contenido"
explicacion: |
  Cada `{ x: 3, y: 1 }` crea un objeto nuevo, y `toBe` pregunta si son el mismo.
  Para comparar posiciones, grillas o cualquier objeto por su contenido, va `toEqual`.
```

El mensaje de vitest, cuando pasa esto, hasta te sugiere el arreglo:

```text salida=tobe-con-objetos
expected { x: 3, y: 1 } to be { x: 3, y: 1 } // Object.is equality

If it should pass with deep equality, replace "toBe" with "toStrictEqual"

Expected: { x: 3, y: 1 }
Received: serializes to the same string
```
<!-- Generado por ejemplos/cap21/steps.test.ts: es el mensaje real de vitest. -->

(`toStrictEqual` es un `toEqual` más exigente, que además distingue un campo ausente de uno que
vale `undefined`. Para lo que hace este libro, cualquiera de los dos sirve.)

## 21.3. Lo que dice un test que falla

Así como `stepsToEdge` está escrita arriba, le pedimos la misma función a un agente. Esta es su
respuesta:

```ts id=agent-steps
/** The agent's version. Spot the difference with the book's before reading on. */
export function agentStepsToEdge<T>(g: Grid<T>, d: Direction): number {
  switch (d) {
    case "north":
      return g.width - 1 - g.cursor.y;
    case "south":
      return g.cursor.y;
    case "east":
      return g.width - 1 - g.cursor.x;
    case "west":
      return g.cursor.x;
  }
}
```
<!-- Vive en ejemplos/cap21/steps.ts. -->

La diferencia es una palabra: hacia el norte, el agente mide con el ancho (`g.width`) en lugar de
con el alto. Es un error de copiar y pegar: la línea del este, con `y` en lugar de `x`. Y en una
grilla cuadrada no se nota, porque el ancho y el alto son iguales.

Un test sobre una grilla que no es cuadrada lo atrapa. Con una grilla de 4 por 2 y el cursor en
(0, 0), hacia el norte hay un paso. El agente dice tres, y vitest lo informa así:

```text salida=mensaje-de-falla
expected 3 to be 1 // Object.is equality
```
<!-- Generado por ejemplos/cap21/steps.test.ts: es el mensaje real de vitest. -->

El mensaje tiene dos números y nada más. Por eso importa tanto el nombre del test: el informe
completo de vitest muestra el nombre, el archivo, la línea del `expect` y este mensaje, y con eso
hay que reconstruir qué pasó. “on a grid that isn't square, the height counts towards the north”
dice casi todo: dónde mirar, y qué sospechar.

Pero hay algo que el mensaje no dice, y conviene tenerlo presente cada vez que un test falla:
**no dice quién está mal.** Que el resultado sea distinto del esperado puede querer decir tres
cosas.

1. **El código está mal.** Es lo que uno supone primero, y muchas veces es cierto.
2. **El test está mal.** El valor esperado lo escribió alguien, haciendo la cuenta a mano, y se
   pudo equivocar. Antes de tocar el código, conviene rehacer esa cuenta.
3. **El pedido no decidía.** El código y el test contestan distinto una pregunta que el pedido
   no contestaba, como los empates del capítulo 12. Ninguno de los dos está mal: falta una
   decisión, y alguien la tiene que tomar.

Un agente que ve un test en rojo tiende a hacer lo más corto para ponerlo en verde, y lo más
corto a veces es cambiar el test. Por eso la segunda y la tercera posibilidad no son un detalle:
son la parte de la revisión que no se puede delegar sin mirar.

> **Para reflexionar.** Un test falla y el agente propone cambiar el valor esperado “porque el
> código está bien”. ¿Qué tendrías que revisar antes de aceptar? ¿Qué cambia si el test lo
> escribiste vos antes de que existiera el código, o si lo escribió el agente después?

## 21.4. Elegir ejemplos

Estos son los otros tests del archivo:

```ts id=more-examples
  it("on a 1 by 1 grid there are no steps, in any direction", () => {
    for (const d of directions) {
      expect(stepsToEdge(emptyGrid(1, 1), d)).toBe(0);
    }
  });

  it("on a grid that isn't square, the height counts towards the north", () => {
    expect(stepsToEdge(emptyGrid(4, 2), "north")).toBe(1);
  });

  it("towards the west and the south, from the north-east corner", () => {
    const g = withCursor(emptyGrid(3, 2), { x: 2, y: 1 });
    expect(stepsToEdge(g, "west")).toBe(2);
    expect(stepsToEdge(g, "south")).toBe(1);
  });

  it("moving that many times leaves the cursor on the edge", () => {
    const g = withCursor(emptyGrid(4, 3), { x: 1, y: 1 });
    const r = run((c) => {
      for (let i = 0; i < stepsToEdge(g, "east"); i++) c.move("east");
    }, g);
    expect(r.grid.cursor).toEqual({ x: 3, y: 1 });
  });
});
```
<!-- Es el resto del describe de ejemplos/cap21/steps.test.ts. -->

Ninguno está elegido al azar. Cada uno está ahí porque puede fallar por una razón que los demás no
cubren:

- **La grilla de 1 por 1** es el caso más chico. Es donde se rompen los programas que suponen
  que siempre hay al menos un paso, o al menos una celda vecina. En el capítulo 10 era “una fila
  de una sola columna”; acá es la grilla mínima.
- **La grilla de 4 por 2** no es cuadrada. Es la que atrapa al agente de la sección anterior.
  Mientras todos los ejemplos sean cuadrados, el ancho y el alto son intercambiables, y ningún
  test puede distinguir una función que los confunde.
- **El oeste y el sur** no aparecían en el primer test. Una función que mide bien el este y el
  norte puede medir mal las otras dos, y sólo un test que las use lo ve.
- **El último** no compara con un número: comprueba que el número sirve para lo que dice servir.
  Mover al este esa cantidad de veces deja el cursor en el borde. Es otra forma de afirmar, que
  no depende de que hayas hecho bien la cuenta a mano.

Hay una pregunta que ordena todo esto: **¿qué versión equivocada de este programa atraparía este
ejemplo?** Si no hay ninguna que los demás no atrapen ya, el ejemplo sobra. Si hay una versión
equivocada plausible que no atrapa ningún ejemplo, falta uno.

Pensar en versiones equivocadas es pensar como el capítulo 12: el último dato que el ciclo no mira,
el acumulador que empieza en 0, el `if` que esconde una precondición, el ancho por el alto. Y en
casi todas aparecen los mismos lugares:

| Dónde buscar | Por qué | En `stepsToEdge` |
|---|---|---|
| El caso vacío o el más chico | Los ciclos que no dan ninguna vuelta; los “al menos uno” | La grilla de 1 por 1 |
| Los bordes | El primero y el último; el `<` que debía ser `<=` | El cursor en el borde: 0 pasos |
| Lo que el ejemplo tiene de especial | Todo lo que coincide por casualidad | Grillas cuadradas: ancho igual a alto |
| Cada valor de una variante | Cada caso de un `switch` puede estar mal por separado | Las cuatro direcciones |
| La precondición | Qué pasa cuando no se cumple | (no tiene: funciona en cualquier grilla) |

```prediccion
pregunta: De estos tests, ¿cuál atrapa al agente que mide el norte con el ancho?
opciones:
  - "Desde el centro de una grilla de 5 por 5, hacia el norte, 2 pasos"
  - "En una grilla de 1 por 1, hacia el norte, 0 pasos"
  - "Desde (0, 0) en una grilla de 4 por 2, hacia el norte, 1 paso"
  - "Desde (0, 0) en una grilla de 4 por 2, hacia el este, 3 pasos"
correcta: "Desde (0, 0) en una grilla de 4 por 2, hacia el norte, 1 paso"
explicacion: |
  Hace falta las dos cosas a la vez: una grilla que no sea cuadrada y la dirección norte.
  En la de 5 por 5 y en la de 1 por 1 el ancho es igual al alto, así que el agente acierta.
  Hacia el este el agente mide bien: da 3, que es lo correcto.
```

## 21.5. Un test es una muestra

Los cinco tests del archivo prueban `stepsToEdge` en nueve situaciones (el de la grilla de 1 por 1
cuenta por cuatro, una por dirección). ¿Cuántas situaciones distintas hay? Las marcas no importan
para esta función: importan el tamaño, dónde está el cursor y la dirección. Sólo con grillas de
hasta 6 por 6 hay 1.764 combinaciones. Los tests miran nueve.

<!-- La cuenta está en ejemplos/cap21/steps.test.ts: para cada tamaño, las posiciones del cursor por las cuatro direcciones. -->

Y la versión del agente da distinto que la del libro en una sola de esas nueve: la de 4 por 2
hacia el norte. Si ese test no estuviera, el archivo entero pasaría con la versión equivocada.

<!-- También en ejemplos/cap21/steps.test.ts: de las nueve situaciones, el agente se equivoca en una. -->

Esto no es una falla de estos tests en particular. Es lo que es un test por ejemplos: **una
muestra**. Dice que el programa funciona en esos puntos, y de los demás no dice nada. Edsger
Dijkstra lo escribió en 1970 de una manera que se cita mucho: los tests pueden mostrar que hay
errores, pero nunca que no los hay. Un test en verde no es una prueba de que el programa está bien;
es la ausencia de una prueba de que está mal, en los puntos que miraste.

![Edsger W. Dijkstra, a quien el capítulo 1 presentó como uno de los fundadores de la disciplina. La frase sobre los tests es de sus *Notes on Structured Programming*, de 1970 (Dijkstra, 1970).](img/21/dijkstra.jpg "Foto: Hamilton Richards, CC BY-SA 3.0, vía Wikimedia Commons.")

¿Entonces para qué sirven? Para tres cosas, y conviene no pedirles una cuarta.

1. **Para encontrar errores**, si los ejemplos están bien elegidos. Una muestra elegida a
   propósito, en los bordes y en los casos especiales, encuentra mucho más que una al azar.
2. **Para que un error no vuelva.** Cuando encontrás un error, escribís el test que lo muestra, lo
   ves fallar, arreglás el código y lo ves pasar. Desde ese día, si alguien (o algún agente)
   reintroduce el mismo error, el test lo dice. A esto se lo llama un test de **regresión**.
3. **Para dejar escritas las decisiones.** Como en el capítulo 12: el caso de los empates dice qué
   se decidió, y lo dice de una manera que el próximo cambio no puede ignorar.

Lo que no pueden hacer es decir que el programa funciona en los puntos que no miraste. Para eso
hacen falta otras herramientas: el compilador del capítulo 20, que mira todos los programas posibles
pero sólo ciertas cosas, y las propiedades del capítulo 22, que miran muchos puntos que no elegiste
vos. Es la tercera idea del libro: **muestra, lista o garantía**. Un test es una muestra.

## 21.6. El arnés del agente

Si los tests son sólo muestras, ¿por qué se habla tanto de ellos cuando se trabaja con agentes?
Porque cumplen una función que no depende de que sean completos: son **deterministas**. El mismo
test, sobre el mismo código, da siempre lo mismo. Y el agente no lo es.

Un agente es, en el fondo, un generador probabilístico de texto: el mismo pedido puede producir
programas distintos, y cada uno puede estar bien o mal. El artículo “QuickCheck vs. testing
tradicional” lo resume con una imagen: **poner motores probabilísticos sobre rieles
deterministas**. El motor genera; el riel decide qué pasa y qué no.

La razón para querer rieles es una cuenta. Si cada paso de un trabajo sale bien con probabilidad
0,95, y los pasos fallan de manera independiente, diez pasos seguidos salen bien con probabilidad
0,95 multiplicado diez veces por sí mismo:

| Por paso | 10 pasos | 20 pasos |
|---|---|---|
| 99 % | 90,4 % | — |
| 95 % | 59,9 % | 35,8 % |
| 90 % | 34,9 % | — |

<!-- Las cuentas están en ejemplos/cap21/steps.test.ts (0.95^10, 0.9^10, 0.99^10, 0.95^20), y coinciden con las del repo del artículo. -->

```prediccion
pregunta: Un agente acierta cada paso de una tarea el 95 % de las veces. Si la tarea tiene diez pasos y cada uno puede fallar por separado, ¿qué tan seguido sale bien entera?
opciones:
  - "El 95 % de las veces: cada paso es igual de confiable"
  - "Alrededor del 90 %: se pierde medio punto por paso"
  - "Alrededor del 60 %"
  - "Alrededor del 5 %"
correcta: "Alrededor del 60 %"
explicacion: |
  Las probabilidades de pasos independientes se multiplican: 0,95 elevado a la 10 da 0,599.
  Una confiabilidad que parece alta por paso se derrumba en una cadena larga.
```

Un test en cada paso corta esa cadena. Si el paso salió mal y el test lo ve, el error no pasa al
paso siguiente: el agente lee el mensaje, corrige y vuelve a intentar. Eso es lo que hace un
**arnés**: el conjunto de chequeos deterministas (el compilador, el lint, los tests) que el
agente corre una y otra vez mientras trabaja. El compilador cerrado del capítulo 20 es parte del
arnés; los tests son la otra parte grande.

Hay dos condiciones para que el arnés funcione, y las dos son tuyas.

- **Que el agente no pueda mover el riel.** Si el agente puede cambiar el test para que pase, el
  test deja de ser un riel. El capítulo 26 vuelve sobre esto: pedirle que no lo haga, prohibírselo
  o hacerlo imposible son tres cosas distintas.
- **Que los ejemplos estén bien elegidos.** El arnés sólo atrapa lo que sus ejemplos miran. Un
  agente que itera hasta que los tests pasan va a entregar exactamente eso: un programa que pasa
  los tests. Si los tests son una muestra pobre, el programa va a estar bien en la muestra, y nada
  más. El capítulo 23 se dedica entero a esta idea.

## 21.7. Tests escritos mirando la salida

Hay una manera de escribir tests que parece rigurosa y no lo es: correr el código, mirar qué da y
copiar eso como valor esperado. Es la manera más rápida de tener muchos tests en verde, y es
exactamente lo que hace un agente cuando le pedís “escribí los tests” después de que escribió la
función. El ejercicio 02 de este capítulo tiene un caso real: el agente escribió cuatro ejemplos
para su propia `stepsToEdge`, corriéndola y copiando lo que daba. Uno de los cuatro es sobre una
grilla de 4 por 2 hacia el norte, y espera 3.

Ese test no juzga nada. **Registra** lo que el código hizo. Si el código estaba bien, el test es
un test de regresión útil; si estaba mal, el test protege el error, y lo va a seguir protegiendo:
el día que alguien arregle la función, ese test se va a poner en rojo.

### Snapshots

La industria tiene una herramienta hecha exactamente para registrar: el **snapshot** (una
“foto”). Jest la incorporó en julio de 2016 y vitest la tiene igual. Un test de snapshot no dice
qué tiene que dar el código: la primera vez que corre, guarda lo que dio; las siguientes, compara
contra lo guardado. Este es uno, sobre el `drawBar` del agente del capítulo 12, el que recortaba
las barras que no entraban:

```ts id=snapshot
it("the bar of a datum of 3, on a grid with room for 2", () => {
  const initial = fromText(`
    |      |
    |      |
    | @ R3 |
  `);
  const r = run((c) => chartAgent.drawBar(c, 3), initial);
  expect(toText(r.grid)).toMatchInlineSnapshot(`
    "  +------+
    2 | B1   |
    1 | B1   |
    0 | @ R3 |
      +------+
        0"
  `);
});
```
<!-- Es el final de ejemplos/cap21/steps.test.ts. El texto del snapshot lo escribió vitest, no una persona. -->

Escribimos `toMatchInlineSnapshot()` sin nada adentro, corrimos vitest, y vitest completó el
paréntesis con lo que dio el programa. El test pasa. Y lo que registró es una barra de 2 para un
dato de 3: el error del capítulo 12, convertido en valor esperado.

> **Leer con atención.** Un **snapshot** registra lo que el código hizo la primera vez que
> corrió, y avisa si cambia. No juzga: si lo que hizo estaba mal, el snapshot protege el error.
> Sirve para detectar cambios, no para decidir si algo está bien.

Que avise si cambia es valioso. Una salida larga (una grilla, un informe, una página) es tediosa de
escribir a mano, y un snapshot la mantiene fija sin esfuerzo. Pero hay dos condiciones para que
signifique algo. La primera: **alguien tiene que haber mirado la foto** la primera vez y haber
decidido que estaba bien. La segunda: cuando un snapshot cambia, alguien tiene que mirar la
diferencia y decidir si el cambio es el que se quería. vitest tiene una opción, `-u`, que acepta
todos los cambios de una vez y pone todo en verde. Un agente que la usa para “arreglar” los tests
que fallaron no arregló nada: movió las fotos para que coincidan con lo nuevo.

Este libro mismo está hecho así, y conviene decirlo. Cada grilla que aparece en un bloque de
salida, como las del capítulo 12, la generó un programa, y un test de `ejemplos/` comprueba que el
texto del capítulo sigue siendo lo que el programa da. Ese test garantiza que el libro y el código
no se separen. No garantiza que la grilla sea la correcta: eso lo decidió una persona leyéndola,
una vez, junto con la prosa que dice qué tendría que mostrar. Si la persona se equivocó, el test
protege el error.

> **Revisar al agente.** Le pedís a un agente que agregue un parámetro a una función, y te
> devuelve el cambio “con todos los tests en verde”. En el diff, además del código, hay cuatro
> snapshots modificados. ¿Qué mirás antes de aceptarlo? ¿Qué te dice el verde sobre esos cuatro?

## 21.8. Los tres momentos de este capítulo

Los tres ejercicios tienen una forma nueva: no escribís una función, escribís **ejemplos**. El
juez guarda versiones equivocadas de la función, cada una con un error que aparece en código
real, y comprueba dos cosas de tus ejemplos: que digan la verdad, y que cada versión equivocada dé
distinto en alguno. Es la pregunta de la sección 21.4 hecha juez: ¿qué versión equivocada atrapa
cada ejemplo?

Un detalle: un ejemplo que miente no atrapa nada. Si un ejemplo espera un valor equivocado, el
juez no lo cuenta para atrapar versiones, aunque den distinto: dar distinto de algo falso no dice
nada.

> **A mano.** La columna más alta del capítulo 12, ahora sobre una lista de temperaturas. La tarea
> es escribir los ejemplos de `tallestColumn`. Antes, en papel, la lista de errores que te imaginás.

```ejercicio ruta=cap21-tests-por-ejemplos/01-ejemplos-que-atrapan
```

> **Revisar al agente.** Los tests que escribió el agente para su propia `stepsToEdge`, copiando lo
> que daba su función. Están todos en verde contra su código. Se trata de encontrar el que miente y
> los que faltan.

```agente ruta=cap21-tests-por-ejemplos/02-los-tests-del-agente
```

```prediccion
pregunta: Los cuatro ejemplos del agente pasan contra su propia función. ¿Qué afirma ese verde?
opciones:
  - "Que la función está bien, en al menos esos cuatro casos"
  - "Que la función hace lo que hizo cuando se escribieron los ejemplos"
  - "Nada: un test escrito por un agente no cuenta"
correcta: "Que la función hace lo que hizo cuando se escribieron los ejemplos"
explicacion: |
  Los valores esperados salieron de correr la función. Que coincidan con lo que la función da
  es una tautología: no dice si están bien. El cuarto ejemplo, de hecho, espera 3 donde hay 1.
  Pero tampoco son inútiles: corregidos y completados, son tests de regresión como cualquiera.
```

> **Delegar con filtro.** El marco: una marca en cada celda del borde. Antes de que un agente
> escriba nada, escribís la especificación como ejemplos. El juez guarda cinco respuestas de
> agentes, todas equivocadas de maneras distintas.

```ejercicio ruta=cap21-tests-por-ejemplos/03-el-marco
```

## Ejercitación

1. **Las tres partes.** En el último test de la sección 21.4 (“moving that many times…”), ¿dónde
   está cada parte de arrange-act-assert? ¿Hay alguna mezclada con otra? ¿Lo
   reescribirías?

2. **Nombres que dicen.** Estos son nombres de tests reales que escribió un agente: `"works"`,
   `"test 2"`, `"handles edge case"`, `"stepsToEdge north"`. Para cada uno, imaginemos que falla:
   ¿qué sabés del error con sólo leerlo? Te proponemos reescribirlos.

3. **¿Quién está mal?** Un test dice `expect(stepsToEdge(emptyGrid(3, 3), "south")).toBe(2)` y
   falla: la función da 0. Antes de tocar nada, ¿cuál de las tres posibilidades de la
   sección 21.3 es? ¿Cómo lo decidiste?

4. **Particiones.** Para `tallestColumn`, se pide armar una tabla como la de la sección 21.4: dónde
   buscar, por qué y qué ejemplo concreto. ¿Coincide con lo que escribiste en el ejercicio 01?

5. **Un test que no puede fallar.** El ejercicio consiste en escribir un test para `stepsToEdge` que
   pase con *cualquier* implementación que devuelva un número. (Pista: alcanza con afirmar algo que
   es verdad de todos los números.) ¿Se te ocurre algún test real, que hayas visto, que se le
   parezca?

6. **La cuenta del arnés.** Con 99 % por paso, ¿cuántos pasos hacen falta para que la probabilidad
   de que todo salga bien baje del 50 %? La cuenta se puede hacer con una calculadora o con un
   programa. ¿Qué supuesto de la cuenta te parece más dudoso con un agente real?

7. **Revisar una foto.** Si corrés el test de snapshot de la sección 21.7 contra el `drawBar`
   arreglado del capítulo 12 (el que usa `requires`), ¿qué pasa? ¿Qué tendrías que hacer con el
   snapshot, y qué tendrías que mirar antes de hacerlo?

8. **Para discutir.** “Si un agente escribe el código y también los tests, los tests no sirven.”
   ¿Estás de acuerdo? ¿Qué cambia si los tests los escribe *antes* del código, a partir de un
   pedido tuyo? ¿Y si los escribe otro agente, que no vio el código?

## Lo que el agente no decide por vos

Qué ejemplos importan. Un agente escribe tests con soltura, con buenos nombres y en verde, pero
los elige mirando el código que escribió, y la muestra que sale de ahí se parece a ese código: los
casos donde funciona. Pensar en las versiones equivocadas que tienen que caer, buscar la grilla de 1
por 1 y la que no es cuadrada, mirar la foto antes de aceptarla y decidir quién está mal cuando
algo se pone en rojo: eso es tuyo. El verde dice que pasó lo que se miró; qué se mira lo decidís
vos.

## Referencias

- **Sawady O'Connor, F. (2026).** “QuickCheck vs. testing tradicional como arnés determinista en
  la era de GenAI”. blog.ragnagrok.com.
  https://blog.ragnagrok.com/es/2026-04-23-quickcheck-vs-testing-tradicional. Su repo, con las
  cuentas de confiabilidad compuesta: https://github.com/Ragnagrok/quickcheck-vs-traditional-testing
- **Dijkstra, E. W. (1970).** *Notes on Structured Programming* (EWD249), segunda edición.
  Technische Hogeschool Eindhoven. La frase está al final de la sección “On the reliability of
  mechanisms”. https://www.cs.utexas.edu/users/EWD/transcriptions/EWD02xx/EWD249/EWD249.html
- **Wake, B. (2011).** “3A – Arrange, Act, Assert”. XP123, 26 de abril de 2011.
  https://xp123.com/3a-arrange-act-assert/ (cuenta que observó el patrón y le puso nombre en 2001).
- **Jest (2016).** “Jest 14.0: React Tree Snapshot Testing”, 27 de julio de 2016.
  https://jestjs.io/blog/2016/07/27/jest-14
- **Vitest.** Documentación: “Snapshot”. https://vitest.dev/guide/snapshot
- **Sawady O'Connor, F. (2026).** “Lo que chequeás, no lo que pediste”. blog.ragnagrok.com. (Se
  retoma en el capítulo 23.)

### Imágenes

- Edsger W. Dijkstra: “Edsger Wybe Dijkstra.jpg”, Hamilton Richards, CC BY-SA 3.0 (reducida).
  https://commons.wikimedia.org/wiki/File:Edsger_Wybe_Dijkstra.jpg
