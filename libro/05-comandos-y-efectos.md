---
capitulo: 5
titulo: "Comandos y efectos: el cursor"
parte: "II · Primeros elementos"
bajada: "Los comandos cambian la grilla. Secuencia, falla y precondiciones, y un programa que se juzga por la grilla que describe."
estado: borrador
publicar: true
---

# 5. Comandos y efectos: el cursor

En el capítulo 4, todo lo que escribimos describía valores: un número, una dirección, una
posición. Nada cambiaba. Este capítulo presenta la otra mitad de un programa: los **comandos**, que
describen acciones, y los **efectos** que esas acciones producen. Al terminarlo vas a poder
escribir programas que modifican la grilla de Rune, decir qué grilla describe un
programa sin seguirlo paso a paso, reconocer cuándo un programa puede fallar y por qué, y escribir
tu primer juez, en papel, antes de ver ningún código.

## 5.1. Acciones y comandos

Describir datos no alcanza para resolver problemas. Un programa que imprime un documento, envía un
mensaje o mueve el brazo de un robot no se limita a describir un valor: produce un cambio en el
mundo. A ese cambio lo vamos a llamar **efecto**, y a lo que lo produce, **acción**.

> **Leer con atención.** Una **acción** es algo que produce un **efecto**: un cambio en el mundo.
> El cambio puede ser adentro del programa (un dato que pasa a ser otro) o afuera (una hoja
> impresa, un mensaje que llega, una marca que aparece en la grilla).

Así como los valores se describen con expresiones, las acciones se describen con **comandos**. En
Rune, `c.put("red")` es un comando: describe la acción de poner una marca roja en la
celda donde está el cursor. `c.move("north")` describe la acción de mover el cursor una celda
hacia el norte.

> **Leer con atención.** Un **comando** es un texto que describe una acción.

Hay un detalle que vale la pena remarcar: un comando, por sí solo, **no hace** nada. Es un texto que dice qué tendría que hacer una máquina. En el lenguaje cotidiano
decimos que `c.put("red")` “pone una marca roja”, y en este libro también lo vamos a decir, por
comodidad. Pero conviene no olvidar que es un abuso del lenguaje: lo que pone la marca es la
máquina que ejecuta el programa, y sólo si alguien lo ejecuta.

### Un comando no describe un valor

La diferencia entre una expresión y un comando no es de forma: los dos se escriben con letras,
paréntesis y comas. Es de lo que describen. `neighbor(origin, "north")` describe una posición.
`c.move("north")` no describe ninguna: describe una acción. Si le preguntás al compilador qué
valor describe un comando, la respuesta es que ninguno:

```ts rechazado espera=TS2339
function program(c: Cursor): number {
  const where = c.move("north");
  return where.x;
}
```

```
error TS2339: Property 'x' does not exist on type 'void'.
```

<!-- Verificado por check.sh: el bloque de arriba se rechaza con TS2339. -->

`void` es el tipo que TypeScript le da a lo que no describe ningún valor útil. El mensaje dice que
`where` es de tipo `void`, y que algo de tipo `void` no tiene una coordenada `x` que se le pueda
pedir. Volvamos al capítulo 4: allá vimos que `neighbor` no mueve nada. Acá vemos el otro lado:
`move` no describe nada. **Una expresión describe sin cambiar; un comando cambia sin describir.**

El compilador comprueba los comandos igual que las expresiones. En el capítulo 3 lo viste rechazar
`c.move("up")`. También rechaza un comando al que le falta información:

```ts rechazado espera=TS2554
function program(c: Cursor): void {
  c.put();
}
```

```
error TS2554: Expected 1 arguments, but got 0.
```

<!-- Verificado por check.sh: el bloque de arriba se rechaza con TS2554. -->

`put` necesita saber qué color poner, y el compilador lo sabe porque Rune lo declara.

## 5.2. La grilla y el cursor

El mundo de Rune es una **grilla**: una cuadrícula de celdas, con columnas y filas numeradas desde 0
como viste en el capítulo 4. Cada celda puede tener **marcas** de cuatro colores, y de cada color
puede tener cualquier cantidad.

Sobre la grilla hay un **cursor**: una máquina que está siempre en una celda, la **celda
actual**, y que trabaja de a una celda por vez. Tu programa le da órdenes al cursor, y el cursor
es lo único que puede cambiar la grilla.

En texto, Rune escribe la grilla así. Como viste en el capítulo 1, cada celda lista sus marcas con
la inicial del color en inglés (`R`, `B`, `G` y `K`, el negro de las tintas de imprenta) y la
cantidad. `@` marca dónde está el cursor, y la fila de arriba es la del norte.

```
  +------+------+------+
1 |      |      |      |
0 | @ G2 |      |      |
  +------+------+------+
    0      1      2
```

<!-- Generado por ejemplos/cap05/comandos.test.ts (snapshot). -->

Esta grilla tiene 3 columnas y 2 filas. El cursor está en la columna 0, fila 0, y en esa celda
hay dos marcas verdes.

### Los comandos del cursor

El cursor entiende cuatro comandos:

| Comando | Qué describe | Precondición |
|---|---|---|
| `c.put(color)` | Pone una marca de `color` en la celda actual | Ninguna: siempre se puede |
| `c.take(color)` | Saca una marca de `color` de la celda actual | Hay al menos una marca de ese color en la celda actual |
| `c.move(direction)` | Mueve el cursor una celda en `direction` | Hay una celda en esa dirección |
| `c.goToEdge(direction)` | Mueve el cursor en `direction` hasta el borde de la grilla | Ninguna: si ya está en el borde, no se mueve |

Y responde tres preguntas, que son expresiones: describen valores sin cambiar la grilla.

| Pregunta | Qué describe |
|---|---|
| `c.canMove(direction)` | Si hay una celda en esa dirección (un booleano) |
| `c.hasMarks(color)` | Si en la celda actual hay al menos una marca de ese color (un booleano) |
| `c.count(color)` | Cuántas marcas de ese color hay en la celda actual (un número) |

Las preguntas van a ser protagonistas en el capítulo 9, cuando el programa pueda decidir qué hacer
según la respuesta. En este capítulo casi no las vas a usar.

Si mirás la última columna de la primera tabla, vas a ver que dos comandos tienen precondición y
dos no. En el
capítulo 4 vimos que hay operaciones totales y parciales; con los comandos pasa lo mismo. `put`
es total: el cursor tiene marcas ilimitadas y las celdas no se llenan. `take` y `move` son
parciales. Ya vamos a ver qué pasa cuando no se cumple su precondición.

## 5.3. Un programa

En el capítulo 3 escribiste tu primer programa adentro de `run`, entre `(c) => {` y `}`.
Desde ahora le vamos a dar nombre, así:

```ts
function twoGreens(c: Cursor): void {
  c.put("green");
  c.put("green");
}
```

Esto declara un programa llamado `twoGreens`. La primera línea dice que el programa recibe el
cursor con el nombre `c`, y que no describe ningún valor (`void`): es una acción, no una
expresión. Lo que está entre llaves son sus comandos. Las palabras `function` y el `(c: Cursor)`
tienen más para contar, y las vamos a ver con detalle en el capítulo 6, cuando un programa pueda
usar a otro. Por ahora alcanza con leerlo así: **un programa es una lista de órdenes para el
cursor, con un nombre.**

Para ejecutarlo, se lo pasás a `run` junto con una grilla inicial:

```ts
const result = run(twoGreens, emptyGrid(3, 2));
```

Y la grilla final es la que viste en la sección anterior: dos marcas verdes en la celda actual.

En los ejemplos que se pueden ejecutar en la web, el programa principal se llama siempre
`program`, como en el capítulo 3: es el nombre que busca la página para saber qué ejecutar. Los
demás nombres los elegís vos.

### Secuencia

Escribir un comando debajo de otro describe la acción de hacer el primero y después el segundo. A
esto se lo llama **secuencia**, y es la forma más simple de combinar comandos.

> **Leer con atención.** La **secuencia** de dos comandos describe la acción de llevar a cabo el
> primero y, cuando termina, el segundo.

En una secuencia, el orden puede importar. Estos dos programas tienen los mismos comandos en
distinto orden:

```ts
function putAndMove(c: Cursor): void {
  c.put("red");
  c.move("east");
}

function moveAndPut(c: Cursor): void {
  c.move("east");
  c.put("red");
}
```

```prediccion
pregunta: Sobre una grilla vacía de 3 por 1, con el cursor en la columna 0, ¿dónde queda la marca roja después de `moveAndPut`?
opciones:
  - "En la columna 0, igual que con `putAndMove`"
  - "En la columna 1, con el cursor encima"
  - "En la columna 1, y el cursor en la 2"
correcta: "En la columna 1, con el cursor encima"
explicacion: |
  `put` trabaja en la celda actual. Si antes hubo un `move`, la celda actual ya es otra.
```

Y describen grillas distintas. Sobre una grilla vacía de 3 por 1, `putAndMove` deja la marca en
la columna 0 y el cursor en la 1:

```
  +----+----+----+
0 | R1 | @  |    |
  +----+----+----+
    0    1    2
```

Y `moveAndPut` deja la marca y el cursor en la columna 1:

```
  +------+------+------+
0 |      | @ R1 |      |
  +------+------+------+
    0      1      2
```

<!-- Generado por ejemplos/cap05/comandos.test.ts (snapshot). -->

Pero el orden no siempre importa. Un programa que pone una roja y después una azul, y otro que
pone una azul y después una roja, describen la misma grilla: los dos dejan una marca de cada color
en la celda actual y el cursor en el mismo lugar. Son **programas equivalentes**, igual que `4 +
1` y `2 + 3` son expresiones equivalentes.

<!-- Verificado por ejemplos/cap05/comandos.test.ts. -->

> **Para reflexionar.** ¿Cuándo da lo mismo el orden de dos comandos y cuándo no? ¿Se puede
> formular una regla? Pista: conviene pensar en qué celda trabaja cada comando.

## 5.4. `run` devuelve un resultado

En el capítulo 3 viste que `run` no modifica la grilla inicial: devuelve una nueva. Ahora
vale la pena decirlo con más precisión, porque es una de las ideas más importantes de
Rune.

Adentro de tu programa, los comandos cambian la grilla: el cursor se mueve, aparecen y
desaparecen marcas. Pero todo eso ocurre sobre una copia que `run` crea para tu programa. Por
fuera, `run` es una expresión: toma un programa y una grilla, y **describe un resultado**. La
grilla que le diste queda igual que antes.

<!-- Verificado por ejemplos/cap05/comandos.test.ts. -->

Un resultado puede ser de tres tipos, y siempre trae la grilla:

| Tipo | Qué quiere decir | Qué trae además |
|---|---|---|
| `"ok"` | El programa terminó bien | La grilla final |
| `"failure"` | El programa pidió algo que no se podía hacer, y se detuvo | El motivo, y la grilla en el momento del error |
| `"hung"` | El programa no terminó dentro del límite de pasos | La grilla en el momento en que se cortó |

El tercer tipo todavía no lo vas a ver: con lo que sabemos hasta ahora, todo programa termina,
porque tiene una cantidad fija de comandos. Va a aparecer en el capítulo 10, con las repeticiones
que dependen de una condición.

¿Por qué importa que la grilla sea un valor? Porque un valor se puede comparar. Si el resultado de
tu programa es una grilla, podés preguntar si es *igual* a la grilla que esperabas. Esa pregunta es
un booleano, y un booleano es algo que una computadora puede comprobar mil veces sin cansarse. La
grilla se puede pasar como parámetro, devolver y guardar en un nombre desde la primera línea. **Todo lo que este libro dice sobre juzgar programas descansa en que el resultado de un
programa es un valor.**

### La película y el final

Hay dos maneras de mirar lo que hizo un programa. Una es mirar la película: la grilla después de
cada comando, uno por uno. `run` la guarda si se lo pedís, con `{ trace: true }`. Para
`putAndMove` sobre una grilla de 2 por 1, la película tiene dos cuadros:

```
  +------+------+
0 | @ R1 |      |
  +------+------+
    0      1

  +----+----+
0 | R1 | @  |
  +----+----+
    0    1
```

<!-- Generado por ejemplos/cap05/comandos.test.ts (snapshot). -->

La otra es mirar sólo el final: el último cuadro. Para depurar, la película es útil, y en el
capítulo 24 la vamos a usar. Para **juzgar**, en cambio, este libro mira el final. La pregunta no
es “¿qué pasos dio el programa?” sino “¿qué grilla describe?”. Dos programas con pasos distintos y
la misma grilla final son, para quien los usa, el mismo programa.

Conviene desconfiar del **pensamiento operacional**: entender un programa siguiendo
sus comandos uno tras otro. Es la forma más natural de empezar, y es una trampa, porque los problemas
grandes no se pueden pensar así. Con agentes la trampa es doble. Un agente puede escribir cien
comandos en lo que tardás en leer tres. Si para saber qué hace un programa tenés que seguirlo paso
a paso, no vas a poder revisar lo que escribe. Si podés decir qué grilla describe, sí.

## 5.5. Las fallas

¿Qué pasa si un programa le pide al cursor algo que no puede hacer? Por ejemplo, este programa
pone una marca verde, se mueve al sur y pone otra:

```ts ejecutable grilla=3x2 espera=falla id=al-sur
function program(c: Cursor): void {
  c.put("green");
  c.move("south");
  c.put("green");
}
```

Sobre una grilla vacía, el cursor empieza en la fila 0. No hay ninguna celda al sur. La
precondición de `move("south")` no se cumple. El resultado es éste:

```text salida=al-sur
failure: can't move south: the cursor is at the edge, at (0, 0)
  +------+------+------+
1 |      |      |      |
0 | @ G1 |      |      |
  +------+------+------+
    0      1      2
```
<!-- Generado por ejemplos/cap05/comandos.test.ts, que ejecuta el bloque de arriba. -->

El programa se detuvo en el comando que no podía cumplir. La grilla que trae el resultado es la
del momento del error: la primera marca verde está, la segunda no. Y el motivo dice qué pasó y
dónde. A esto Rune lo llama **falla**: el programa no sigue, se detiene y te deja ver el
desastre.

`take` funciona igual: si la celda actual no tiene marcas del color que querés sacar, el programa
falla, con un motivo que dice qué color faltaba y en qué celda.

<!-- Verificado por ejemplos/cap05/comandos.test.ts. -->

### Por qué es mejor detenerse

Conviene compararlo con lo que viste en el capítulo 4 con la división por cero. TypeScript, frente a `1 / 0`,
inventa un valor (`Infinity`) y sigue. El cursor, frente a una orden imposible, se detiene y
explica. Las dos son decisiones de diseño. La segunda es incómoda: el programa no termina. Pero el
error aparece exactamente donde nació, con su motivo escrito, y no tres pantallas más adelante
disfrazado de otra cosa.

**Una falla no es el peor resultado posible. El peor es una grilla equivocada que parece correcta.**
Una falla se ve; una grilla equivocada, si nadie la compara con lo que esperaba, no.

### La precondición de un programa

Si un programa usa comandos parciales, el programa entero pasa a tener precondición. El programa
de recién sólo termina bien si empieza en una celda que tenga otra celda al sur. Esa es su precondición, aunque
nadie la haya escrito.

Frente a una operación parcial hay dos caminos. Uno es asegurarse,
antes de usarla, de que su precondición se cumple. El otro es pasarle el problema a quien use tu
programa: que tu programa tenga, a su vez, esa precondición. Con lo que sabemos hasta ahora, la única forma de garantizar algo
es elegir bien los comandos: por ejemplo, `goToEdge` en lugar de una cantidad fija de `move`. En
el capítulo 9 vas a poder preguntar antes de actuar. Mientras tanto, lo honesto es el segundo
camino: **escribir la precondición**, para que quien use el programa sepa qué tiene que cumplir.

> **Leer con atención.** La **precondición de un programa** es lo que tiene que cumplirse al
> empezar para que el programa termine sin falla. Si el programa no la escribe, igual la tiene: la
> tiene escondida.

### Escribir la precondición

Hay dos formas de escribir una precondición, y en este libro vas a usar las dos. La primera es en
un comentario, arriba del programa:

```ts
/**
 * Puts a blue mark on the cell north of the current one, and comes back to the current one.
 * Precondition: there is a cell to the north.
 */
```

Un comentario es para quien lee. La máquina lo ignora. Si alguien usa el programa sin cumplir la
precondición, la falla va a decir `can't move north`, que es cierto pero no dice qué programa
tenía ese requisito ni por qué.

La segunda forma es con `requires`, una orden de Rune que falla con el motivo que vos
elijas si una condición no se cumple:

```ts
function takeOneRed(c: Cursor): void {
  requires(c.hasMarks("red"), "takeOneRed needs a red mark on the current cell");
  c.take("red");
}
```

Sobre una celda sin marcas, el resultado es:

```
failure: takeOneRed needs a red mark on the current cell
  +---+---+
0 | @ |   |
  +---+---+
    0   1
```

<!-- Generado por ejemplos/cap05/comandos.test.ts (snapshot). -->

Ahora el motivo dice qué programa falló y qué necesitaba. Y la precondición dejó de ser un
comentario que alguien puede no leer: es algo que la máquina comprueba, y que un juez puede ver.
Esta es la primera vez en el libro que una idea pasa de estar escrita *para* una persona a estar
escrita *para* la máquina. No va a ser la última.

## 5.6. Leer qué grilla describe un programa

Con lo que vimos, podemos practicar la forma de leer que el libro va a pedirte todo el tiempo.
Veamos este programa:

```ts ejecutable grilla=3x3 id=escalon
function program(c: Cursor): void {
  c.put("black");
  c.move("east");
  c.put("black");
  c.move("north");
  c.put("black");
}
```

Hay dos formas de responder qué hace. La operacional: “pone una negra, se mueve al este, pone una
negra, se mueve al norte, pone una negra”. Es correcta, y no dice nada que el código no diga ya. La
descriptiva: **“dibuja un escalón de tres marcas negras, empezando en la celda actual, y deja el
cursor en el último escalón”**. Esa es la que te sirve. Y viene con su precondición: hay una celda
al este, y al norte de esa hay otra.

Sobre una grilla vacía de 3 por 3, ésta es la grilla que describe:

```text salida=escalon
  +------+------+------+
2 |      |      |      |
1 |      | @ K1 |      |
0 | K1   | K1   |      |
  +------+------+------+
    0      1      2
```
<!-- Generado por ejemplos/cap05/comandos.test.ts, que ejecuta el bloque de arriba. -->

La descripción, la grilla y la precondición juntas son lo que vas a necesitar para juzgar un
programa sin seguir cada paso. Cuando un agente te entregue un programa, ésas son las tres
preguntas: **¿qué grilla describe? ¿Desde qué grillas funciona? ¿Es lo que pedí?**

> **Revisar al agente.** Un agente escribió este programa para “dibujar una línea de tres marcas
> rojas hacia el este y volver al principio”:
> `c.put(“red”); c.move(“east”); c.put(“red”); c.move(“east”); c.put(“red”);
> c.move(“west”); c.move(“west”); c.move(“west”);`. Sin ejecutarlo: ¿qué describe? ¿Desde
> qué grillas termina bien? ¿Es lo que se pidió?

```prediccion
pregunta: El agente pone tres marcas avanzando dos veces al este, y después vuelve tres veces al oeste. Si empieza en la columna 0, ¿qué pasa?
opciones:
  - "Termina bien, con el cursor en la columna 0"
  - "Falla: el tercer `move(\"west\")` quiere salir de la grilla"
  - "Termina bien, con el cursor en la columna 1"
correcta: "Falla: el tercer `move(\"west\")` quiere salir de la grilla"
explicacion: |
  Avanzó dos celdas y quiere volver tres. Si empieza en la columna 0, la vuelta lo saca de la grilla.
  Si empieza más a la derecha, no falla, pero termina una celda antes de donde empezó: no es lo que se pidió.
```

## 5.7. Un primer juez

Hasta ahora, para saber si un programa hizo lo que querías, mirabas la grilla final y la
comparabas con la que tenías en la cabeza. Rune trae herramientas para escribir esa
comparación, de modo que la haga la máquina. A un conjunto de comparaciones que deciden si un
programa está bien lo vamos a llamar **juez**.

Éste es un caso del juez del primer ejercicio del capítulo:

```ts
{
  name: "twoGreens: on a cell that already had marks, adds to them",
  check: ({ twoGreens }) =>
    expectGrid(run(twoGreens, fromText("| @ R1G3 |")), fromText("| @ R1G5 |")),
},
```

<!-- Copiado de ejercicios/cap05-comandos/01-primeras-marcas/judge.ts. -->

`fromText` convierte una grilla escrita como texto en un valor: así escribís las grillas de un
juez a mano, en el mismo formato en que Rune las dibuja. `expectGrid` exige que el
programa haya terminado bien y con exactamente esa grilla. Y `expectFailure` exige que haya
fallado, opcionalmente por un motivo que contenga cierta palabra. Si algo no se cumple, el juez
muestra la grilla esperada y la obtenida una al lado de la otra, en texto: lo puede leer una persona
y lo puede leer un agente.

Los ejercicios del libro vienen con su juez. Lo corrés con `pnpm judge` y la carpeta del ejercicio.
Pero un juez no es sólo una herramienta para corregir ejercicios. Es lo que vas a escribir vos
cuando el que escriba el programa sea otro. Y escribir un buen juez es más difícil de lo que
parece, porque hay que pensar en los casos que el pedido no nombra.

> **Delegar con filtro, en papel.** En el ejercicio `ejercicios/cap05-comandos/03-verde-al-este`
> hay un pedido de dos líneas: poner una marca verde en la celda al este de la actual y volver.
> Antes de mirar ningún programa, te proponemos escribir en papel tu juez: una lista de casos, cada
> uno con su grilla inicial y lo que tiene que pasar. Después podés abrir la respuesta de un agente
> y ver si tus casos la rechazan. Recién al final comparás con el juez del libro.

Cuando tengas tu lista en papel, ésta es la respuesta del agente. Conviene probar tus casos contra ella
antes de tocar **Juzgar**:

```agente ruta=cap05-comandos/03-verde-al-este
```

Este ejercicio es la forma más chica de lo que en el capítulo 1 llamamos *delegar con filtro*.
Todavía no hay un agente de verdad; lo que importa es la parte que es tuya: decir, antes de ver el
código, qué tiene que ser verdad. Si tu lista de casos no rechaza el programa del agente, no es
culpa del agente. Es tu filtro el que dejó pasar el error.

## 5.8. Los tres momentos de este capítulo

> **A mano.** Hay cinco programas para completar: dos verdes, una de cada color, una azul al norte
> y volver, el escalón y pasar una roja al este. Para cada uno, conviene dibujar en papel la grilla
> inicial y la final antes de escribir los comandos.

```ejercicio ruta=cap05-comandos/01-primeras-marcas
```

> **Revisar al agente.** El pedido es marcar la esquina noreste de una grilla de cualquier tamaño, desde cualquier celda.
> Al agente le mostramos un ejemplo de 5 por 5, y su programa funciona perfecto en ese ejemplo.
> La tarea es encontrar qué supuso, en qué grillas falla y qué te dice eso sobre los ejemplos que le
> das a un agente.

```agente ruta=cap05-comandos/02-esquina-noreste
```

> **Delegar con filtro.** El ejercicio de la sección 5.7, `ejercicios/cap05-comandos/03-verde-al-este`.

## Ejercitación

1. **Expresión o comando.** Para cada línea, se pide decir si es una expresión o un comando y, si
   es una expresión, qué valor y de qué tipo describe: `c.put("blue")`; `opposite("east")`;
   `c.hasMarks("red")`; `c.move("south")`; `neighbor({ x: 1, y: 1 }, "south")`; `c.count("green")`;
   `c.goToEdge("west")`.

2. **Qué grilla describe.** Para cada programa, la tarea es dibujar en papel la grilla final sobre
   una grilla vacía de 3 por 3 y escribir una descripción de una oración, sin nombrar comandos:
   (a) `c.goToEdge("east"); c.put("red"); c.goToEdge("north"); c.put("red");`
   (b) `c.put("blue"); c.move("north"); c.move("south"); c.take("blue");`
   (c) `c.move("east"); c.move("north"); c.put("green"); c.move("west"); c.move("south");`

3. **Programas equivalentes.** El programa (b) del ejercicio anterior, ¿es equivalente a un
   programa sin ningún comando? ¿En todas las grillas? ¿Qué pasa si el cursor empieza en la
   fila de arriba?

4. **Precondiciones escondidas.** Se pide escribir la precondición de cada programa del ejercicio 2. ¿Cuál
   no tiene ninguna? ¿Cuál tiene una que no depende del tamaño de la grilla sino de lo que hay en
   las celdas?

5. **Orden.** Te proponemos escribir dos programas de tres comandos cada uno, con los mismos
   comandos en distinto orden, que describan la misma grilla, y después otros dos que describan
   grillas distintas. ¿Qué diferencia hay entre los dos pares?

6. **Comentario o `requires`.** Para el programa (b) del ejercicio 2, la tarea es escribir su
   precondición de las dos formas: como comentario y con `requires`. ¿Qué gana quien usa el programa con la
   segunda? ¿Hay algo que se pierda?

7. **Revisar al agente, en papel.** Un agente escribió un programa para “poner una marca negra en
   cada esquina de una grilla de 4 por 4” y te muestra la grilla final, que está perfecta. Antes
   de aceptarlo, ¿qué más le preguntarías? Se piden tres preguntas concretas.

8. **Tu juez.** Para el pedido “sacar todas las marcas rojas de la celda actual, sabiendo que hay
   exactamente dos”, el ejercicio consiste en escribir en papel un juez de al menos cuatro casos,
   con al menos uno que espere una falla. ¿Qué caso de tu juez rechazaría un programa que saca sólo una?

## Lo que el agente no decide por vos

Desde qué grillas tiene que funcionar el programa, y qué tiene que pasar en las demás. El agente
va a elegir comandos que funcionen en el ejemplo que le diste, y va a suponer el resto. Si el
pedido no dice “desde cualquier celda”, el agente puede suponer que es desde la esquina. Si no dice
qué pasa cuando no hay lugar, puede elegir fallar o puede elegir no hacer nada. La precondición
es parte del pedido, y escribirla es tu trabajo.

## Referencias

- **Microsoft (2025).** *The TypeScript Handbook*. “More on Functions”, sobre el tipo `void`.
  https://www.typescriptlang.org/docs/handbook/2/functions.html
