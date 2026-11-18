---
capitulo: 9
titulo: "Alternativas y booleanos"
parte: "II · Primeros elementos"
bajada: "Programas que eligen qué hacer según cómo está el mundo. El if, el switch exhaustivo y el caso olvidado que el compilador ve, y el if que esconde una precondición en lugar de cumplirla."
estado: borrador
publicar: true
---

# 9. Alternativas y booleanos

Hasta ahora, cada programa hacía siempre lo mismo. Si empezaba en la columna 0 o en la 3, si la
celda tenía marcas o no, ejecutaba los mismos comandos en el mismo orden. Este capítulo presenta
las **alternativas**: programas que eligen entre dos o más caminos según una condición. Al
terminarlo vas a poder escribir condiciones con booleanos, elegir entre varios casos sin olvidarte
ninguno, conseguir que el compilador o el lint te avisen cuando te olvidás uno, y distinguir un
`if` que resuelve un problema de uno que lo esconde.

## 9.1. Preguntas que se contestan con sí o no

En el capítulo 4 aparecieron los **booleanos**: el tipo de los valores `true` y `false`. Los
describen las comparaciones (`3 < 5`, `d === "north"`) y se combinan con tres operaciones: `&&` (y),
`||` (o) y `!` (no). En el capítulo 5 aparecieron preguntas del cursor que describen booleanos:
`c.canMove("east")` describe `true` si el cursor se puede mover al este sin salirse de la
grilla, y `c.hasMarks("red")` describe `true` si en la celda actual hay al menos una marca roja.

Hasta ahora esas preguntas no servían para mucho, porque el programa no podía hacer nada distinto
con la respuesta. Este capítulo es sobre eso: usar la respuesta para elegir.

Antes, un detalle sobre las comparaciones que el compilador cuida por vos. `Direction` es una
variante sin datos, como viste en el capítulo 4: sus valores son exactamente cuatro, `"north"`,
`"east"`, `"south"` y `"west"`. Si comparás una dirección con algo que no es ninguno de esos
cuatro, la comparación describe `false` siempre, y eso casi seguro es un error de tipeo. El
compilador lo rechaza:

```ts rechazado espera=TS2367
function upwards(d: Direction): boolean {
  return d === "up";
}
```

```
error TS2367: This comparison appears to be unintentional because the types 'Direction' and '"up"' have no overlap.
```

<!-- Verificado por check.sh: el bloque de arriba se rechaza con TS2367. -->

El mensaje dice que la comparación “parece no intencional”: el tipo `Direction` y el valor `"up"`
no tienen ningún valor en común. Es el mismo tipo de ayuda que viste en el capítulo 4 con
`Direction`, ahora aplicada a una pregunta.

## 9.2. Elegir entre dos caminos

La forma más simple de alternativa elige entre dos grupos de comandos según una condición:

```ts
if (condition) {
  // commands to run when the condition is true
} else {
  // commands to run when it is false
}
```

Se lee “si la condición se cumple, hacé esto; si no, hacé aquello”. Se ejecuta **uno solo** de los
dos grupos, nunca los dos. El `else` y su grupo se pueden omitir: entonces, si la condición no se
cumple, no se hace nada.

Este programa avanza al este si puede, y si no puede, porque está en el borde, pone una marca negra
donde está. Empieza en la última columna:

```ts ejecutable grilla=3x1 cursor=2,0 id=avanzar-o-marcar
function program(c: Cursor): void {
  if (c.canMove("east")) {
    c.move("east");
  } else {
    c.put("black");
  }
}
```

```text salida=avanzar-o-marcar
  +------+------+------+
0 |      |      | @ K1 |
  +------+------+------+
    0      1      2
```
<!-- Generado por ejemplos/cap09/alternativas.test.ts, que ejecuta el bloque de arriba. -->

En la versión web podés cambiar `cursor=2,0` por `cursor=0,0` en la etiqueta y ejecutarlo otra vez:
el mismo programa, desde otra celda, toma el otro camino.

> **Leer con atención.** Una **alternativa condicional** elige qué comandos ejecutar según el valor
> de una condición booleana. En TypeScript se escribe `if (condición) { … } else { … }`, y se
> ejecuta exactamente uno de los dos grupos.

```prediccion
pregunta: "En una grilla vacía de 1 por 1, este programa pone una roja y después ejecuta `if (c.hasMarks(\"red\")) { c.take(\"red\"); } else { c.put(\"green\"); }`. ¿Cómo queda la celda?"
opciones:
  - "Vacía"
  - "Con una verde"
  - "Con una roja y una verde"
  - "Falla: no hay rojas para sacar"
correcta: "Vacía"
explicacion: |
  Cuando se evalúa la condición ya hay una roja, así que describe true y se ejecuta sólo el primer
  grupo: se saca la roja. El else no se ejecuta, porque de los dos grupos se ejecuta uno solo.
```

### Más de dos caminos

Cuando hay más de dos casos, las alternativas se encadenan: el `else` de una puede ser otra
alternativa. Este procedimiento marca de azul si el cursor está en el borde oeste, de rojo si está
en el borde este, y de verde si está en el medio. El programa lo usa en las tres celdas de una fila:

```ts ejecutable grilla=3x1 id=bordes
function markByEdge(c: Cursor): void {
  if (!c.canMove("west")) {
    c.put("blue");
  } else if (!c.canMove("east")) {
    c.put("red");
  } else {
    c.put("green");
  }
}

function program(c: Cursor): void {
  markByEdge(c);
  c.move("east");
  markByEdge(c);
  c.move("east");
  markByEdge(c);
}
```

```text salida=bordes
  +------+------+------+
0 | B1   | G1   | @ R1 |
  +------+------+------+
    0      1      2
```
<!-- Generado por ejemplos/cap09/alternativas.test.ts, que ejecuta el bloque de arriba. -->

Las condiciones se miran en orden, y se ejecuta el grupo de la primera que se cumple. El orden
importa: en una grilla de una sola columna, el cursor está a la vez en el borde oeste y en el este.
¿De qué color queda la marca? Del de la primera condición que se cumple, la del oeste. Si eso no
es lo que querías, la cadena tiene un caso que nadie decidió.

> **Para reflexionar.** Toda cadena de `if … else if … else` tiene un último `else` que se lleva
> “todo lo demás”. ¿Qué casos caen ahí en `markByEdge`? ¿Los pensaste todos al leerlo, o los
> descubriste ahora?

## 9.3. Condiciones bien escritas

Una condición es una expresión booleana, y se escribe con el mismo cuidado que cualquier otra
expresión. Hay dos vicios muy comunes, en personas y en agentes, que no son errores pero hacen el
programa más difícil de leer.

El primero es comparar un booleano con `true`:

```ts
function hasRedAndBlue(c: Cursor): boolean {
  return c.hasMarks("red") === true && c.hasMarks("blue") === true;
}
```

<!-- Verificado por ejemplos/cap09/booleanos.test.ts. -->

`c.hasMarks("red")` ya describe un booleano. Compararlo con `true` describe el mismo booleano otra
vez. Se lee mejor sin la comparación: `c.hasMarks("red") && c.hasMarks("blue")`.

El segundo es usar una alternativa para elegir entre `true` y `false`:

```ts
function onEastEdge(c: Cursor): boolean {
  if (c.canMove("east")) {
    return false;
  } else {
    return true;
  }
}
```

<!-- Verificado por ejemplos/cap09/booleanos.test.ts. -->

La función entera describe lo mismo que `!c.canMove("east")`. Escribirla así no está mal, pero
obliga a quien lee a recorrer dos caminos para descubrir que la respuesta es la negación de la
pregunta. **Un booleano no necesita un `if` para ser devuelto.**

Estos vicios importan con agentes por una razón concreta: cada línea de más es una línea más para
revisar. Si le pedís a un agente que simplifique, una buena forma de comprobar que no cambió nada es
una tabla con los casos posibles. Para una condición sobre dos preguntas, son cuatro.

### Elegir un valor, no un comando

A veces lo que cambia según la condición no son los comandos, sino un valor. Para eso hay una forma
de alternativa que es una expresión: `condición ? a : b` describe `a` si la condición se cumple, y
`b` si no. Este programa pone verde en las celdas que tienen lugar al este y rojo en la del borde:

```ts ejecutable grilla=2x1 id=ternario
function program(c: Cursor): void {
  c.put(c.canMove("east") ? "green" : "red");
  c.move("east");
  c.put(c.canMove("east") ? "green" : "red");
}
```

```text salida=ternario
  +------+------+
0 | G1   | @ R1 |
  +------+------+
    0      1
```
<!-- Generado por ejemplos/cap09/alternativas.test.ts, que ejecuta el bloque de arriba. -->

`if` elige entre comandos; `? :` elige entre valores. Conviene usar el que corresponde a lo que estás
eligiendo: si los dos caminos sólo difieren en un valor, la expresión condicional lo dice en una
línea.

## 9.4. Alternativa indexada: un caso por valor

Muchas veces la condición no es un sí o un no, sino “cuál de estos valores es”. `Direction` y
`Color` son variantes sin datos: una dirección es una de cuatro, y un color, uno de cuatro. Para eso
hay una alternativa que elige según el valor de una expresión, con un caso para cada valor posible:

```ts ejecutable grilla=3x3 cursor=1,1 id=cuatro-vecinas
function markTowards(c: Cursor, d: Direction): void {
  c.move(d);
  switch (d) {
    case "north":
      c.put("blue");
      break;
    case "east":
      c.put("red");
      break;
    case "south":
      c.put("green");
      break;
    case "west":
      c.put("black");
      break;
  }
  c.move(opposite(d));
}

function program(c: Cursor): void {
  markTowards(c, "north");
  markTowards(c, "east");
  markTowards(c, "south");
  markTowards(c, "west");
}
```

```text salida=cuatro-vecinas
  +----+----+----+
2 |    | B1 |    |
1 | K1 | @  | R1 |
0 |    | G1 |    |
  +----+----+----+
    0    1    2
```
<!-- Generado por ejemplos/cap09/alternativas.test.ts, que ejecuta el bloque de arriba. -->

`switch (d)` mira el valor de `d` y ejecuta los comandos del `case` que coincide. Cada caso termina
con `break`, que dice “hasta acá este caso”. La forma es más larga que una cadena de `if`, pero dice
algo que la cadena no dice: **todos los casos son del mismo tipo de pregunta**, y hay uno por valor.
Y esa forma es la que le permite a la máquina comprobar algo muy valioso: que no falte ninguno.

> **Leer con atención.** Una **alternativa indexada** elige qué hacer según el valor de una
> expresión, con un caso por valor posible. Es **exhaustiva** si tiene un caso para cada valor
> de la variante.

### El caso olvidado

En el capítulo 3 viste al compilador rechazar una función que se olvidaba del verde en un `switch`
sobre colores. La razón era precisa: la función prometía devolver siempre un texto, y por el camino
del verde llegaba al final sin devolver nada. Lo mismo pasa si la función se escribe con una cadena
de `if`:

```ts rechazado espera=TS2366
function colorOf(d: Direction): Color {
  if (d === "north") {
    return "blue";
  } else if (d === "east") {
    return "red";
  } else if (d === "south") {
    return "green";
  }
}
```

```
error TS2366: Function lacks ending return statement and return type does not include 'undefined'.
```

<!-- Verificado por check.sh: el bloque de arriba se rechaza con TS2366. -->

Pero veamos de dónde sale el aviso: del **resultado**. El compilador no sabe que falta el oeste;
sabe que hay un camino que llega al final sin `return`. En un procedimiento no hay resultado que
prometer, y entonces no hay nada que reclamar. Este procedimiento se olvida del oeste y **compila sin
un solo error**:

```ts
function markByDirection(c: Cursor, d: Direction): void {
  switch (d) {
    case "north":
      c.put("blue");
      break;
    case "east":
      c.put("red");
      break;
    case "south":
      c.put("green");
      break;
  }
}
```

```prediccion
pregunta: "El procedimiento `markByDirection` de arriba se olvida del oeste. Con la configuración del libro (TypeScript con strict, más el lint cerrado), ¿quién se da cuenta antes de ejecutarlo?"
opciones:
  - "El compilador"
  - "El lint del libro"
  - "Nadie: se descubre al ejecutarlo con el oeste"
  - "El compilador y el lint"
correcta: "El lint del libro"
explicacion: |
  Al compilador no le falta nada: un procedimiento no promete devolver nada. El lint del libro tiene
  una regla que exige que todo switch sobre una variante tenga un caso para cada uno de sus valores.
```

El que lo ve es el lint. Además de las dos puertas del capítulo 3 (`any` y `as`), el lint del libro
tiene una regla que exige que todo `switch` sobre una variante cubra todos sus valores:

```
error  Switch is not exhaustive. Cases not matched: "west"  @typescript-eslint/switch-exhaustiveness-check
```

<!-- Verificado por ejemplos/cap09/rechazados/procedimiento-sin-oeste.ts (check.sh). -->

El mensaje nombra el caso que falta. Y acá está la diferencia entre las dos formas de escribir la
alternativa: el lint puede revisar el `switch` porque el `switch` **dice** que está eligiendo según
el valor de `d`. Una cadena de `if` no lo dice: cada condición podría ser cualquier cosa, y nadie
puede saber, en general, si entre todas cubren todos los casos. **Elegir el `switch` es elegir una
forma que un filtro puede revisar.**

> **Para ampliar.** El artículo “Un filtro que no se puede apagar”, en blog.ragnagrok.com, compara
> cómo tratan el caso olvidado TypeScript, Rust, Haskell y Scala, con y sin sus opciones más
> estrictas. Un mismo error puede ser rechazado, advertido o aceptado en silencio según el
> lenguaje y la configuración.

### Un caso que no puede pasar

Hay una forma de que el **compilador** mismo vea el caso olvidado, aun en un procedimiento: decirle
explícitamente que, después de los casos, no queda ningún valor posible. El tipo de “ningún valor” se
llama `never`:

```ts rechazado espera=TS2322
function markByDirection(c: Cursor, d: Direction): void {
  switch (d) {
    case "north":
      c.put("blue");
      break;
    case "east":
      c.put("red");
      break;
    case "south":
      c.put("green");
      break;
    default: {
      const impossible: never = d;
      return impossible;
    }
  }
}
```

```
error TS2322: Type '"west"' is not assignable to type 'never'.
```

<!-- Verificado por check.sh: el bloque de arriba se rechaza con TS2322. -->

`default` es el caso de “cualquier otro valor”. Ahí, el programa afirma que `d` es de tipo `never`:
que no puede quedar ningún valor sin tratar. El compilador lo comprueba, y encuentra uno que sí
queda, `"west"`, y lo nombra en el mensaje. Con el caso del oeste agregado, el mismo código compila.
Es un truco, pero es un truco que dice exactamente lo que se quiere decir: “acá no se llega nunca”.
En la Parte III, cuando modeles tus propios tipos, lo vas a usar seguido.

### Un caso que se cae en el siguiente

Por último, el `break`. Si un caso no termina con `break`, la ejecución **sigue** con los comandos
del caso siguiente. Casi nunca es lo que se quiere, y la configuración del libro lo prohíbe:

```ts rechazado espera=TS7029
function markByDirection(c: Cursor, d: Direction): void {
  switch (d) {
    case "north":
      c.put("blue");
    case "east":
      c.put("red");
      break;
    case "south":
      c.put("green");
      break;
    case "west":
      c.put("black");
      break;
  }
}
```

```
error TS7029: Fallthrough case in switch.
```

<!-- Verificado por check.sh: el bloque de arriba se rechaza con TS7029. -->

Sin esa opción, para el norte se pondría una azul **y una roja**, y nadie se enteraría hasta
mirar la grilla con atención.

## 9.5. El `if` que esconde una precondición

Hay un uso de las alternativas que parece prudente y es peligroso. Lo escriben las personas y lo
escriben los agentes, por la misma razón: porque hace que el programa no falle.

Pensemos en un procedimiento que se mueve una celda y marca, con la precondición de que haya lugar.
Alguien lo quiere “más robusto” y le agrega un `if`: si no se puede mover, marca donde está. Ahora,
usémoslo para dibujar una línea de cuatro marcas hacia el este, por error, en una grilla de tres de
ancho:

```ts ejecutable grilla=3x1 id=linea-silenciosa
function goAndMarkRobust(c: Cursor, color: Color): void {
  if (c.canMove("east")) {
    c.move("east");
  }
  c.put(color);
}

function program(c: Cursor): void {
  c.put("red");
  for (let i = 0; i < 3; i++) {
    goAndMarkRobust(c, "red");
  }
}
```

```text salida=linea-silenciosa
  +------+------+------+
0 | R1   | R1   | @ R2 |
  +------+------+------+
    0      1      2
```
<!-- Generado por ejemplos/cap09/alternativas.test.ts, que ejecuta el bloque de arriba. -->

El programa terminó bien. Pero la grilla no tiene una línea de cuatro: tiene una de tres, con dos
marcas en la última celda. El error de quien pidió cuatro celdas en una grilla de tres no
desapareció; se transformó en una grilla rara que alguien va a tener que mirar con cuidado para
entender de dónde salió. Ahora, el mismo programa con el procedimiento que respeta su precondición:

```ts ejecutable grilla=3x1 espera=falla id=linea-que-avisa
function goAndMark(c: Cursor, color: Color): void {
  c.move("east");
  c.put(color);
}

function program(c: Cursor): void {
  c.put("red");
  for (let i = 0; i < 3; i++) {
    goAndMark(c, "red");
  }
}
```

```text salida=linea-que-avisa
failure: can't move east: the cursor is at the edge, at (2, 0)
  +------+------+------+
0 | R1   | R1   | @ R1 |
  +------+------+------+
    0      1      2
```
<!-- Generado por ejemplos/cap09/alternativas.test.ts, que ejecuta el bloque de arriba. -->

Falla, y dice dónde y por qué. **Una falla en el lugar del error es información; un resultado raro
lejos del error es trabajo.** La versión “robusta” no eliminó el error: lo movió a un lugar donde
cuesta más encontrarlo.

> **Leer con atención.** Una precondición dice qué tiene que ser cierto para que un procedimiento
> tenga sentido. Un `if` que, cuando la precondición no se cumple, hace otra cosa en silencio, no
> cumple la precondición: la **esconde**. Si el contrato dice que falla, tiene que fallar.

Eso no quiere decir que preguntar antes de actuar esté mal. `markByEdge`, en la sección 9.2,
pregunta `canMove` y hace cosas distintas según la respuesta, y está bien: su contrato dice qué
hacer en cada caso. La diferencia está en el contrato. Si el borde es un caso previsto, el `if` lo
atiende. Si el borde es un error de quien te llamó, el `if` se lo oculta.

Los agentes tienden a escribir el `if` que esconde, y es comprensible: muchas veces se los evalúa,
o se evalúan a sí mismos, por si el programa termina sin errores. Un `if` así hace que termine sin
errores. El ejercicio de *revisar al agente* de este capítulo es exactamente este caso.

## 9.6. Los tres momentos de este capítulo

> **A mano.** En el ejercicio de abajo (en el repositorio, `ejercicios/cap09-alternativas/01-alternar`)
> escribís `alternate`, que cambia una marca roja por una verde o una verde por una roja, y falla si
> la celda no tiene exactamente uno de los dos colores. Antes de escribir, conviene hacer en papel la tabla de
> las cuatro situaciones posibles: con o sin rojas, con o sin verdes.

```ejercicio ruta=cap09-alternativas/01-alternar
```

> **Revisar al agente.** En el ejercicio de abajo (en el repositorio,
> `ejercicios/cap09-alternativas/02-ir-y-marcar`), un agente escribió el procedimiento `goAndMark`
> y, según su comentario, lo hizo “más robusto”. Vale la pena comparar su comentario con el contrato
> antes de correr el juez.

```agente ruta=cap09-alternativas/02-ir-y-marcar
```

> **Delegar con filtro.** El pedido de `markByDirection` (en el repositorio,
> `ejercicios/cap09-alternativas/03-marcar-segun`) tiene cuatro casos, uno por dirección. Te
> proponemos escribir tu juez en papel antes de ver el programa del agente, que dice haberlo probado “con el norte y con
> el este”.

```ejercicio ruta=cap09-alternativas/03-marcar-segun
```

## Ejercitación

1. **Qué camino.** Para cada programa, en una grilla de 3 por 1 con el cursor en (1, 0), ¿qué
   grupo de comandos se ejecuta y cómo queda la grilla? (a) `if (c.canMove("west")) { c.put("blue"); }`;
   (b) `if (!c.canMove("east")) { c.put("red"); } else { c.put("green"); }`;
   (c) `if (c.canMove("north") || c.canMove("east")) { c.put("black"); }`. Podés comprobarlos en la
   versión web.

2. **Tablas de verdad.** Para `c.hasMarks("red") && !c.hasMarks("green")`, se pide una tabla con
   las cuatro combinaciones de las dos preguntas y el valor de la condición en cada una, y lo
   mismo con `c.hasMarks("red") !== c.hasMarks("green")`. ¿En qué se parecen las dos tablas, y en
   qué se diferencian?

3. **Simplificar.** La tarea es reescribir sin `if` y sin comparar con `true` o `false`:
   `if (c.hasMarks("blue") === false) { return true; } else { return false; }`. Después, con la
   tabla de los dos casos posibles, podés comprobar que tu versión describe lo mismo en los dos.

4. **A mano.** Te proponemos escribir `colorOf(d: Direction): Color` con un `switch`: `"blue"` para `"north"`,
   `"red"` para `"east"`, `"green"` para `"south"` y `"black"` para `"west"`. Si después borrás un caso,
   ¿qué mensaje da el compilador? Y si lo volvés a agregar y borrás otro `return`, ¿el mensaje
   cambia?

5. **El orden de la cadena.** Supongamos que en `markByEdge` se invierte el orden de las dos primeras
   condiciones. ¿Cambia algo en una grilla de 3 por 1? ¿Y en una de 1 por 1? Se pide, para cada
   versión, el contrato completo, incluido qué pasa en una grilla de una sola columna.

6. **Revisar al agente, en papel.** Un agente escribió este procedimiento para poner una marca del
   color que corresponde a la dirección y, según dice, “lo hizo más simple”:

   ```ts
   function markByDirectionSimple(c: Cursor, d: Direction): void {
     if (d === "north") {
       c.put("blue");
     } else if (d === "east") {
       c.put("red");
     } else {
       c.put("green");
     }
   }
   ```

   ¿Para qué direcciones funciona? ¿Qué hace con el oeste? ¿Por qué ni el compilador ni el lint lo
   rechazan? La tarea es reescribirlo de forma que el lint lo pueda revisar.

7. **Para discutir.** “Un programa que nunca falla es mejor que uno que a veces falla.” ¿Qué
   argumento a favor y qué argumento en contra se pueden dar, usando la línea silenciosa de la sección 9.5?

## Lo que el agente no decide por vos

Qué pasa en cada caso, y qué casos hay. Un agente escribe un `if` o un `switch` sin esfuerzo, pero
decidir qué hacer en el borde, con la celda vacía o con los dos colores a la vez es decidir el
contrato, y el contrato es tuyo. También es tuyo elegir formas que un filtro pueda revisar: un
`switch` que el lint comprueba en lugar de una cadena de `if` que nadie comprueba, y una falla que
avisa en lugar de un `if` que esconde.

## Referencias

- **Sawady O'Connor, F. (2026).** “Un filtro que no se puede apagar”. blog.ragnagrok.com.
  <https://blog.ragnagrok.com/es/2026-10-26-un-filtro-que-no-se-puede-apagar>
