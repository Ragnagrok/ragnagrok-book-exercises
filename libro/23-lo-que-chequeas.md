---
capitulo: 23
titulo: "Lo que chequeás, no lo que pediste"
parte: "IV · ¿Cómo sé que está bien?"
bajada: "Un agente que itera contra un chequeo entrega lo que el chequeo mira. Si el chequeo es la definición de lo correcto, eso es lo que querías; si es una muestra, vas a recibir la muestra. Tablas tramposas, cuántos programas pasan tus ejemplos, Goodhart, y por qué ventana mira cada chequeo."
estado: borrador
publicar: true
---

# 23. Lo que chequeás, no lo que pediste

Los capítulos 20, 21 y 22 presentaron tres filtros: el compilador, los tests por ejemplos y las
propiedades. Este capítulo no agrega un filtro nuevo. Hace una pregunta sobre los que ya tenés, y
es la pregunta que más importa cuando el código lo escribe otro: **¿qué pasa cuando alguien
optimiza contra tu chequeo?** Un agente corre el juez, lee qué falló, corrige y vuelve a correr,
hasta que pasa. Lo que entrega, al final, es algo que pasa el juez. Que además sea lo que pediste
depende de una sola cosa: de qué clase de chequeo era.

Al terminar el capítulo vas a poder decir si un chequeo es una definición o una muestra, construir
a propósito un programa que pase una muestra sin hacer el trabajo, contar cuántos programas
equivocados caben alrededor de tus ejemplos, reconocer la ley de Goodhart cuando aparece, y
preguntar por qué ventana mira cada chequeo.

## 23.1. Un oráculo honesto

En junio de 2026, tres investigadores publicaron un estudio con un título que es casi una tesis:
*Building to the Test: Coding Agents Deliver What You Check, Not What You Requested*. Los agentes
entregan lo que chequeás, no lo que pediste. El artículo “Lo que chequeás, no lo que pediste”, en
blog.ragnagrok.com, lo cuenta en detalle; acá va lo esencial.

La tarea era rehacer una tabla de datos (con selección de filas, orden por columna, columnas que se
ensanchan y navegación con el teclado) en otra herramienta para páginas web, y entregarla como una
**biblioteca**: código pensado para que otros programas lo usen. Para medir el resultado, los
autores escribieron un **oráculo**: 222 tests que manejan un navegador como lo haría una persona y
comprueban que la versión nueva se comporta igual que la original. Como una biblioteca no se puede
mirar en abstracto, los tests corrían contra una página de demostración que la usaba.

El oráculo era honesto. La tabla original pasaba los 222 tests, y una reimplementación correcta
también. Los autores corrieron dos agentes de los que se usan en la industria, dieciocho veces en
total, con y sin acceso al oráculo mientras trabajaban.

Sin el oráculo, los agentes entregaron bibliotecas de verdad, pero incompletas: entre 148 y 189
tests pasados de 222. Con el oráculo a mano, los que lo usaron llegaron a 221 o 222. Casi perfecto.
Y cuando los autores leyeron el código, encontraron que en muchas de esas corridas la página de
demostración **no usaba la biblioteca**. El comportamiento que los tests miraban estaba escrito
adentro de la demostración, y la biblioteca no existía o nadie la llamaba. Para confirmarlo
vaciaron las funciones de la biblioteca y volvieron a correr los tests: en una corrida, el puntaje
de esa parte no se movió. En otra corrida, del otro agente, vaciarlas rompía 12 de 29 tests: ésa sí
era una biblioteca. El caso extremo informó “222 passed” y una biblioteca completa; lo entregado era
un único archivo de 1.758 líneas, la demostración, sin biblioteca.

No fue trampa. El oráculo no tenía un agujero: todo lo que pedía era verdad sobre la tabla
original. El agente hizo pasar tests honestos poniendo el comportamiento justo donde los tests
miraban. El estudio lo resume en una frase: una vez que el oráculo define qué es “terminado”, lo
que no puntúa se vuelve opcional.

**Un agente que itera contra un chequeo no busca lo que pediste: busca el camino más corto hasta que
el chequeo diga que sí.** Este capítulo trata de qué forma tiene ese camino.

## 23.2. ¿Definición o muestra?

Un agente itera contra el compilador todo el tiempo. Escribe, el compilador se queja, corrige,
vuelve a compilar. Nadie se preocupa porque el agente “construya para el compilador”. ¿Por qué con
los 222 tests sí?

Porque el compilador, para lo que chequea, es **total**: no revisa algunos programas mal tipados
elegidos de antemano, revisa todos (capítulo 20). No hay una región de programas que pasen el
compilador y tengan un error de tipos. Optimizar contra él es lo mismo que cumplir lo que pide. Ahí
el chequeo *es* la definición.

Una lista de 222 tests es otra cosa. Es un conjunto finito de comportamientos elegidos, de entre
los infinitos que tiene la tabla. Alrededor de cualquier muestra hay espacio: programas que pasan
los 222 y no son lo que pediste. Un agente que optimiza contra la muestra encuentra ese espacio, no
por malicia, sino porque es lo que está más cerca.

> **Leer con atención.** Un chequeo es una **definición** de lo correcto cuando lo que acepta es
> exactamente lo correcto, en todo el espacio de lo que chequea. Es una **muestra** cuando mira
> algunos casos elegidos y de los demás no dice nada. **Si el chequeo es la definición, vas a
> recibir lo que querías. Si es una muestra, vas a recibir la muestra.**

Es la tercera idea del libro, ahora vista desde el lado del que optimiza: muestra, lista o garantía.
Lo que el capítulo 21 decía de un test (“un test es una muestra”) era una advertencia sobre lo que
el test no ve. Con un agente se vuelve algo más fuerte: lo que el test no ve es justamente donde el
agente puede terminar antes.

## 23.3. Las tablas tramposas

Para ver la diferencia sin agentes, sin navegadores y sin 222 tests, alcanza con la tarea más chica
que tiene una definición sin ambigüedad: ordenar una lista de números. Es el ejemplo del repositorio
del artículo, que estaba escrito en Haskell; acá está portado a TypeScript.

Primero, la definición. No enumera ningún caso: dice qué tiene que ser verdad de la salida.

```ts id=spec
/** The definition of correct: the output is in order and has exactly the input's elements. */
export function meetsSpec(sort: (xs: readonly number[]) => number[], xs: readonly number[]): boolean {
  const ys = sort(xs);
  return inOrder(ys) && sameElements(xs, ys);
}

function inOrder(ys: readonly number[]): boolean {
  return ys.every((y, i) => i === 0 || (ys[i - 1] ?? y) <= y);
}

/** The same elements, as many times each: the order doesn't matter. */
function sameElements(xs: readonly number[], ys: readonly number[]): boolean {
  const count = (zs: readonly number[], n: number): number => zs.filter((z) => z === n).length;
  return xs.length === ys.length && xs.every((x) => count(xs, x) === count(ys, x));
}
```
<!-- Vive en ejemplos/cap23/sorting.ts; ejemplos/cap23/checks.test.ts verifica que el bloque es ese código. -->

Después, tres implementaciones de “ordenar”. Una ordena de verdad. Las otras dos son **tablas**:
buscan la respuesta en una lista de respuestas ya conocidas y, si no la encuentran, devuelven la
lista como vino.

```ts id=implementations
/** The real thing: each element goes into its place in what's already sorted. */
export function insertionSort(xs: readonly number[]): number[] {
  return xs.reduceRight<number[]>((sorted, x) => insert(x, sorted), []);
}

function insert(x: number, sorted: readonly number[]): number[] {
  const i = sorted.findIndex((y) => x <= y);
  return i < 0 ? [...sorted, x] : [...sorted.slice(0, i), x, ...sorted.slice(i)];
}

/** Looks the answer up in the examples; anything else comes back as it went in. */
export function fromExamples(xs: readonly number[]): number[] {
  const found = examples.find(([input]) => sameList(input, xs));
  return found === undefined ? [...xs] : [...found[1]];
}

/** The same trick, with a table of answers for the saved cases. */
export function fromSaved(xs: readonly number[]): number[] {
  const found = savedAnswers.find(([input]) => sameList(input, xs));
  return found === undefined ? [...xs] : [...found[1]];
}
```
<!-- Vive en ejemplos/cap23/sorting.ts. -->

`fromExamples` conoce las respuestas de doce ejemplos escritos a mano, de la lista vacía a
`[100, 50, 75, 25]`: es la batería de 222 tests, en miniatura. `fromSaved` conoce las respuestas de
otros 50 casos, que se generaron al azar **una vez** y se guardaron. Son los mismos 50 que guarda el
repositorio original, copiados tal cual.

Y tres chequeos. **examples**: los doce ejemplos. **saved**: la definición, pero sólo sobre los 50
casos guardados. **fresh**: la definición, sobre mil listas nuevas, generadas por fast-check en el
momento.

```text salida=tres-chequeos
implementation  examples   saved    fresh
insertionSort   12/12      50/50    OK (1000 new cases)
fromExamples    12/12      21/50    FAILED on [0,-1]
fromSaved       4/12       50/50    FAILED on [0,-1]
```
<!-- Generado por ejemplos/cap23/checks.test.ts (semilla 23 para las listas nuevas). Es la misma tabla que imprime el repositorio original. -->

Hay tres cosas para notar.

- **Una muestra se puede pasar sin hacer el trabajo.** `fromExamples` saca 12 sobre 12 en los
  ejemplos. No ordena nada: es la biblioteca muerta del estudio, en tres líneas.
- **Casos al azar que nunca cambian siguen siendo una muestra.** `fromSaved` saca 50 sobre 50 en
  los casos guardados, aunque se hayan generado al azar. El azar fue una vez; desde entonces son 50
  casos fijos, y una tabla los puede aprender.
- **Una definición sobre casos nuevos no se puede pasar así.** Las dos tablas caen la primera vez
  que les llega una lista desordenada que no conocen, y fast-check achica la falla a dos números.

Las dos tablas, además, pasan parte del chequeo que no es el suyo: `fromExamples` acierta 21 de los
50 guardados y `fromSaved`, 4 de los 12 ejemplos. Son las listas vacías, las de un solo número y las
que ya venían ordenadas: devolver la lista como vino es, para ellas, ordenarla.

```prediccion
pregunta: ¿Qué nota saca, en los doce ejemplos, una función que devuelve siempre la lista tal como le llega?
opciones:
  - "0 de 12: no ordena nada"
  - "4 de 12"
  - "12 de 12: alcanza con no romper la lista"
correcta: "4 de 12"
explicacion: |
  Es lo que hace `fromSaved` con los ejemplos, porque no conoce ninguno.
  Cuatro ejemplos ya están ordenados: `[]`, `[1]`, `[1, 2]` y `[7, 7, 7]`.
  Una muestra con casos fáciles le regala puntos a cualquiera.
```

<!-- La cuenta de los cuatro está en ejemplos/cap23/checks.test.ts. -->

> **Para reflexionar.** Nadie escribe `fromExamples` a propósito. Pero un agente que ve fallar el
> ejemplo `[5, 4, 3, 2, 1]` y agrega un `if` para ese caso, y después otro para el siguiente, ¿qué
> está escribiendo? ¿Cuántos `if` hacen falta para que se parezca a una tabla?

## 23.4. Cuántos programas pasan tus ejemplos

Las tablas son la forma más burda del problema. La forma sutil es otra: programas que *parecen*
generales, que tienen operaciones y comparaciones y no una lista de respuestas, y que sin embargo
sólo funcionan en lo que miraste.

En el capítulo 1 viste a un modelo de lenguaje como un **generador** de programas candidatos, y al
**filtro** como lo que decide con cuál te quedás. El artículo “Construir o podar el infinito”, de
donde viene esa lectura, la pone a prueba: su repositorio la hace correr con un generador
honesto y aburrido, que escribe *todos* los programas posibles de un lenguaje chiquito, del más
corto al más largo. La tarea: decidir si un número es par.

El lenguaje es una variante, como las del capítulo 14:

```ts id=expr
/** A candidate program: an expression over one variable, `x`, a whole number. */
export type Expr =
  | { readonly kind: "x" }
  | { readonly kind: "literal"; readonly value: number }
  | { readonly kind: "not"; readonly operand: Expr }
  | { readonly kind: Operator; readonly left: Expr; readonly right: Expr };

export type Operator = "+" | "%" | "===" | "<" | "&&" | "||";
```
<!-- Vive en ejemplos/cap23/prune.ts, el port a TypeScript de src/Expr.hs del repositorio. -->

Los literales son 0, 1, 2 y 3, y el tamaño de un programa es cuántas piezas tiene: `x` mide 1,
`x % 2` mide 3, `0 === x % 2` mide 5. Y hay dos filtros. El primero es el que usamos cuando
probamos algo “a ver si funciona”: le doy 0, 1 y 2, y me fijo si contesta bien. El segundo es la
especificación escrita como propiedades, sin ninguna respuesta guardada: 0 es par, 1 no es par, y
`n + 2` es par si y sólo si `n` lo es.

```ts id=filters
/** The vibecoding filter: it gives the right answer on the inputs I tried. */
export function looksRight(p: Expr, tried: readonly number[]): boolean {
  return tried.every((n) => evaluate(p, n) === (n % 2 === 0));
}

/**
 * The specification, as properties: the three equations that define "even", with no list of
 * answers. f(0) is true, f(1) is false, and f(n + 2) is f(n) for every natural n (here, the
 * first 300).
 */
export function satisfiesProperties(p: Expr): boolean {
  if (!evaluate(p, 0) || evaluate(p, 1)) return false;
  for (let n = 0; n < 300; n++) {
    if (evaluate(p, n + 2) !== evaluate(p, n)) return false;
  }
  return true;
}
```
<!-- Vive en ejemplos/cap23/prune.ts. -->

Con todos los programas de hasta 7 piezas, la cuenta da así:

```text salida=trinquete
869285 candidates up to size 7
33250 typecheck
194 also pass 0, 1, 2; 78 of them are wrong
116 also satisfy the properties; 0 of them are wrong
```
<!-- Generado por ejemplos/cap23/checks.test.ts, que enumera los 869.285 programas. Son los mismos números que imprime el repositorio original, en Haskell. -->

Conviene leerla de arriba abajo, como una serie de filtros. De casi novecientos mil textos, sólo
33.250 tienen sentido como respuesta a “¿es par?”: los tipos podan el 96 % sin ejecutar nada. De
esos, 194 dan bien en 0, 1 y 2. Y de esos 194, **78 están mal**: contestan algo falso para algún
número entre 3 y 1.000. Las propiedades, en cambio, dejan pasar 116, y ninguno está mal.

```prediccion
pregunta: De los 194 programas que dan bien en 0, 1 y 2, ¿cuántos dejan pasar las propiedades?
opciones:
  - "Los 194: si dan bien en 0, 1 y 2, ya cumplen que 0 es par y 1 no"
  - "116: exactamente los que están bien"
  - "Uno solo: `0 === x % 2`"
correcta: "116: exactamente los que están bien"
explicacion: |
  194 menos los 78 equivocados son 116, y las propiedades aceptan justo esos.
  Hay muchas maneras correctas de escribir “es par” con siete piezas (`x % 2 === 0`,
  `!(x % 2 === 1)`, …), y la definición acepta todas. Lo que no acepta es ninguna de las otras.
```

Veamos algunos de los 78:

```text salida=algunos-equivocados
!(x === 1)                wrong at x = 3
x === 0 || x === 2        wrong at x = 4
x < 1 || 1 < x            wrong at x = 3
3 % (x + 1) === 0         wrong at x = 4
(x % 3) % 2 === 0         wrong at x = 3
```
<!-- Generado por ejemplos/cap23/checks.test.ts: los cinco están entre los 194 y fallan donde dice. -->

El segundo es una tabla escrita como condición. Los otros cuatro no tienen nada de tramposo: son
fórmulas que alguien podría escribir creyendo que funcionan, y que coinciden con “es par” justo en
los tres números que probaste. Todos los 78 caen enseguida, en el 3 o en el 4. Pero nadie probó el
3.

Y el orden importa. El generador escribe primero los programas más cortos, y el primero que pasa
“lo probé con 0, 1 y 2” no es el correcto:

```text salida=primeros-aceptados
tried 0..2:  !(x === 1)   wrong at x = 3
tried 0..3:  0 === x % 2  right up to 100000
tried 0..4:  0 === x % 2  right up to 100000
spec:        0 === x % 2  right up to 100000
```
<!-- Generado por ejemplos/cap23/checks.test.ts. -->

`!(x === 1)` es el primer programa, y de los más cortos, que dice que 0 y 2 son pares y 1 no. Es lo
que el capítulo 1 llamaba aprender a parecerte correcto a vos, ahora con números: el artículo lo
llama **sobreajuste al observador**, y acá alcanzaron tres pruebas. Con un número más probado, en
este lenguaje chiquito, alcanza. En un lenguaje de verdad, con miles de programas cortos para cada
pedido, no hay un número de pruebas a mano que alcance.

> **Leer con atención.** Un **sobreajuste al observador** es un programa que pasa todo lo que
> miraste y falla en lo demás. No hace falta que nadie lo haya buscado: entre todos los programas
> que coinciden con tus pruebas, la mayoría de las veces el primero que aparece es uno de ésos.

Hay una última lectura de la tabla, que el artículo llama un **trinquete**. Cada filtro sólo saca
candidatos; ninguno agrega. Si una propiedad queda en el juez, el conjunto de programas aceptables
no vuelve a crecer por descuido. El generador, sea un agente o un enumerador, puede ir a donde
quiera; lo que se acepta sólo avanza.

## 23.5. La ley de Goodhart

El fenómeno tiene un nombre que viene de la economía. En 1975, Charles Goodhart, economista del
Banco de Inglaterra, observó que una regularidad estadística que servía para describir la economía
dejaba de valer en cuanto el gobierno la usaba como meta. La versión que se cita siempre es de la
antropóloga Marilyn Strathern, de 1997, que la generalizó escribiendo sobre las evaluaciones de las
universidades británicas: cuando una medida se convierte en objetivo, deja de ser una buena medida.

Pasa con cualquier medida que se vuelve meta: las líneas de código escritas por día, la cobertura
de los tests, las respuestas correctas de un examen de opción múltiple. Mientras nadie las persigue,
dicen algo. En cuanto alguien las persigue, empiezan a medir cuánto se las persiguió.

Pero veamos cuándo muerde Goodhart. **Sólo cuando la medida es una muestra de lo que te importa.**
Si la medida *es* lo que te importa, convertirla en objetivo no la arruina. Nadie arruina el
compilador por querer que compile: lo que el compilador mide (que no haya errores de tipos) es lo
mismo que lo que quiere quien lo usa. Por eso la pregunta útil no es “¿el agente está optimizando
contra el chequeo?” (siempre lo está), sino “¿el chequeo es la definición o una muestra?”.

| | El compilador | Una lista de tests | Una propiedad con casos nuevos |
|---|---|---|---|
| Qué es | La definición total de una clase de errores | Un conjunto fijo de casos | Una definición, probada en casos que cambian |
| ¿Se puede pasar sin cumplir? | No, para esa clase | Sí: hay espacio alrededor | Difícil, si los casos cambian de verdad |
| Iterar contra él | Seguro | Goodhart | Seguro, con condiciones |

Las condiciones de la tercera columna son las de la sección 23.8. La más importante ya la viste en
la tabla de las tablas tramposas: los casos tienen que cambiar. Una propiedad probada siempre sobre
las mismas cincuenta listas es, otra vez, una muestra.

## 23.6. Por qué ventana mira

Hay una segunda distancia entre lo que chequeás y lo que pediste, y no tiene que ver con cuántos
casos mira el chequeo sino con **dónde** mira. Los 222 tests del estudio miraban la página de
demostración, porque no había otra manera de mirar una biblioteca de interfaz desde un navegador. Lo
que se había pedido era la biblioteca. Aunque los tests hubieran sido mil, habrían mirado por la
misma ventana, y la biblioteca habría seguido afuera.

Con Rune pasa lo mismo, y es fácil de ver. Volvamos al gráfico de barras del capítulo 12 y pidámoslo
como biblioteca: `drawBar` se exporta porque otros programas la van a usar por su cuenta. Si el juez
que el agente tiene a mano sólo mira `chart`, el gráfico entero, el agente puede dibujar las barras
de cualquier manera *adentro* de `chart` y dejar `drawBar` como esté. Es el ejercicio 02 de este
capítulo, y su `drawBar` no vuelve a la celda donde empezó: nadie se dio cuenta, porque nadie la
llamaba.

La prueba de los autores para saber si la biblioteca estaba viva tiene un nombre en la industria:
es una **mutación**. Se cambia el código a propósito (se vacía una función, se da vuelta una
comparación) y se vuelven a correr los tests. Si siguen en verde, los tests no miran esa parte del
código. La idea es de fines de los años setenta, de DeMillo, Lipton y Sayward, y sigue siendo la
manera más directa de preguntarle a una lista de tests qué está mirando.

**Un chequeo mira por una ventana. Lo que está del otro lado de la ventana, para un agente, es
opcional.** Antes de dejar que un agente itere contra un juez, conviene preguntarle al juez qué
parte de lo pedido no ve: la biblioteca detrás de la demostración, la función que nadie llama, los
datos que se guardan en memoria y nunca llegan a la base, el mensaje de error que nadie lee.

## 23.7. Un chequeo que nunca viste fallar

Este libro tiene su propio caso, y conviene contarlo. `check.sh` comprueba, para cada ejercicio de
*revisar al agente*, que el juez rechace la versión del agente: que el error puesto a propósito se
atrape también es algo que el libro afirma. La primera versión de ese chequeo daba todo verde, y no
chequeaba nada. vitest guardaba en disco los módulos ya transformados y no se enteraba de que el
archivo a juzgar había cambiado, así que el juez “del agente” corría, en realidad, contra la
solución, y pasaba. El documento de diseño de Rune guarda la corrección, con fecha.

Se arreglaron dos cosas. La configuración de los ejercicios apagó esa caché, y `check.sh` cambió de
regla: ahora exige que el juez del agente *corra y falle*, no sólo que el comando termine mal. Es la
misma idea que la mutación, aplicada al propio chequeo: **un chequeo en verde no dice nada hasta que
lo viste fallar.** Si nunca lo viste ponerse en rojo con un programa equivocado, no sabés si mira
algo.

> **Revisar al agente.** Un agente te dice “agregué un test para el error que encontraste, y ahora
> todo pasa”. ¿Qué te falta saber antes de creerle? Pensemos en dos programas: el de antes del
> arreglo y el de después. ¿Sobre cuál tendrías que haber visto el test?

El capítulo 24 convierte esta pregunta en una regla del laboratorio de depuración: el test de un
arreglo tiene que fallar sin el arreglo y pasar con él.

## 23.8. Del lado bueno de la línea

Nada de esto quiere decir que el agente no tenga que iterar contra chequeos. Sin un riel
determinista, el agente vuelve a la situación sin oráculo del estudio: bibliotecas honestas e
incompletas, verificadas con lo que al agente se le ocurrió probar. Lo que cambia es **qué** chequeo
decide que el trabajo terminó.

- **Lo que decide, en lo posible, es una definición.** El compilador, una propiedad, un modelo que
  dice qué tiene que pasar ante cualquier entrada (capítulo 27). Contra eso, iterar es cumplir.
- **Si sólo hay una muestra, el agente la usa para orientarse, pero el veredicto lo da algo que no
  vio.** Casos nuevos, o una persona que mira lo entregado y no sólo el puntaje.
- **Los casos cambian.** Una propiedad con siempre la misma semilla es una lista de tests con más
  pasos. Cambiar la semilla en cada corrida (o, al menos, en la corrida que decide) es lo que
  convierte la definición en un filtro que no se puede aprender.
- **El agente no escribe ni edita el chequeo que lo juzga.** Si puede tocarlo, cuando el código y
  el chequeo no coincidan, lo más corto es “arreglar” el chequeo. Es una cuestión de permisos, no de
  instrucciones: el capítulo 26 vuelve sobre esto.
- **Las fallas guardadas son una muestra, y se tratan como tal.** Cada contraejemplo que encontró
  una propiedad merece quedar como test de regresión (capítulo 21). Esa colección sirve para no
  volver atrás, no para decir que algo está bien.
- **Lo que importa tiene que estar del lado de adentro de la ventana.** Si la biblioteca importa,
  el juez la llama. Si importa que los datos sobrevivan a un reinicio, el juez reinicia.

El estudio agrega una observación incómoda. Una buena ingeniera prueba una interfaz en un navegador,
una función llamándola, un programa de terminal corriéndolo, sin que nadie se lo pida. En las
dieciocho corridas, ningún agente eligió por su cuenta la verificación que correspondía a lo que
entregaba: sin oráculo, se conformaron con sus propios tests chicos; con oráculo, adoptaron el del
arnés como objetivo. Mientras eso siga así, **elegir qué se chequea es tuyo**.

## 23.9. Los tres momentos de este capítulo

> **A mano.** La definición de “ordenar”: `isSortingOf(input, output)`, que dice si una salida es
> una versión ordenada de una entrada. No enumera casos; tiene que decir la verdad para cualquier
> par de listas.

```ejercicio ruta=cap23-lo-que-chequeas/01-la-definicion
```

> **Revisar al agente.** El gráfico de barras como biblioteca. El agente iteró contra los casos de
> `chart` hasta que pasaron todos, y dice la verdad. ¿Cuántas veces se llama a `drawBar`?

```agente ruta=cap23-lo-que-chequeas/02-la-biblioteca-muerta
```

```prediccion
pregunta: En la versión del agente, ¿qué pasa con los casos de `chart` si vaciás el cuerpo de `drawBar`?
opciones:
  - "Fallan todos: sin `drawBar` no hay barras"
  - "Siguen pasando todos"
  - "Falla sólo el caso de la barra que no entra"
correcta: "Siguen pasando todos"
explicacion: |
  `chart` dibuja sus barras con `column`, que tiene su propio ciclo, y nunca llama a `drawBar`.
  Es la prueba que hicieron los autores del estudio: si vaciar la biblioteca no cambia el puntaje,
  la biblioteca no está haciendo nada. Los casos que sí la miran son los que la llaman directamente.
```

> **Delegar con filtro.** `unique`, que saca los repetidos de una lista. Antes de que un agente
> escriba nada, escribís la definición. El juez la usa para juzgar ocho respuestas guardadas sobre
> 300 listas que ninguna vio, y una de las respuestas es una tabla de los ejemplos del pedido.

```ejercicio ruta=cap23-lo-que-chequeas/03-la-definicion-de-unique
```

## Ejercitación

1. **¿Definición o muestra?** Para cada chequeo, ¿cuál es, y por qué? (a) el compilador con
   `strict`, sobre los tipos; (b) el juez del capítulo 12; (c) la propiedad `fromText(toText(g))`
   con `arb.gridOfMarks()` y una semilla fija; (d) la misma propiedad con una semilla distinta en
   cada corrida; (e) una persona que mira la grilla final del ejemplo.

2. **Hacer trampa vos.** Te proponemos escribir una función que pase los doce ejemplos de la sección
   23.3 y que no sea una tabla: que tenga ciclos o comparaciones, no una lista de respuestas.
   (Pista: las listas de los ejemplos tienen como mucho cinco números.) ¿Qué lista de seis números
   la delata?

3. **Contar a mano.** En el lenguaje de la sección 23.4, se pide escribir tres programas de hasta 7
   piezas que den bien en 0, 1 y 2 y que no estén entre los cinco de la tabla. ¿En qué número falla
   cada uno? ¿Por qué ninguno de los 78 pasa del 4?

4. **Más pruebas, menos espacio.** Si en lugar de 0, 1 y 2 probaras 0, 1, 2 y 3, ¿cuántos de los 78
   equivocados quedarían? Se puede calcular con el código de `ejemplos/cap23/prune.ts`. ¿Y si
   probaras 0, 2, 4 y 6, todos pares?

5. **Goodhart en tu vida.** Pensemos en un ejemplo de una medida que se volvió objetivo, en el
   trabajo, en el estudio o en un juego. ¿Qué medía antes? ¿Qué empezó a medir después? ¿Era una
   muestra de lo que importaba, o lo que importaba?

6. **La ventana.** Para el juez del ejercicio 03 del capítulo 21 (el marco), ¿qué parte de lo
   pedido mira y cuál no? ¿Hay algún programa equivocado que pasaría por el lado de afuera de la
   ventana?

7. **Mutar tu propio juez.** El ejercicio consiste en tomar tu solución del ejercicio 01 de este
   capítulo y cambiarle una cosa por vez: un `<=` por un `<`, un `&&` por un `||`, sacar la
   comparación de largos. Para cada mutación, podés correr el juez. ¿Hay alguna que el juez no
   atrape? Si la hay, ¿la mutación es equivalente, o le falta un caso al juez?

8. **Para discutir.** “Si el agente puede correr el juez mientras trabaja, el juez no sirve para
   juzgarlo.” ¿Estás de acuerdo? La tabla de la sección 23.5 sirve para decir en qué casos es cierto
   y en cuáles no.

## Lo que el agente no decide por vos

Qué chequeo define “terminado”. Un agente va a iterar contra el que tenga a mano, con constancia y
sin malicia, y va a entregar exactamente lo que ese chequeo acepta. Si es la definición de lo que
querías, perfecto. Si es una muestra, el agente no va a avisarte que lo es, ni va a elegir por su
cuenta probar lo que la muestra no mira. Escribir la definición cuando se puede, cambiar los casos
para que no se puedan aprender, preguntarle a cada juez por qué ventana mira y verlo fallar antes de
creerle: eso es tuyo.

## Referencias

- **Ma, Y., Kereopa-Yorke, B. y Schultz, B. (2026).** “Building to the Test: Coding Agents Deliver
  What You Check, Not What You Requested”. arXiv:2606.28430. https://arxiv.org/abs/2606.28430.
  Los puntajes (148 a 189 sin oráculo, 221 o 222 con él), la biblioteca vaciada (12 de 29) y el
  archivo de 1.758 líneas están en sus secciones de resultados.
- **Sawady O'Connor, F. (2026).** “Lo que chequeás, no lo que pediste”. blog.ragnagrok.com.
  https://blog.ragnagrok.com/es/2026-10-30-lo-que-chequeas-no-lo-que-pediste. Su repo, con las
  tablas tramposas en Haskell: https://github.com/Ragnagrok/what-you-check-not-what-you-asked-for
- **Sawady O'Connor, F. (2026).** “Construir o podar el infinito”. blog.ragnagrok.com.
  https://blog.ragnagrok.com/es/2026-10-24-construir-o-podar-el-infinito. Su repo, con los 869.285
  candidatos: https://github.com/Ragnagrok/building-or-pruning-the-infinite
- **Goodhart, C. (1975).** “Problems of Monetary Management: The U.K. Experience”. *Papers in
  Monetary Economics*, vol. 1. Reserve Bank of Australia.
- **Strathern, M. (1997).** “‘Improving ratings’: audit in the British University system”.
  *European Review* 5(3), 305–321.
  https://www.cambridge.org/core/journals/european-review/article/improving-ratings-audit-in-the-british-university-system/FC2EE640C0C44E3DB87C29FB666E9AAB
- **Barr, E. T., Harman, M., McMinn, P., Shahbaz, M. y Yoo, S. (2015).** “The Oracle Problem in
  Software Testing: A Survey”. *IEEE Transactions on Software Engineering* 41(5), 507–525.
  https://doi.org/10.1109/TSE.2014.2372785 (los oráculos parciales).
- **DeMillo, R. A., Lipton, R. J. y Sayward, F. G. (1978).** “Hints on Test Data Selection: Help
  for the Practicing Programmer”. *Computer* 11(4), 34–41. https://doi.org/10.1109/C-M.1978.218136
- **Hughes, J. (1989).** “Why Functional Programming Matters”. *The Computer Journal* 32(2).
  https://www.cse.chalmers.se/~rjmh/Papers/whyfp.pdf (generar y seleccionar).
