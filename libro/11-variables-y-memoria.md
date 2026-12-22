---
capitulo: 11
titulo: "Variables y memoria"
parte: "II · Primeros elementos"
bajada: "Recordar algo mientras el programa avanza. Variables, asignación y acumuladores: contar, sumar y quedarse con el mayor durante un recorrido, y los errores que hacen que una cuenta salga casi bien."
estado: borrador
publicar: true
---

# 11. Variables y memoria

En el capítulo 10, los recorridos *hacían* algo con cada celda: pintarla, buscar en ella. Pero
muchos problemas piden otra cosa: *saber* algo de todas las celdas juntas. Cuántas marcas rojas hay
en la fila, cuántas celdas tienen alguna, cuál tiene más. Al terminar este capítulo vas a poder
escribir recorridos que recuerdan mientras avanzan, usando **variables**; vas a saber armar un
**acumulador** con sus tres decisiones (dónde empieza, cómo se actualiza, cuándo se lee); y vas a
reconocer los errores que hacen que una cuenta salga bien en los ejemplos y mal en el resto.

~~~viñeta
   cells --> 4         total --> 12         howMany --> 2
~~~

## 11.1. Lo que el cursor no puede recordar

Supongamos el pedido: “describí cuántas marcas rojas hay en la fila del cursor”. El esquema de
recorrido del capítulo 10 sabe pasar por todas las celdas. Pero cuando el cursor está en la tercera
celda, ¿cuántas rojas había en las dos anteriores? El cursor no lo sabe. Sólo puede preguntar por
la celda donde está: `c.count("red")` responde por ésa, y por ninguna otra.

Una solución sería dejar escrita la cuenta en la grilla: ir poniendo marcas en algún lado. A veces
se hace, pero ensucia la grilla, y la grilla es lo que el programa tiene que describir. Lo que hace
falta es otra cosa: un lugar del **programa**, no del mundo, donde guardar un valor que cambia
mientras el programa avanza.

---

Ese lugar es una **variable**.

## 11.2. Variables

En el capítulo 4 viste `const`: un nombre para un valor que no cambia. Una variable es un nombre
cuyo valor **sí** puede cambiar mientras el programa se ejecuta. En TypeScript se declara con
`let`:

```ts
let howMany = 2;
```

Y se le da un valor nuevo con una **asignación**, que se escribe con un solo `=`:

```ts
howMany = howMany + 3;
```

Esta línea se ve como una ecuación, y no lo es. Como ecuación sería absurda: ningún número es igual
a sí mismo más tres. Se lee de derecha a izquierda y en dos tiempos: primero se calcula la expresión
de la derecha con el valor que la variable tiene *ahora*, y después ese resultado pasa a ser el
valor de la variable. Si `howMany` valía 2, la expresión describe 5, y desde ese momento `howMany`
vale 5.

> **Leer con atención.** Una **variable** es un nombre que el programa asocia a un valor, y que
> puede asociar a otro valor más adelante. Una **asignación** (`name = expression`) calcula la
> expresión con los valores actuales y después cambia el valor del nombre. Lo que se pierde es el
> valor anterior.

```prediccion
pregunta: Después de estas tres líneas, ¿cuánto vale `howMany`? `let howMany = 2;` `howMany = howMany + 3;` `howMany = howMany * 2;`
opciones:
  - "2"
  - "7"
  - "10"
  - "El compilador lo rechaza: `howMany` no puede ser 2 y 10 a la vez"
correcta: "10"
explicacion: |
  Cada asignación usa el valor que la variable tiene en ese momento: 2 + 3 da 5, y 5 * 2 da 10.
  Una variable no es una ecuación: no tiene que valer lo mismo en todo el programa.
```

Para ver el valor en la grilla, este programa pone tantas marcas negras como dice la variable al
final:

```ts ejecutable grilla=2x1 id=asignar
function program(c: Cursor): void {
  let howMany = 2;
  howMany = howMany + 3;
  howMany = howMany * 2;
  for (let i = 0; i < howMany; i++) {
    c.put("black");
  }
}
```

```text salida=asignar
  +-------+-------+
0 | @ K10 |       |
  +-------+-------+
    0       1
```
<!-- Generado por ejemplos/cap11/variables.test.ts, que ejecuta el bloque de arriba. -->

El `for` del capítulo 8 ya usaba una variable: la `i` del `for (let i = 0; …; i++)` se
declara con `let` porque cambia en cada vuelta. `i++` es una forma corta de escribir `i = i + 1`.

### `const` o `let`

Si un nombre no va a cambiar, conviene declararlo con `const`. El compilador se encarga de que no cambie:

```ts rechazado espera=TS2588
const total = 0;
total = total + 1;
```

```
error TS2588: Cannot assign to 'total' because it is a constant.
```

<!-- Verificado por check.sh: el bloque de arriba se rechaza con TS2588. -->

El mensaje dice “no se puede asignar a `total` porque es una constante”. Es una protección que vale
la pena tener: **un `let` le avisa al lector que ese valor va a cambiar, y un `const`, que no**. Si
todo es `let`, el lector tiene que leer el programa entero para saber qué cambia. Por eso `let`
va sólo cuando el valor tenga que cambiar.

## 11.3. Acumuladores

Volvamos al pedido de contar. Para recorrer la fila ya tenemos el esquema. Lo que agregamos es una
variable que acompaña al recorrido y que, en cada celda, incorpora lo que hay en ella. A una
variable que se usa así la vamos a llamar **acumulador**.

El acumulador más simple cuenta elementos. Este programa describe cuántas celdas tiene la fila del
cursor (o sea, el ancho de la grilla) y, para mostrar el resultado, pone esa cantidad de marcas
negras en la fila de arriba:

```ts ejecutable grilla=4x2 id=ancho-de-la-fila
function rowWidth(c: Cursor): number {
  c.goToEdge("west");
  let cells = 1;
  while (c.canMove("east")) {
    c.move("east");
    cells = cells + 1;
  }
  return cells;
}

function program(c: Cursor): void {
  const width = rowWidth(c);
  // Show the count: as many black marks as cells, above the first one.
  c.goToEdge("west");
  c.move("north");
  for (let i = 0; i < width; i++) {
    c.put("black");
  }
}
```

```text salida=ancho-de-la-fila
  +------+------+------+------+
1 | @ K4 |      |      |      |
0 |      |      |      |      |
  +------+------+------+------+
    0      1      2      3
```
<!-- Generado por ejemplos/cap11/variables.test.ts, que ejecuta el bloque de arriba. -->

Veamos el `let cells = 1`. ¿Por qué 1 y no 0? Porque el esquema de recorrido procesa el primer
elemento antes del ciclo, y “procesar” acá es contarlo. Al empezar, el cursor ya está en la primera
celda, y esa celda cuenta. Cada vuelta del ciclo pasa a la siguiente y la cuenta. Si la fila tiene
una sola celda, el ciclo no da ninguna vuelta y la respuesta es 1, que es lo correcto.

~~~dibujo El acumulador de `rowWidth` en una fila de cuatro celdas. Empieza en 1 porque la primera celda ya está contada; cada vuelta pasa a la siguiente y la suma. Se lee al final: 4.
        antes del   vuelta    vuelta    vuelta
          ciclo       1         2         3

          .---.     .---.     .---.     .---.
celda     | 0 | --> | 1 | --> | 2 | --> | 3 |
          '---'     '---'     '---'     '---'

cells       1         2         3         4
~~~

Todo acumulador obliga a tomar tres decisiones, y las tres se pueden equivocar por separado:

1. **Dónde empieza**: el valor inicial, que corresponde a haber procesado sólo el primer elemento
   (o ninguno, si el recorrido está escrito para procesarlo adentro del ciclo).
2. **Cómo se actualiza**: qué le pasa al acumulador en cada elemento. Contar es sumar 1; sumar
   marcas es sumar la cantidad de la celda.
3. **Cuándo se lee**: el resultado es el valor *después* de procesar el último elemento.

> **Leer con atención.** Un **acumulador** es una variable que recorre junto con un recorrido y
> resume lo visto hasta el momento. Su valor inicial corresponde a lo procesado antes del ciclo,
> cada vuelta lo actualiza con el elemento actual, y su valor al terminar es el resumen de todos.

Vale la pena mirar también dónde termina el cursor. `rowWidth` lo deja en el borde este. Por eso
`program`, antes de mostrar la cuenta, lo lleva al oeste: no puede suponer que sigue donde estaba
antes de contar. **Una función que recorre la grilla para describir un valor también mueve el
cursor**, y quien la usa tiene que saberlo.

> **A mano.** La tarea es escribir `countRedsInRow`, que describe cuántas marcas rojas hay en total en la
> fila del cursor. Antes de escribir, conviene responder en papel las tres decisiones del acumulador. ¿En qué
> se parece a `rowWidth`? ¿En qué cambia la actualización?

```ejercicio ruta=cap11-variables/01-contar-rojas-de-la-fila
```

## 11.4. Dónde vive una variable

Una variable existe desde el lugar donde se declara hasta el final del bloque que la contiene: la
llave `}` que cierra el `while`, el `if` o la función donde está el `let`. A esa zona se la llama
**alcance** de la variable. Afuera de su alcance, el nombre no existe.

Esto tiene una consecuencia que conviene ver una vez. Este intento de contar marcas azules declara
el acumulador adentro del ciclo:

```ts rechazado espera=TS2304
function countBlues(c: Cursor): number {
  c.goToEdge("west");
  while (c.canMove("east")) {
    let total = 0;
    total = total + c.count("blue");
    c.move("east");
  }
  return total;
}
```

```
error TS2304: Cannot find name 'total'.
```

<!-- Verificado por check.sh: el bloque de arriba se rechaza con TS2304. -->

El compilador dice que no encuentra el nombre `total` en el `return`. Tiene razón: `total` vive
adentro del `while`, y el `return` está afuera. Pero el problema más profundo no es ése. Aunque el
compilador lo dejara pasar, el programa estaría mal: cada vuelta del ciclo vuelve a ejecutar
`let total = 0`, que crea una variable nueva con valor 0. La cuenta empezaría de cero en cada
celda.

~~~dibujo El alcance de `total` es la caja del `while`. El `return` está en la caja de afuera, donde ese nombre no existe.
.-- function countBlues -------------------------.
|                                                |
|   c.goToEdge("west");                          |
|   .-- while ------------------------------.    |
|   |   let total = 0;                      |    |
|   |   total = total + c.count("blue");    |    |
|   |   c.move("east");                     |    |
|   '---------------------------------------'    |
|        ^ total existe sólo en esta caja        |
|                                                |
|   return total;    <-- acá no hay ningún total |
'------------------------------------------------'
~~~

**Un acumulador se declara antes del ciclo, porque tiene que sobrevivir a todas sus vueltas.** El
compilador te avisa en este caso, pero hay versiones del mismo error que no detecta: por ejemplo,
declarar el acumulador afuera y volver a ponerlo en 0 adentro del ciclo. Ésas sólo las encontrás
leyendo, o con un caso de prueba que tenga más de un elemento que contar.

## 11.5. Otros acumuladores

No todo resumen es una suma. Un acumulador puede guardar cualquier cosa que se pueda actualizar
elemento por elemento.

**El mayor.** Para saber cuál es la mayor cantidad de marcas azules que tiene una celda de la fila,
el acumulador empieza con la cantidad de la primera celda, y en cada celda nueva se queda con lo que
sea mayor: lo que tenía o lo que hay ahí. Este programa prepara una fila con 2, 3 y 1 azules, busca
el mayor y lo muestra con marcas negras arriba:

```ts ejecutable grilla=3x2 id=el-mayor
function mostBlues(c: Cursor): number {
  c.goToEdge("west");
  let largest = c.count("blue");
  while (c.canMove("east")) {
    c.move("east");
    if (c.count("blue") > largest) {
      largest = c.count("blue");
    }
  }
  return largest;
}

function program(c: Cursor): void {
  // Set up: 2, 3 and 1 blue marks.
  c.put("blue");
  c.put("blue");
  c.move("east");
  c.put("blue");
  c.put("blue");
  c.put("blue");
  c.move("east");
  c.put("blue");
  // Find the largest and show it above the first cell.
  const largest = mostBlues(c);
  c.goToEdge("west");
  c.move("north");
  for (let i = 0; i < largest; i++) {
    c.put("black");
  }
}
```

```text salida=el-mayor
  +------+------+------+
1 | @ K3 |      |      |
0 | B2   | B3   | B1   |
  +------+------+------+
    0      1      2
```
<!-- Generado por ejemplos/cap11/variables.test.ts, que ejecuta el bloque de arriba. -->

¿Por qué el acumulador empieza con la cantidad de la primera celda y no con 0? En este caso daría
lo mismo, porque una cantidad nunca es negativa. Pero empezar con el primer elemento es lo que dice
el esquema, y sirve para cualquier mayor, incluido el de números que pueden ser negativos. Empezar
con 0 “porque nada es menor que 0” es un supuesto, y los supuestos no escritos son exactamente lo
que un agente completa a su manera.

**Si hay alguno.** Para saber si alguna celda de la fila tiene una marca verde, el acumulador es un
booleano: empieza con lo que dice la primera celda (`c.hasMarks("green")`) y en cada celda nueva
pasa a ser `anyGreen || c.hasMarks("green")`. Una vez que es `true`, se queda en `true`. (Si lo
único que importa es la respuesta, una búsqueda como las del capítulo 10 puede cortar apenas
encuentra la primera.)

## 11.6. Acumular de a filas

Contar las rojas de toda la grilla es un recorrido de filas, y cada fila es un recorrido de celdas,
igual que pintar la grilla en el capítulo 10. Ahora hay dos acumuladores: uno por fila, adentro de
la subtarea, y uno para la grilla entera, en el recorrido de afuera. El de afuera suma, en cada
fila, lo que describe la subtarea.

> **A mano.** Te proponemos escribir `countRedsInGrid`, usando como subtarea tu `countRedsInRow`.
> Antes de escribir, conviene responder las tres decisiones del acumulador de afuera.

```ejercicio ruta=cap11-variables/02-contar-rojas-de-la-grilla
```

> **Revisar al agente.** Le pedimos lo mismo a un agente. Su subtarea está bien, y su comentario
> dice que va “keeping in `total` the count of reds of each row” (guardando en `total` la cuenta de
> rojas de cada fila). Antes de juzgarlo, vale la pena seguir en papel el valor de `total` fila por fila sobre una
> grilla con rojas en dos filas distintas.

```agente ruta=cap11-variables/02-contar-rojas-de-la-grilla
```

El agente asigna en lugar de acumular: en cada fila, `total` pasa a ser la cuenta de *esa* fila, y
lo anterior se pierde. Al terminar, `total` tiene sólo la cuenta de la última fila recorrida.

Lo instructivo es en qué casos el error no se ve. Si todas las rojas están en la fila de arriba (que
es la última que recorre), el resultado es correcto. Si la grilla tiene una sola fila, también. Si
no hay rojas, también: cero es cero. **Un acumulador que pisa en lugar de sumar funciona en todos los
ejemplos donde sólo un elemento aporta.** Y esos ejemplos son justamente los más fáciles de
inventar.

## 11.7. Qué se cuenta

El pedido “contá las rojas” parece claro hasta que aparece una celda con `R3`. ¿Cuenta como 3 o
como 1? Depende de si se cuentan **marcas** o **celdas**, y el pedido no lo dice. Es la misma
ambigüedad del capítulo 1: el lenguaje natural deja decisiones abiertas, y alguien las toma.

En el próximo ejercicio el pedido sí lo dice: cuenta celdas. Tu trabajo es escribir un juez que lo
haga valer.

> **Delegar con filtro, en papel.** La propuesta es escribir tus casos antes de ver el programa del agente, y
> después ejecutar su versión en papel contra ellos. Si ninguno de tus casos tenía una celda con más de
> una marca roja, ¿lo habrías rechazado?

```ejercicio ruta=cap11-variables/03-celdas-con-rojas
```

```agente ruta=cap11-variables/03-celdas-con-rojas
```

El agente contó marcas. Su comentario dice que “counts the reds it finds” (cuenta las rojas que
encuentra), y lo hace: es coherente consigo mismo. El problema es que resolvió otro pedido. Y la
única forma de que un juez lo note es que tenga un caso donde contar marcas y contar celdas den
distinto. **Un juez distingue dos interpretaciones sólo si tiene un caso donde dan resultados
distintos.**

## 11.8. Una variable, un tipo

Una variable puede cambiar de valor, pero no de tipo. Si empieza siendo un número, sigue siendo un
número:

```ts rechazado espera=TS2322
let total = 0;
total = "many";
```

```
error TS2322: Type 'string' is not assignable to type 'number'.
```

<!-- Verificado por check.sh: el bloque de arriba se rechaza con TS2322. -->

El compilador deduce el tipo de `total` de su valor inicial (`0` es un `number`) y rechaza
cualquier asignación de otro tipo. Hay lenguajes que lo permiten, y en ellos una variable puede ser
un número en una línea y un texto en la siguiente. Leer ese código obliga a seguir el programa
paso a paso para saber qué hay en cada nombre en cada momento, que es justo lo que este libro trata
de evitar.

**Que cada nombre tenga un solo tipo es lo que permite leer un programa sin ejecutarlo.** Si
`total` es un número en todo el programa, cualquier línea que lo use se puede entender sola.

## Ejercitación

1. **Seguir una variable.** Se pide una tabla con el valor de `x` después de cada línea:
   `let x = 1;` `x = x + x;` `x = x * x;` `x = x - 1;` `x = x + x;`. ¿Cómo se escribe el mismo
   cálculo como una sola expresión, sin variables?

2. **Las tres decisiones.** Para cada pedido, ¿cuál es el valor inicial del acumulador, cómo se
   actualiza y qué se devuelve? (a) cuántas marcas verdes hay en la fila; (b) cuántas celdas de la
   fila están vacías (sin ninguna marca); (c) la menor cantidad de marcas negras de una celda de la
   fila; (d) si todas las celdas de la fila tienen al menos una marca azul.

3. **A mano.** Te proponemos escribir `emptyCells(c: Cursor): number`, que describe cuántas celdas de la fila no
   tienen ninguna marca de ningún color, y probarla en una grilla de una sola celda vacía y en una
   donde ninguna celda está vacía.

4. **El mayor y dónde está.** La tarea es modificar `mostBlues` para que, además de quedarse con la
   mayor cantidad, deje el cursor en la celda que la tiene. ¿Qué hacés si dos celdas empatan? Esa
   decisión, ¿estaba en el pedido?

5. **Revisar al agente.** Un agente escribió esto para “describir cuántas marcas rojas hay en la
   columna del cursor”:

   ```ts
   function redsInColumn(c: Cursor): number {
     c.goToEdge("south");
     let total = 0;
     while (c.canMove("north")) {
       total = total + c.count("red");
       c.move("north");
     }
     return total;
   }
   ```

   ¿Qué decisión del acumulador está mal, o qué parte del esquema de recorrido? ¿Cuál es el caso de
   prueba más chico que lo revela?

6. **Dos interpretaciones.** Para el pedido “contá las celdas con marcas”, se piden dos
   interpretaciones razonables y un caso de prueba que las distinga.

7. **Para discutir.** El agente de la sección 11.6 escribió un comentario correcto y un código que
   no hace lo que dice el comentario. ¿Qué te sirve más para revisar: el comentario o un caso de
   prueba? ¿Y para escribir el pedido?

## Lo que el agente no decide por vos

Qué cuenta un acumulador. “Las rojas” pueden ser marcas o celdas, “el mayor” puede necesitar una
regla para los empates, y “si hay alguna” puede tener que mirar o no la celda donde está el cursor.
El agente va a elegir una interpretación sin avisarte, y va a escribir un comentario que la
describe con mucha seguridad. Lo que decide cuál es la correcta es el pedido, y lo que la hace
valer es un juez con al menos un caso donde las interpretaciones dan distinto. Ese caso lo tenés que
pensar vos.

## Referencias

- **Microsoft (2025).** *The TypeScript Handbook*. “Variable Declaration”, sobre `let`, `const` y
  el alcance de bloque.
