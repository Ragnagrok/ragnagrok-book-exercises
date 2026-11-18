---
capitulo: 10
titulo: "Repetición condicional y recorridos"
parte: "II · Primeros elementos"
bajada: "Repetir mientras se cumpla una condición, sin saber de antemano cuántas veces. Por qué un ciclo puede no terminar, y el esquema de recorrido: la forma que tienen casi todos los programas que procesan muchas cosas."
estado: borrador
publicar: true
---

# 10. Repetición condicional y recorridos

Hasta ahora, cada repetición sabía de antemano cuántas veces iba a ejecutar su cuerpo: tres, diez,
`length`. Este capítulo presenta la repetición que no lo sabe: la que repite **mientras** se cumpla
una condición. Al terminarlo vas a poder escribir programas que funcionan en grillas de cualquier
tamaño, decir si un ciclo termina y por qué, y reconocer en un programa ajeno el **esquema de
recorrido**, con sus cuatro partes y sus dos errores clásicos: el primer elemento y el último.

## 10.1. Cuando no sabés cuántas veces

Pensemos en este pedido: “poné una marca roja en la última celda de la fila, la del borde este”. En
una grilla de 5 de ancho, desde la columna 0, alcanza con moverse cuatro veces al este. En una
grilla de 8, siete. El programa que escribiste para la de 5 no sirve para la de 8, y al revés: en
una grilla de 3, cuatro pasos al este terminan en una falla.

La cantidad de pasos no es un dato del problema. Depende de la grilla, y la grilla la conocés
recién al ejecutar. Lo que sí sabés es **cuándo parar**: cuando el cursor ya no se puede mover al
este. Ésa es una condición, y el cursor la puede responder con `canMove("east")`.

TypeScript tiene una forma de repetir que se apoya en una condición en lugar de en una cantidad:

```ts
while (condition) {
  // body
}
```

Se lee “mientras la condición se cumpla, hacé el cuerpo”. Antes de cada vuelta, el programa mira
la condición. Si describe `true`, ejecuta el cuerpo una vez y vuelve a mirar. Si describe `false`,
sigue con lo que viene después del `while`. El cuerpo puede ejecutarse muchas veces, una sola, o
ninguna: si la condición es falsa desde el principio, el cuerpo no se ejecuta nunca.

> **Leer con atención.** La **repetición condicional** ejecuta un comando una y otra vez mientras
> una condición sea verdadera. La cantidad de vueltas no está escrita en el programa: la decide el
> estado del mundo en el momento de ejecutarlo.

Con eso, el pedido de la marca en el borde este se escribe así:

```ts ejecutable grilla=5x1 id=al-borde-este
function program(c: Cursor): void {
  while (c.canMove("east")) {
    c.move("east");
  }
  c.put("red");
}
```

```text salida=al-borde-este
  +------+------+------+------+------+
0 |      |      |      |      | @ R1 |
  +------+------+------+------+------+
    0      1      2      3      4
```
<!-- Generado por ejemplos/cap10/recorridos.test.ts, que ejecuta el bloque de arriba. -->

En la versión web podés cambiar el ancho de la grilla en el bloque y volver a ejecutarlo. El mismo
programa sirve para cualquier ancho, incluido el de una sola columna. En ese caso el cuerpo del
`while` no se ejecuta ni una vez, y la marca queda en la celda donde empezó el cursor, que ya era la
del borde.

> **Para reflexionar.** Rune ya trae `goToEdge("east")`, que hace exactamente lo que hace
> este `while`. ¿Por qué te parece que el libro lo escribe igual? ¿Qué ganás sabiendo cómo se
> escribiría una operación que ya te dan hecha?

### `for` y `while`

En el capítulo 8 viste la repetición con una cantidad: `for (let i = 0; i < n; i++)`. Las dos
formas repiten, pero no son intercambiables en lo que dicen.

Un `for` con cantidad dice cuántas veces. Si `n` es 4, el cuerpo se ejecuta 4 veces, pase lo que
pase en el mundo. Un `while` dice hasta cuándo, y no se compromete con un número.

**Conviene elegir la forma que dice lo que sabés.** Si el problema trae el número (“una línea de 3”), un
`for`. Si el problema trae una condición (“hasta el borde”, “hasta encontrar una roja”), un `while`.
Escribir un `while` donde va un `for` obliga al lector a deducir un número que vos ya sabías; y
escribir un `for` donde va un `while` obliga a inventar un número que nadie sabe.

## 10.2. Un ciclo que no termina

El `for` con cantidad tiene una propiedad tranquilizadora: termina. Después de `n` vueltas, se
acabó. El `while` no da esa garantía. Veamos este programa, que quiere pintar de rojo toda la fila:

```ts ejecutable grilla=3x1 espera=colgado id=sin-avanzar
function program(c: Cursor): void {
  c.put("red");
  while (c.canMove("east")) {
    c.put("red");
  }
}
```

```prediccion
pregunta: ¿Cuántas marcas rojas deja este programa en una grilla de 3 por 1?
opciones:
  - "3: una por celda"
  - "1: sólo la de la primera celda"
  - "Ninguna cantidad: el programa no termina"
  - "El compilador lo rechaza"
correcta: "Ninguna cantidad: el programa no termina"
explicacion: |
  El cuerpo del `while` pone una marca pero nunca mueve el cursor. La condición pregunta
  siempre lo mismo, sobre la misma celda, y la respuesta es siempre `true`.
```

El cuerpo pone una marca, pero no mueve el cursor. Al volver a mirar la condición, el cursor sigue
en la columna 0 y todavía se puede mover al este. La condición sigue siendo verdadera. Y lo va a
seguir siendo para siempre, porque nada en el cuerpo cambia lo que la condición pregunta.

El compilador no lo rechaza: el programa está bien escrito, en el sentido de que respeta todas las
reglas del lenguaje. Tampoco hay una falla: ninguna operación se pide fuera de su precondición. El
programa simplemente **no termina**. Rune cuenta cada operación del cursor y, si un
programa pasa de 10.000, lo corta y lo informa como colgado (`"hung"`):

```text salida=sin-avanzar
hung
  +---------+---------+---------+
0 | @ R5000 |         |         |
  +---------+---------+---------+
    0         1         2
```
<!-- Generado por ejemplos/cap10/recorridos.test.ts, que ejecuta el bloque de arriba. -->

Las 5000 marcas en la primera celda son la huella del problema: cada vuelta pregunta una vez y
pone una vez, y a las 10.000 operaciones Rune dijo basta.

### Lo que Rune no puede detectar

El corte por cantidad de pasos es una red de seguridad, no una detección. Un programa que da
10.001 pasos y después termina bien también queda cortado. Y un programa que no le habla al cursor,
como `while (true) {}`, no da pasos que Rune pueda contar: en la versión web lo corta un
reloj, y en tu computadora se queda trabado hasta que lo interrumpas.

¿No se podría hacer algo mejor? ¿Un programa que mire otro programa y diga si termina? La respuesta
es que no, y es uno de los resultados más importantes de la computación. Del trabajo de Alan Turing
de 1936 se sigue que no existe ningún programa capaz de decidir, para cualquier programa y
cualquier entrada, si ese programa termina (Turing, 1936). Hoy se lo conoce como el **problema de
la detención**. Se pueden escribir programas que lo deciden para *algunos* casos, y las
herramientas de análisis lo hacen. Pero ninguno puede decidirlo para todos.

**Que un ciclo termine no lo garantiza el lenguaje. Lo tenés que poder argumentar vos.** Y un
agente que escribe un `while` tampoco te lo garantiza: puede escribir un ciclo que termina en todos
los ejemplos que probó y no en otro.

### Cómo se argumenta que un ciclo termina

La forma clásica de argumentar que un ciclo termina es encontrar algo que se achica en cada vuelta
y que no se puede achicar para siempre (Floyd, 1967). En el programa de la marca en el borde, ese
algo es **la distancia del cursor al borde este**: es un número natural, cada vuelta lo baja en 1
(porque el cuerpo mueve el cursor al este), y la condición deja de cumplirse justo cuando llega a 0.
Un número natural que baja de a uno llega a 0 en una cantidad finita de vueltas. El ciclo termina.

En el programa colgado, la distancia al borde no cambia nunca. No hay nada que se achique. Ahí está
el error, dicho de forma que se puede buscar en cualquier ciclo.

> **Leer con atención.** Para argumentar que un `while` termina, hace falta una medida que (1) sea un
> número natural mientras la condición se cumple, (2) baje en cada vuelta del cuerpo y (3) cuando no
> pueda bajar más, haga falsa la condición. Si esa medida no aparece, conviene desconfiar del ciclo.

En la mayoría de los ciclos de este libro la medida es una distancia: cuántas celdas faltan hasta un
borde, cuántas filas quedan por recorrer. En otros es una cantidad: cuántas marcas quedan por sacar.
Encontrarla suele tomar un segundo. No encontrarla es una señal que vale la pena atender.

## 10.3. El esquema de recorrido

Hay una clase de problemas que aparece todo el tiempo: hacer algo con **cada uno** de los elementos
de un conjunto. Pintar cada celda de una fila. Contar las marcas de cada celda de la grilla.
Revisar cada factura del mes, cada alumno de un curso, cada línea de un archivo. A un programa que
resuelve uno de estos problemas lo vamos a llamar **recorrido**.

Los recorridos tienen casi siempre la misma forma, y conviene aprenderla como una forma, con sus
partes, en lugar de reinventarla cada vez. Tiene cuatro partes:

1. **Empezar**: ubicarse en el primer elemento.
2. **Procesar el actual**: hacer con el elemento lo que el problema pide.
3. **Preguntar si quedan elementos**: si hay uno siguiente.
4. **Pasar al siguiente**.

Y se arman siempre del mismo modo:

```ts ejecutable grilla=3x4 cursor=1,2 id=esquema-columna
// The traversal scheme, with one subtask per part.
// This traversal puts a black mark on every cell of the cursor's column.

function start(c: Cursor): void {
  c.goToEdge("south");
}

function processCurrent(c: Cursor): void {
  c.put("black");
}

function moreLeft(c: Cursor): boolean {
  return c.canMove("north");
}

function goToNext(c: Cursor): void {
  c.move("north");
}

function program(c: Cursor): void {
  start(c);
  processCurrent(c);
  while (moreLeft(c)) {
    goToNext(c);
    processCurrent(c);
  }
}
```

```text salida=esquema-columna
  +------+------+------+
3 |      | @ K1 |      |
2 |      | K1   |      |
1 |      | K1   |      |
0 |      | K1   |      |
  +------+------+------+
    0      1      2
```
<!-- Generado por ejemplos/cap10/recorridos.test.ts, que ejecuta el bloque de arriba. -->

`program` es el esquema puro. No dice nada de columnas ni de marcas negras: eso lo dicen las
cuatro subtareas. Con otras subtareas, el mismo esquema pinta una fila, cuenta azules o busca una
roja. Por eso vale la pena aprenderlo con nombres: cuando leas un recorrido ajeno, vas a poder
preguntar cuál es cada parte, aunque el autor no las haya separado.

> **Leer con atención.** Un **recorrido** procesa cada elemento de un conjunto, uno por vez. Su
> esquema tiene cuatro partes: empezar, procesar el actual, preguntar si quedan elementos y pasar al
> siguiente. El primer elemento se procesa antes del ciclo; cada vuelta del ciclo pasa al siguiente
> y lo procesa.

En la práctica casi nadie escribe las cuatro subtareas por separado cuando cada una es una sola
línea. La misma columna negra, escrita de corrido, queda así:

```ts
c.goToEdge("south");
c.put("black");
while (c.canMove("north")) {
  c.move("north");
  c.put("black");
}
```

Son las mismas cuatro partes, en el mismo orden. Lo importante no es que estén en funciones
separadas, sino que **vos las puedas señalar**.

### El primer elemento y el último

Veamos dónde está la subtarea `processCurrent` en el esquema: una vez antes del `while` y una vez
adentro, después de pasar al siguiente. Parece repetido. ¿No sería más prolijo procesar una sola
vez, adentro del ciclo? Probemos:

```ts ejecutable grilla=1x4 id=se-olvida-la-ultima
function program(c: Cursor): void {
  c.goToEdge("south");
  while (c.canMove("north")) {
    c.put("black");
    c.move("north");
  }
}
```

```prediccion
pregunta: En una grilla de 1 por 4, ¿cuántas celdas quedan con una marca negra?
opciones:
  - "4"
  - "3"
  - "1"
  - "Ninguna: el ciclo no se ejecuta"
correcta: "3"
explicacion: |
  El ciclo da tres vueltas: en cada una procesa la celda actual y pasa a la siguiente. Después de
  la tercera, el cursor está en la última celda, pero ya no se puede mover al norte: el ciclo
  termina sin procesarla.
```

```text salida=se-olvida-la-ultima
  +----+
3 | @  |
2 | K1 |
1 | K1 |
0 | K1 |
  +----+
    0
```
<!-- Generado por ejemplos/cap10/recorridos.test.ts, que ejecuta el bloque de arriba. -->

La última celda quedó sin marca. El ciclo procesa y después pregunta si hay siguiente; cuando el
cursor llega a la última celda, la pregunta da `false` y el ciclo termina antes de procesarla. En
una grilla de una sola fila el error es todavía más visible: el ciclo no da ninguna vuelta y no se
procesa nada.

En el esquema hay un elemento más que pasos: si la columna tiene 4 celdas, hay 4 celdas para
procesar pero sólo 3 pasos para dar entre ellas. Por eso el esquema procesa la primera afuera del
ciclo y después, en cada vuelta, da un paso y procesa. Cuatro procesamientos, tres pasos.

**Los dos errores clásicos de un recorrido son olvidarse del primer elemento y olvidarse del
último.** Los dos producen programas que funcionan “casi siempre”, y los dos se ven enseguida con el
caso más chico posible: una grilla de una sola celda.

> **Para reflexionar.** El programa que se olvida de la última celda no falla, no se cuelga y deja
> una grilla razonable. Si sólo lo miraras funcionando sobre una grilla de 8 por 8, ¿te darías
> cuenta de que falta una fila? ¿Qué caso habrías tenido que probar?

## 10.4. Recorridos de recorridos

Pintar toda la grilla es un recorrido de filas: empezar en la fila de abajo, procesar la fila,
preguntar si hay otra arriba, subir. Y “procesar la fila” es, a su vez, un recorrido de celdas.
Un recorrido adentro de otro.

La forma de no perderse es la de siempre: una subtarea por recorrido. El recorrido de celdas va en
una función que pinta una fila; el recorrido de filas la usa como su `processCurrent`. Cada
función tiene un solo `while`, y cada `while` se puede revisar por separado: ¿empieza bien?
¿procesa el primero? ¿termina? ¿procesa el último?

Hay un detalle que el recorrido de afuera tiene que cuidar: dónde deja el cursor el de adentro. Si
pintar una fila deja el cursor en el borde este, el recorrido de filas tiene que tenerlo en cuenta
(subir desde el borde este sirve igual, porque la siguiente fila vuelve a empezar desde el oeste).
Es parte de lo que una subtarea promete: no sólo qué hace, sino dónde deja el cursor. En los
recorridos anidados es donde más se nota cuando esa promesa no está escrita.

> **A mano.** En los dos ejercicios de abajo vas a escribir primero el recorrido de una fila y
> después el de la grilla entera, usando el primero como subtarea. Antes de escribir cada uno,
> conviene anotar en papel sus cuatro partes.

```ejercicio ruta=cap10-recorridos/01-pintar-la-fila
```

```ejercicio ruta=cap10-recorridos/02-pintar-la-grilla
```

> **Revisar al agente.** Le pedimos a un agente el mismo programa para pintar la grilla. Su
> subtarea por fila está bien y su comentario describe exactamente lo que hay que hacer. Antes de
> juzgarlo, vale la pena ejecutarlo en papel sobre una grilla de 3 por 2 y sobre una de 4 por 1, y comparar su
> `while` con el esquema de la sección 10.3.

```agente ruta=cap10-recorridos/02-pintar-la-grilla
```

El error del agente es el de la sección anterior, un nivel más arriba: su recorrido de filas se
olvida de la última. Su comentario no lo delata. El comentario dice lo que había que
hacer; el código hace otra cosa. **Un comentario describe una intención, no un comportamiento**, y
cuando revisás código ajeno lo que se juzga es el comportamiento.

## 10.5. Recorridos de búsqueda

No todos los recorridos procesan todos los elementos. Algunos buscan uno: la primera celda con una
marca roja, la primera fila vacía, el primer alumno sin nota. Un **recorrido de búsqueda** termina
cuando encuentra lo que busca, y la condición del `while` cambia de pregunta: ya no es “¿quedan
elementos?” sino “¿todavía no lo encontré?”.

Este programa prepara una grilla con una marca verde en la columna 3 y después la busca desde el
oeste:

```ts ejecutable grilla=5x1 id=buscar-verde
function goToFirstGreen(c: Cursor): void {
  while (!c.hasMarks("green")) {
    c.move("east");
  }
}

function program(c: Cursor): void {
  // Set up: a green mark on column 3, and back to the west.
  c.goToEdge("east");
  c.move("west");
  c.put("green");
  c.goToEdge("west");
  // Search.
  goToFirstGreen(c);
}
```

```text salida=buscar-verde
  +------+------+------+------+------+
0 |      |      |      | @ G1 |      |
  +------+------+------+------+------+
    0      1      2      3      4
```
<!-- Generado por ejemplos/cap10/recorridos.test.ts, que ejecuta el bloque de arriba. -->

¿Termina `goToFirstGreen`? Con la medida de la sección 10.2: la distancia del cursor a la marca
verde baja en cada vuelta, y cuando llega a 0 la condición se hace falsa. Pero ese argumento supone
algo: **que hay una marca verde al este**. Si no la hay, la medida no existe. ¿Qué pasa entonces?

```ts ejecutable grilla=4x1 espera=falla id=buscar-sin-verde
function goToFirstGreen(c: Cursor): void {
  while (!c.hasMarks("green")) {
    c.move("east");
  }
}

function program(c: Cursor): void {
  goToFirstGreen(c);
}
```

```text salida=buscar-sin-verde
failure: can't move east: the cursor is at the edge, at (3, 0)
  +---+---+---+---+
0 |   |   |   | @ |
  +---+---+---+---+
    0   1   2   3
```
<!-- Generado por ejemplos/cap10/recorridos.test.ts, que ejecuta el bloque de arriba. -->

El programa falla, y está bien que falle: pidió algo imposible. Pero el motivo dice `can't move
east`, que es verdad y no explica nada. Quien lea ese motivo va a buscar un error de
movimiento, cuando lo que pasó es que no había nada que buscar.

Una búsqueda tiene una precondición: que lo buscado exista. Como viste en el capítulo 5, una
precondición se puede escribir con `requires`, y así la falla dice lo que de verdad pasó:

```ts ejecutable grilla=4x1 espera=falla id=buscar-con-requiere
function goToFirstGreen(c: Cursor): void {
  while (!c.hasMarks("green")) {
    requires(c.canMove("east"), "there is no green mark to the east");
    c.move("east");
  }
}

function program(c: Cursor): void {
  goToFirstGreen(c);
}
```

```text salida=buscar-con-requiere
failure: there is no green mark to the east
  +---+---+---+---+
0 |   |   |   | @ |
  +---+---+---+---+
    0   1   2   3
```
<!-- Generado por ejemplos/cap10/recorridos.test.ts, que ejecuta el bloque de arriba. -->

Hay una tercera opción, que parece más segura y es la peor de las tres: el `if` que esconde la
precondición, de la sección 9.5. Preguntar si se puede mover antes de moverse y, si no se puede, no
hacer nada. El programa nunca se sale de la grilla. Pero si
no hay ninguna verde, la condición del `while` sigue siendo verdadera, el cuerpo no hace nada, y el
ciclo no termina. Se cambió una falla con un buen motivo por un programa colgado.

**Evitar que un programa falle no es lo mismo que hacerlo correcto.** Una falla con un buen motivo
es información. Un programa colgado, o uno que sigue de largo con un resultado inventado, no
informa nada.

> **Delegar con filtro, en papel.** En el ejercicio de abajo, el pedido es una búsqueda con su
> precondición escrita. Antes de ver ningún programa, te proponemos escribir en papel tu juez: casos con su grilla
> inicial y lo que tiene que pasar. Después, podés ejecutar en papel la versión del agente contra tus
> casos. Su comentario promete que nunca se cae de la grilla, y es verdad. ¿Alguno de tus casos lo
> rechaza igual?

```ejercicio ruta=cap10-recorridos/03-buscar-una-roja
```

```agente ruta=cap10-recorridos/03-buscar-una-roja
```

## 10.6. Tres preguntas para cada `while`

Los agentes escriben ciclos con mucha soltura, y la mayoría está bien. Pero un ciclo mal escrito
compila, muchas veces funciona en el ejemplo que se probó, y no avisa. Cuando revises un `while` ajeno,
conviene hacer siempre las mismas tres preguntas:

1. **¿Termina?** La clave es la medida que se achica. Si no la encontrás, o si depende de que exista algo
   (una marca, un elemento), ¿qué pasa cuando ese algo no existe?
2. **¿Procesa el primero?** Lo que importa es qué pasa antes de la primera vuelta.
3. **¿Procesa el último?** Lo que importa es qué pasa en la última vuelta y justo después.

Y para las tres hay un caso de prueba que casi siempre las pone en evidencia: **el más chico
posible**. Una grilla de una sola celda, una fila de una sola columna, una búsqueda donde lo buscado
está en el primer lugar o no está.

> **Para reflexionar.** En los dos ejercicios con agente de este capítulo, el agente escribió un
> comentario correcto y seguro de sí mismo. ¿En cuál de los dos te habría bastado con leer el
> comentario para encontrar el error? ¿Qué te dice eso sobre dónde mirar cuando revisás?

## Ejercitación

1. **¿`for` o `while`?** Para cada pedido, ¿corresponde un `for` con cantidad o un `while`?
   ¿Por qué? (a) poner 5 marcas azules en la celda actual; (b) ir hasta el borde norte; (c) sacar
   todas las marcas rojas de la celda actual; (d) dibujar una línea de 4 celdas al este; (e) moverse
   al este hasta encontrar una celda vacía.

2. **La medida.** Para cada uno de estos ciclos, ¿cuál es la medida que se achica? Si no hay
   ninguna, ¿por qué no termina?

   ```ts
   while (c.hasMarks("red")) {
     c.take("red");
   }
   ```

   ```ts
   while (c.canMove("north")) {
     c.move("north");
     c.move("south");
   }
   ```

   ```ts
   while (!c.hasMarks("blue")) {
     c.put("blue");
   }
   ```

3. **A mano.** Te proponemos escribir `takeAllReds(c: Cursor)`, que saca todas las marcas rojas de la celda
   actual y no toca las demás. ¿Tiene precondición? Podés probarla en la versión web con una celda que
   tenga `R3G1`.

4. **Las cuatro partes.** La tarea es escribir un recorrido que ponga una marca azul en cada celda de la
   diagonal que sale de la esquina suroeste hacia el noreste, en una grilla cuadrada, e identificar en
   tu código las cuatro partes del esquema. ¿Qué cambia si la grilla no es cuadrada?

5. **El caso más chico.** Si se ejecuta en papel el programa que se olvida de la última celda (sección 10.3)
   sobre una grilla de 1 por 1, ¿qué pasa? Después, el ejercicio pide corregirlo y volver a
   ejecutarlo sobre la misma grilla.

6. **Revisar al agente.** Un agente escribió este recorrido para “poner una marca verde en cada
   celda de la fila, de este a oeste”:

   ```ts
   function greensEastToWest(c: Cursor): void {
     c.goToEdge("east");
     while (c.canMove("west")) {
       c.move("west");
       c.put("green");
     }
   }
   ```

   Si le hacemos las tres preguntas de la sección 10.6, ¿qué celda queda sin marca? ¿Cuál es el caso de
   prueba más chico que lo revela?

7. **Búsqueda con precondición.** Se pide `goToFirstBlackNorth(c: Cursor)`, que mueve el cursor
   al norte hasta la primera celda con una marca negra, contando la actual, y falla con un motivo
   claro si no hay ninguna. ¿En qué se parece tu motivo al de la sección 10.5?

8. **Para discutir.** “Si el agente escribe el ciclo y los tests pasan, no hace falta que yo
   piense si termina.” ¿Qué argumento en contra se puede dar usando el resultado de Turing y el ejercicio
   de la búsqueda?

## Lo que el agente no decide por vos

Si un ciclo termina y por qué. Un agente puede escribir un `while` que funciona en todos los ejemplos
que probó y que se cuelga en el primero que no se le ocurrió, y ninguna herramienta puede
decidirlo por vos en todos los casos. Lo que sí podés hacer es exigir el argumento: cuál es la
medida que se achica, qué pasa con el primer elemento, qué pasa con el último y qué pasa cuando lo
buscado no está. Si el agente no te lo puede dar, o si su respuesta no coincide con su código,
el ciclo no está revisado.

## Referencias

- **Floyd, R. W. (1967).** Assigning Meanings to Programs. *Proceedings of Symposia in Applied
  Mathematics*, 19, 19-32.
- **Turing, A. M. (1936).** On Computable Numbers, with an Application to the
  Entscheidungsproblem. *Proceedings of the London Mathematical Society*, s2-42(1), 230-265.
