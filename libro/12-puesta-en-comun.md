---
capitulo: 12
titulo: "Puesta en común: leer un programa ajeno"
parte: "II · Primeros elementos"
bajada: "Un programa entero, escrito por un agente, que funciona en el ejemplo y está mal tres veces. Leerlo por sus nombres, predecir, correrlo, escribir el juez que lo delata y decidir si entra: todo lo de la Parte II, junto."
estado: borrador
publicar: true
---

# 12. Puesta en común: leer un programa ajeno

Este capítulo no presenta ninguna herramienta nueva. Junta las de los capítulos 4 a 11 sobre un
solo programa, de unas ochenta líneas, que le pedimos a un agente. Es un programa razonable: tiene
buenos nombres, comentarios claros y subtareas bien elegidas. Funciona en el ejemplo con el que lo
probó el agente. Y tiene tres errores, de tres clases distintas, más algunas decisiones que nadie
le pidió que tomara.

Al terminar el capítulo vas a haber hecho, de punta a punta, lo que vas a hacer con cada programa
ajeno de acá en adelante: leerlo por sus nombres antes que por sus líneas, predecir qué hace,
correrlo, escribir el juez que lo pone a prueba, separar los errores de las decisiones y, al final,
**decidir si entra**. Esa última decisión es tuya, y es la que este libro quiere entrenar.

## 12.1. El pedido

Supongamos que llevás un registro de algo que se puede contar: cuántos días llovió cada semana,
cuántas personas vinieron a cada clase. Lo tenés anotado en la fila de abajo de una grilla, una
celda por semana, con una marca roja por cada unidad. Y querés verlo como un gráfico. Este es el
pedido que le escribimos al agente, tal cual:

> En la fila de abajo de la grilla hay datos: cada celda tiene una cantidad de marcas rojas.
> Dibujá un gráfico de barras: arriba de cada dato, una barra de marcas azules de esa altura.
> Marcá con verde la punta de la barra más alta. El cursor empieza en la esquina suroeste y tiene
> que terminar ahí.

Con estos datos, por ejemplo, las barras tendrían alturas 1, 3, 2 y 0:

```text salida=datos-del-ejemplo
  +------+------+------+------+
3 |      |      |      |      |
2 |      |      |      |      |
1 |      |      |      |      |
0 | @ R1 | R3   | R2   |      |
  +------+------+------+------+
    0      1      2      3
```

<!-- Generado por ejemplos/cap12/puesta-en-comun.test.ts. -->

Antes de mirar lo que escribió el agente, vale la pena releer el pedido como lo leería alguien que lo tiene que
programar. Hay cosas que no dice:

- **Los empates.** Si dos barras tienen la altura máxima, ¿cuál lleva la marca verde? ¿Las dos?
  ¿La primera?
- **Los ceros.** Si todos los datos son cero no hay barras. ¿Hay “barra más alta”? ¿Dónde va el
  verde?
- **El verde.** ¿Va *en lugar de* la marca azul de la punta, o *además* de ella?
- **Lo que no entra.** Si un dato es más alto que el lugar que hay arriba, ¿qué tiene que pasar?

Ninguna de estas preguntas es rebuscada. Las cuatro aparecen apenas uno intenta escribir el
programa, y el agente las va a contestar todas. Lo que no sabemos todavía es cómo.

> **Para reflexionar.** De las cuatro preguntas, ¿cuál te parece que tiene una respuesta
> “obvia”? ¿Es obvia por el pedido, o porque vos ya imaginaste un gráfico en particular? ¿El agente
> imaginó el mismo?

## 12.2. La respuesta del agente

El agente contestó en segundos. El pedido estaba en castellano y el código vino en inglés, con
nombres y comentarios en inglés: es lo habitual, y es como está escrito todo el código de este
libro. Este es su programa, completo, con dos funciones nuestras al final para cargar los datos del
ejemplo (`putReds` y `loadData`), que no son parte de su respuesta.
En la versión web podés ejecutarlo y recorrer la película paso a paso; **conviene no hacerlo todavía**.

```ts ejecutable grilla=4x4 id=correr-al-agente
// Bar chart. The bottom row holds the data: on each cell, a number of red
// marks. Above each datum goes a bar of blue marks of that height, and the top of the
// tallest bar also gets a green mark. The cursor starts and ends on the south-west
// corner.

/** Describes the datum of the current column: how many red marks are on the cursor's cell. */
function datum(c: Cursor): number {
  return c.count("red");
}

/**
 * Describes the height of the tallest bar: the largest datum on the cursor's row.
 * Precondition: the cursor is on the data row. It ends on the west edge of the row.
 */
export function maxHeight(c: Cursor): number {
  c.goToEdge("west");
  let largest = 0;
  while (c.canMove("east")) {
    if (datum(c) > largest) {
      largest = datum(c);
    }
    c.move("east");
  }
  c.goToEdge("west");
  return largest;
}

/**
 * Draws a bar of `height` blue marks towards the north, starting on the cell above the
 * cursor. If the bar doesn't fit, it draws it up to the edge, so as not to leave the grid.
 * Precondition: the cursor is on the bottom row. It comes back to the cell where it started.
 */
export function drawBar(c: Cursor, height: number): void {
  for (let i = 0; i < height; i++) {
    if (c.canMove("north")) {
      c.move("north");
      c.put("blue");
    }
  }
  c.goToEdge("south");
}

/** Puts a green mark on top of the current column's bar. It starts and ends on the datum. */
function markTop(c: Cursor): void {
  const height = datum(c);
  for (let i = 0; i < height; i++) {
    if (c.canMove("north")) {
      c.move("north");
    }
  }
  c.put("green");
}

/** Draws the current column's bar and, if it's one of the tallest, marks its top. */
function processColumn(c: Cursor, maximum: number): void {
  drawBar(c, datum(c));
  if (maximum > 0 && datum(c) === maximum) {
    markTop(c);
  }
}

/** Draws the bar chart of the bottom row. It ends on the south-west corner. */
export function chart(c: Cursor): void {
  c.goToEdge("south");
  const maximum = maxHeight(c);
  processColumn(c, maximum);
  while (c.canMove("east")) {
    c.move("east");
    processColumn(c, maximum);
  }
  c.goToEdge("west");
}

/** Puts `howMany` red marks on the current cell. (Ours: it loads the example data.) */
function putReds(c: Cursor, howMany: number): void {
  for (let i = 0; i < howMany; i++) {
    c.put("red");
  }
}

/** Loads the data 1, 3, 2 and 0 on the bottom row. (Ours.) It ends on the south-west corner. */
function loadData(c: Cursor): void {
  putReds(c, 1);
  c.move("east");
  putReds(c, 3);
  c.move("east");
  putReds(c, 2);
  c.goToEdge("west");
}

function program(c: Cursor): void {
  loadData(c);
  chart(c);
}
```

Pensemos en tu primera reacción. Probablemente sea alguna de estas dos: “se ve bien, debe funcionar” o
“son muchas líneas, no lo voy a leer entero”. Las dos son la misma tentación: juzgar el programa
por su aspecto. El capítulo 6 ya lo dijo: con agentes, **que el código se vea prolijo no indica
nada**. Un agente escribe prolijo siempre, también cuando se equivoca.

## 12.3. Primera lectura: los nombres

No se empieza por la primera línea. Se empieza por las subtareas: qué piezas hay y qué promete
cada una. Si el programa está bien dividido, como éste, los nombres y los comentarios alcanzan para
entender **qué dice que hace**, sin entrar todavía en **cómo**.

| Subtarea | Qué describe o qué hace | Dónde deja el cursor |
|---|---|---|
| `datum(c)` | El número de marcas rojas de la celda actual | No lo mueve |
| `maxHeight(c)` | El mayor dato de la fila | En el borde oeste de la fila |
| `drawBar(c, height)` | Una barra azul de `height`, arriba del cursor | Donde empezó |
| `markTop(c)` | Una marca verde en la punta de la barra | En el dato, donde empezó |
| `processColumn(c, maximum)` | La barra de la columna, y el verde si es de las más altas | Lo que dejen las dos anteriores |
| `chart(c)` | Todo el gráfico | En la esquina suroeste |

Esta tabla ya es una lectura. Dice cómo encajan las piezas: `chart` es un recorrido de la fila
de datos (capítulo 10), cuyo “procesar el elemento actual” es `processColumn`; antes de
recorrer, calcula la altura máxima con un acumulador (capítulo 11); `processColumn` usa dos
subtareas, y en una de ellas hay una alternativa (capítulo 9).

Y la tabla deja ver algo más: **todo el programa se apoya en la última columna de la tabla**.
`chart` mueve el cursor al este después de cada `processColumn`, confiando en que quedó en la
fila de los datos. Si alguna subtarea no cumple dónde deja el cursor, el recorrido sigue desde otro
lado, y nadie avisa. Ese es el contrato del capítulo 6, y es lo primero que conviene verificar.

> **Leer con atención.** Leer un programa ajeno empieza por sus **contratos**: qué promete cada
> subtarea, qué necesita para funcionar (su precondición) y dónde deja el cursor. Las líneas se
> leen después, para comprobar si cumplen lo que el contrato promete.

Hay una frase en un comentario que merece una marca en el margen: `drawBar` dice “If the bar doesn't
fit, it draws it up to the edge, so as not to leave the grid”, o sea, que si la barra no entra, la
dibuja hasta el borde para no salirse de la grilla. El pedido no decía nada de eso. Es una decisión
del agente, escrita a la vista. Volvemos a ella en la sección 12.6.

## 12.4. Predecir, y después correr

Ahora sí, antes de ejecutarlo, una predicción. No hace falta seguir cada paso: alcanza con usar la
tabla de contratos y mirar con atención las subtareas que se mueven.

```prediccion
pregunta: Con los datos 1, 3, 2 y 0 en una grilla de 4 por 4, ¿qué dibuja el programa del agente?
opciones:
  - "Las barras de 1, 3 y 2, con la punta de la de 3 en verde: lo que se pedía"
  - "Las barras de 1 y de 3, con la punta de la de 3 en verde; la barra de 2 no aparece"
  - "Sólo la barra de 1: el resto del recorrido se pierde"
  - "Nada: falla porque el cursor se sale de la grilla por el norte"
correcta: "Las barras de 1 y de 3, con la punta de la de 3 en verde; la barra de 2 no aparece"
explicacion: |
  `markTop` sube hasta la punta y no vuelve. `processColumn` termina arriba, y `chart` mueve
  el cursor al este por la fila de arriba: ahí `datum(c)` vale 0, así que la tercera columna no
  tiene barra. Después, el `goToEdge("south")` de `drawBar` devuelve el cursor a la fila de
  abajo, y la cuarta columna (que vale 0) se procesa bien.
```

Corrido sobre esos datos, el programa termina bien (`ok`) y deja esta grilla:

```text salida=correr-al-agente
  +------+------+------+------+
3 |      | B1G1 |      |      |
2 |      | B1   |      |      |
1 | B1   | B1   |      |      |
0 | @ R1 | R3   | R2   |      |
  +------+------+------+------+
    0      1      2      3
```
<!-- Generado por ejemplos/cap12/puesta-en-comun.test.ts, que ejecuta el bloque de arriba. -->

Y esto es lo que se pedía:

```text salida=lo-que-se-pedia
  +------+------+------+------+
3 |      | B1G1 |      |      |
2 |      | B1   | B1   |      |
1 | B1   | B1   | B1   |      |
0 | @ R1 | R3   | R2   |      |
  +------+------+------+------+
    0      1      2      3
```

<!-- Generado por ejemplos/cap12/puesta-en-comun.test.ts. -->

Falta la barra de la tercera columna. Es un error que se ve, pero no es un error ruidoso: el
programa no falló, el gráfico tiene barras y una punta verde en el lugar correcto. Alguien que lo
mira de pasada puede pensar que el tercer dato era cero.

## 12.5. El primer error: un contrato roto

La tabla de la sección 12.3 dice que `markTop` “empieza y termina en el dato”. El código dice
otra cosa:

```ts
function markTop(c: Cursor): void {
  const height = datum(c);
  for (let i = 0; i < height; i++) {
    if (c.canMove("north")) {
      c.move("north");
    }
  }
  c.put("green");
}
```

Sube hasta la punta, pone la marca y termina ahí. Es exactamente la clase de error de la sección
6.4: una subtarea que no deja el cursor donde prometió. Y es la de la sección 8.6: una función con
procesamiento que sube a mirar tiene que volver.

Lo interesante es **dónde se nota**. No se nota en `markTop`: la marca verde está bien puesta.
Se nota una columna más tarde, cuando `chart` avanza al este por la fila equivocada y lee un
dato que no es el dato. Y no se nota dos columnas más tarde, porque `drawBar` termina con un
`c.goToEdge("south")` que devuelve el cursor a la fila de abajo, pase lo que pase. Ese `goToEdge`
parece una precaución, y en un sentido lo es: limita el daño a una sola columna. Pero también
**esconde el error**: si `drawBar` hubiera vuelto contando sus pasos, el programa se habría
desarmado de una manera mucho más visible.

> **Leer con atención.** Un contrato roto rara vez se nota en la subtarea que lo rompe. Se nota en
> la que viene después, que confió en él. Por eso, cuando un resultado está mal, la pregunta útil
> no es “¿qué línea dibuja esto?” sino “¿qué promesa no se cumplió antes de llegar acá?”.

El arreglo es devolver el cursor al dato, como prometía el comentario:

```ts
  c.put("green");
  for (let i = 0; i < height; i++) {
    c.move("south");
  }
```

Con ese cambio, el ejemplo da exactamente el gráfico que se pedía. Y acá viene el momento más
peligroso de toda la revisión: el programa *parece* listo. El ejemplo funciona. El error que se veía
está corregido. Es muy tentador decir que entra.

## 12.6. Lo que el ejemplo no prueba

Un ejemplo es una muestra: dice que el programa funciona con esos datos. De los demás no dice nada.
Para saber si entra hace falta un juez con casos elegidos a propósito, y los casos no salen del
programa: salen del pedido, de los contratos y de las preguntas que ya sabés hacer.

> **Delegar con filtro.** Antes de seguir leyendo, te proponemos escribir en papel los casos de un juez para este
> programa: para cada caso, la grilla de antes y lo que tiene que pasar (la grilla de después, o
> una falla). Sirve todo lo de la Parte II:
>
> - Para cada subtarea con contrato, un caso que verifique dónde deja el cursor.
> - Para cada `while`, las tres preguntas del capítulo 10: ¿termina?, ¿procesa el primero?,
>   ¿procesa el último? Y el caso más chico posible.
> - Para cada precondición, un caso que no la cumpla.
> - Para cada pregunta de la sección 12.1, un caso que la conteste.
>
> Conviene seguir recién cuando tengas al menos seis casos.

### El último dato

Apliquemos la tercera pregunta al `while` de la función `maxHeight`:

```ts
  let largest = 0;
  while (c.canMove("east")) {
    if (datum(c) > largest) {
      largest = datum(c);
    }
    c.move("east");
  }
```

En cada vuelta, el ciclo mira la celda actual y *después* se mueve. Cuando el cursor llega a la
última celda, `canMove("east")` da falso y el ciclo termina, **sin mirar la última celda**. Es el
error de la sección 10.3, el del primer y el último elemento, escondido adentro de un acumulador.

```prediccion
pregunta: Con los datos 1, 0 y 2, ¿qué describe la función `maxHeight` del agente?
opciones:
  - "2"
  - "1"
  - "0"
  - "Falla: el cursor se sale por el este"
correcta: "1"
explicacion: |
  El ciclo mira la primera celda (1) y la segunda (0), y sale sin mirar la tercera (2).
  El mayor de lo que miró es 1.
```

En el ejemplo de la sección 12.4 este error no se ve, porque la barra más alta está en la segunda
columna y el último dato es un cero. Hacen falta los casos que lo ponen en evidencia: **el dato más
alto en la última columna**, y el caso más chico, **una fila de una sola columna**, donde el ciclo
no da ninguna vuelta y `maxHeight` describe 0 aunque el dato sea 5. Con datos 1, 0 y 2, el
gráfico pinta de verde la punta de la primera barra, que no es la más alta. Un gráfico que señala
el máximo equivocado es peor que uno que no señala nada.

Vale la pena mirar también el `let largest = 0`. Es la primera decisión de un acumulador (capítulo 11): dónde
empieza. Funciona porque los datos no pueden ser negativos. La versión que empieza con el dato de
la primera celda y después recorre el resto, como en el esquema del capítulo 10, no depende de eso,
y además procesa el último sin pensarlo.

### La barra recortada

Volvamos ahora a la marca que pusiste en el margen. El procedimiento `drawBar` tiene un `if` adentro
del `for`:
si se puede mover al norte, se mueve y pone azul; si no, no hace nada. Veamos qué pasa con una barra de 3 en una
grilla que sólo tiene lugar para 2:

```text salida=barra-recortada
  +------+
2 | B1   |
1 | B1   |
0 | @ R3 |
  +------+
    0
```

<!-- Generado por ejemplos/cap12/puesta-en-comun.test.ts, con el drawBar del agente. -->

Terminó bien, con una barra de 2. El dato dice 3 y el gráfico muestra 2. Es el `if` que esconde
una precondición, de la sección 9.5: el programa no falla, pero la grilla que describe ya no es la
que se pidió. Y `markTop` hace lo mismo, así que la marca verde queda en la punta de la barra
recortada, como si 2 fuera el máximo.

¿Es un error o es una decisión? El agente la escribió en el comentario, así que no la escondió. Pero
el pedido decía “una barra de marcas azules de esa altura”, y una barra de 2 para un dato de 3 no
es eso. **Una decisión documentada que contradice el pedido sigue siendo un error.** Lo que
corresponde, como en el capítulo 5, es declarar la precondición y que el programa se detenga con
un motivo claro cuando no se cumple:

```text salida=barra-con-precondicion
failure: a bar of 3 doesn't fit: there are 2 cells above
  +------+
2 |      |
1 |      |
0 | @ R3 |
  +------+
    0
```

<!-- Generado por ejemplos/cap12/puesta-en-comun.test.ts, con la versión que usa requires. -->

Un gráfico que no se puede dibujar avisa. Un gráfico recortado miente en silencio.

### Juzgarlo

Este es el programa del agente como ejercicio, con el juez del libro. La tarea es correr tus casos y los del
libro, encontrar los tres errores y arreglarlos. El juez tiene once casos; el agente pasa cuatro.

```agente ruta=cap12-puesta-en-comun/01-grafico-de-barras
```

Si mirás cuáles pasa, vas a ver que son el dato más alto en el medio, una barra de 2 que entra, una barra de 0 y todos
los datos en cero. **Son justamente los casos que se parecen al ejemplo.** Un juez armado sólo con
casos parecidos al ejemplo habría aprobado el programa.

## 12.7. Errores y decisiones

Al terminar de revisar quedan dos listas. Conviene escribirlas por separado, porque se tratan
distinto.

**Los errores**: lo que contradice el pedido o un contrato.

| Error | Dónde | Capítulo | Cómo se ve | Qué caso lo atrapa |
|---|---|---|---|---|
| Una subtarea no deja el cursor donde prometió | `markTop` | 6 y 8 | Falta la barra que sigue a la más alta | El ejemplo, o cualquier dato después de un máximo |
| El ciclo no procesa el último | `maxHeight` | 10 y 11 | Verde en la barra equivocada | El máximo en la última columna; una sola columna |
| Un `if` esconde una precondición | `drawBar`, `markTop` | 5 y 9 | Una barra más corta que su dato, sin aviso | Un dato que no entra |

**Las decisiones**: lo que el pedido no decía y el agente resolvió por su cuenta.

| Pregunta | Lo que eligió el agente | Dónde se ve |
|---|---|---|
| Empates | Todas las barras más altas llevan verde | `datum(c) === maximum` en `processColumn` |
| Todos los datos en cero | Ninguna marca verde | `maximum > 0` en `processColumn` |
| El verde | Además del azul, en la misma celda | `markTop` pone verde sin sacar azul |

Las decisiones no son errores. Son razonables, y otra persona podría haber elegido otras. Pero son
**decisiones de producto**, y las tomó el agente sin preguntar. Lo que te toca es una de dos cosas:
aceptarlas o cambiarlas. En los dos casos, el modo de hacerlo es el mismo: **escribir el caso**. El
juez del libro tiene un caso para los empates y otro para los ceros; el día que alguien quiera que
gane la primera barra en un empate, ese caso es el que va a cambiar, y el programa va a tener que
seguirlo. Una decisión que no está en el juez no la tomó nadie: la tomó el agente, y la puede
cambiar el próximo agente sin que nadie se entere.

> **Leer con atención.** Escribir un caso es tomar una decisión. Un juez no sólo atrapa errores:
> también deja por escrito lo que el pedido no decía y alguien tuvo que decidir.

## 12.8. ¿Entra?

Con los tres errores arreglados y las decisiones escritas como casos, el programa entra. No porque
el ejemplo funcione, sino porque podés decir qué tiene que ser verdad y tenés un juez que lo
comprueba.

Lo que hiciste en este capítulo es una revisión, y se puede resumir en una lista corta. Vale la pena guardarla:
la vas a usar con cada programa ajeno de acá en adelante, cambiando Rune por lo que sea.

1. **Los contratos primero.** Los nombres y los comentarios se leen antes que las líneas. Para cada
   subtarea: ¿qué promete, qué necesita, dónde deja el cursor?
2. **Cada función que se mueve, ¿vuelve?** Si promete volver, hay que verificarlo en el código.
3. **Cada `while`, tres preguntas.** ¿Termina? ¿Procesa el primero? ¿Procesa el último?
4. **Cada `for`, ¿cuántas vueltas?** Postes y tramos (capítulo 8).
5. **Cada `if`, ¿esconde una precondición?** Un programa que “no falla nunca” puede estar
   describiendo otra cosa sin avisar.
6. **Cada `switch`, ¿están todos los casos?** Y si hay un `default`, ¿qué tapa? (capítulo 9).
7. **Cada acumulador, sus tres decisiones.** Dónde empieza, cómo se actualiza, cuándo se lee.
8. **Cada pregunta que el pedido no contesta, un caso.** Si no la escribís vos, la contesta el
   agente.
9. **Siempre, el caso más chico y el que no entra.** Una sola celda, una sola columna, un dato que
   no cabe.

Nada de esta lista requiere saber cómo escribe código un agente por dentro. Requiere haber
escrito, vos, los contratos, los recorridos, los acumuladores y las precondiciones de los capítulos
anteriores, y haberte equivocado con ellos. Por eso la Parte II fue casi toda a mano.

## 12.9. Los tres momentos de este capítulo

> **A mano.** La punta verde marca todas las barras más altas. Ahora queremos saber **en qué
> columna** está el dato más alto. Son dos acumuladores en el mismo recorrido, y el empate ya está
> decidido en el contrato.

```ejercicio ruta=cap12-puesta-en-comun/02-la-columna-mas-alta
```

> **Revisar al agente.** El gráfico de barras de este capítulo, con sus tres errores. Si llegaste
> hasta acá leyendo, ya sabés dónde están: el ejercicio es arreglarlos y que el juez pase entero.

> **Delegar con filtro.** Un procedimiento que limpia el gráfico y deja sólo los datos. Esta vez
> el código lo escribe un agente y vos escribís el juez. Su comentario dice que lo probó sobre el
> gráfico del capítulo, y es verdad. Conviene leer el contrato con cuidado: dice “every blue and green mark
> off **the grid**”, todas las marcas azules y verdes de la grilla.

```ejercicio ruta=cap12-puesta-en-comun/03-limpiar-el-grafico
```

```agente ruta=cap12-puesta-en-comun/03-limpiar-el-grafico
```

El agente de este último ejercicio cambió un `while` por un `if`: saca *una* marca azul de cada
celda, no todas. Sobre cualquier gráfico que dibuje `chart` funciona perfecto, porque ahí ninguna
celda tiene más de una azul. Un juez que sólo usa gráficos “reales” como casos lo aprueba. Un juez
que lee el contrato, no.

## 12.10. Lo que la grilla no alcanza a decir

Hay algo raro en todo este capítulo, y conviene decirlo antes de pasar a la Parte III. Los datos
eran “cuántos días llovió cada semana”, pero en el programa no aparece ninguna semana ni ningún
día. Aparecen marcas rojas en una fila. Nosotros decidimos que una marca roja *representa* un día
de lluvia, y que la columna *representa* la semana. El programa no lo sabe.

Esa distancia tiene costos que ya viste. Un dato no puede ser negativo ni tener decimales, porque
no hay marcas negativas. Para saber cuánto vale el tercer dato hay que caminar hasta él. El dato
más alto no se puede “guardar junto con su semana” salvo usando dos variables sueltas, como en el
ejercicio de la columna más alta. Y si mañana queremos registrar, además, la temperatura de cada
semana, no hay dónde: ¿marcas verdes en la misma celda? ¿otra fila?

**El cursor y las marcas ya no alcanzan para describir lo que queremos modelar.** Sirvieron para
aprender a pensar programas: secuencias, subtareas, parámetros, repeticiones, alternativas,
recorridos y memoria. Pero un registro de lluvias no es una fila de marcas: es una lista de semanas,
cada una con sus datos y sus nombres. La Parte III empieza ahí: datos con nombre (registros),
datos que pueden ser de varias formas (variantes), listas, y una grilla cuyas celdas tienen el
contenido que vos decidas. Todo lo que aprendiste sobre contratos, recorridos y acumuladores sigue
valiendo. Lo que cambia es que vas a poder escribir en el programa qué representa cada cosa, y que
el compilador va a poder ayudarte a que no se mezclen.

## Ejercitación

1. **Los contratos, en papel.** Para cada subtarea del programa del agente, se pide su contrato
   completo (qué describe o hace, precondición, dónde deja el cursor) y en qué línea el
   código lo cumple o lo rompe. ¿Cuántos de los seis contratos se cumplen tal como están escritos?

2. **Arreglar de a uno.** Si arreglás sólo el error de `markTop` y corrés el juez, ¿qué casos
   pasan ahora que antes no? ¿Cuáles siguen fallando? Lo mismo con los otros dos errores, de a uno.
   ¿Hay algún caso que necesite los tres arreglos para pasar?

3. **Otro arreglo posible.** Para el error de `markTop` propusimos agregar un `for` que baje.
   Otra persona propone, en cambio, agregar `c.goToEdge("south")` al final. ¿Las dos versiones
   cumplen el contrato? ¿En qué grillas darían distinto? (Pista: el contrato no dice que el dato
   esté en la fila de abajo.)

4. **Cambiar una decisión.** La tarea es cambiar el programa arreglado para que, en un empate, sólo la
   **primera** de las barras más altas lleve verde. Antes de tocar el código, conviene cambiar el caso del
   juez. ¿Podés usar `tallestColumn` del ejercicio 02 como subtarea?

5. **El verde en lugar del azul.** Otra decisión posible es que la punta de la barra más alta sea
   verde *en lugar de* azul. ¿Cómo sería el caso del juez para esa decisión? ¿Qué subtarea cambia?
   ¿Cambia algún contrato?

6. **Un pedido más preciso.** Te proponemos reescribir el pedido de la sección 12.1 de modo que ninguna de las
   cuatro preguntas quede abierta. ¿Cuánto más largo quedó? ¿Hay alguna pregunta que preferirías
   contestar con un caso del juez en lugar de con una frase?

7. **Revisar sin correr.** Podés pedirle a alguien (o a un agente) un programa sobre la grilla que use al
   menos un recorrido y un acumulador: por ejemplo, “en cada fila, dejá en la celda del oeste
   tantas marcas negras como marcas rojas haya en toda la fila”. Antes de ejecutarlo, la idea es aplicar la
   lista de la sección 12.8 y anotar qué encontraste en cada punto. Después, con el juez escrito,
   ¿cuántas de tus sospechas eran errores?

8. **Para discutir.** “Si el programa pasa el juez, entra.” ¿Estás de acuerdo? ¿Qué tendría que
   ser verdad del juez para que la frase fuera cierta? ¿Quién escribe ese juez cuando el programa
   lo escribió un agente?

## Lo que el agente no decide por vos

Si el programa entra. El agente puede escribir un programa entero, con buenos nombres y
comentarios seguros, y probarlo con un ejemplo que funciona. Lo que no puede hacer es saber qué querías
en los empates, ni darse cuenta de que su “precaución” de no salirse de la grilla dibuja un
gráfico que miente. Leer los contratos, preguntarle a cada ciclo si procesa el último, escribir el
caso que no entra y convertir cada decisión que nadie tomó en un caso del juez: eso es revisar, y
la decisión que sale de esa revisión es tuya.

## Referencias

- **Sawady O'Connor, F. (2026).** “Lo que chequeás, no lo que pediste”. blog.ragnagrok.com. Sobre
  por qué un chequeo que es una muestra deja pasar lo que no muestra.
  <https://blog.ragnagrok.com/es/2026-10-30-lo-que-chequeas-no-lo-que-pediste>
- **Sawady O'Connor, F. (2026).** “No desaparece el control, se concentra”. blog.ragnagrok.com.
  Sobre revisar piezas y contratos en lugar de líneas.
  <https://blog.ragnagrok.com/es/2026-10-30-no-desaparece-el-control-se-concentra>
