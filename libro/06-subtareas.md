---
capitulo: 6
titulo: "Subtareas"
parte: "II · Primeros elementos"
bajada: "Un problema grande se divide en partes con nombre. Cada parte es un comando nuevo con su contrato, y el programa se lee, se escribe y se revisa de a una parte por vez."
estado: borrador
publicar: true
---

# 6. Subtareas

En el capítulo 5 los programas eran listas de comandos del cursor. Con eso se puede dibujar
cualquier cosa, pero a partir de cierto tamaño ya no se puede *pensar* lo que se dibuja. Este
capítulo presenta la herramienta que lo resuelve: dividir el problema en partes, darle a cada
parte un nombre y escribirla aparte. Al terminarlo vas a poder definir tus propios comandos,
escribir el contrato de cada uno, armar un programa a partir de subtareas que todavía no
existen, y revisar un programa ajeno de a una parte por vez.

## 6.1. Cuando los comandos no alcanzan para pensar

Veamos este programa. Antes de seguir leyendo, vale la pena tratar de decir qué dibuja:

```ts ejecutable grilla=5x5 id=escalera-larga
function program(c: Cursor): void {
  c.put("black");
  c.move("east");
  c.put("black");
  c.move("north");
  c.put("black");
  c.move("east");
  c.put("black");
  c.move("north");
  c.put("black");
  c.move("east");
  c.put("black");
  c.move("north");
  c.put("black");
  c.move("east");
  c.put("black");
  c.move("north");
}
```

Son dieciséis comandos, todos conocidos. Ninguno es difícil. Y sin embargo, para saber qué
dibujan hay que seguirlos de a uno, con el dedo o en un papel, y es fácil perderse en el
noveno. Dibuja esto:

```text salida=escalera-larga
  +----+----+----+----+----+
4 |    |    |    |    | @  |
3 |    |    |    | K1 | K1 |
2 |    |    | K1 | K1 |    |
1 |    | K1 | K1 |    |    |
0 | K1 | K1 |    |    |    |
  +----+----+----+----+----+
    0    1    2    3    4
```
<!-- Generado por ejemplos/cap06/subtareas.test.ts, que ejecuta el bloque de arriba. -->

Una escalera de cuatro escalones. Ahora que lo sabés, si volvés a mirar el código vas a ver un patrón
que se repite cada cuatro líneas. Pero el código no lo dice. El patrón está en tu cabeza, no en
el texto. Y si mañana alguien tiene que cambiar la escalera para que tenga escalones de tres
celdas, va a tener que encontrar ese patrón de nuevo, y cambiarlo en cuatro lugares sin
equivocarse en ninguno.

El problema no es la cantidad de comandos. Es que **el programa está escrito en el idioma del
cursor, y el problema está pensado en el idioma de las escaleras**. Lo que falta es una forma
de enseñarle al programa las palabras del problema.

## 6.2. Procedimientos: comandos nuevos

TypeScript permite definir comandos nuevos. Ya lo venías haciendo sin darle nombre: cada
`function program(c: Cursor): void { … }` de los capítulos anteriores definía un comando
llamado `program`. Ahora vamos a definir otros, con nombres que digan lo que hacen, y a
usarlos desde otros.

```ts
function stair(c: Cursor): void {
  c.put("black");
  c.move("east");
  c.put("black");
  c.move("north");
}
```

Leámoslo por partes:

| Parte | Qué dice |
|---|---|
| `function` | Que lo que sigue es una definición |
| `stair` | El nombre del comando nuevo |
| `(c: Cursor)` | Que para hacer su trabajo necesita un cursor, al que adentro va a llamar `c` |
| `: void` | Que es una acción y no describe ningún valor, igual que los comandos del cursor |
| `{ … }` | El cuerpo: los comandos que forman la acción |

Una vez definido, `stair` se usa como cualquier otro comando. Se escribe su nombre y, entre
paréntesis, el cursor con el que tiene que trabajar:

```ts ejecutable grilla=5x5 id=escalera
function stair(c: Cursor): void {
  c.put("black");
  c.move("east");
  c.put("black");
  c.move("north");
}

function program(c: Cursor): void {
  stair(c);
  stair(c);
  stair(c);
  stair(c);
}
```

```text salida=escalera
  +----+----+----+----+----+
4 |    |    |    |    | @  |
3 |    |    |    | K1 | K1 |
2 |    |    | K1 | K1 |    |
1 |    | K1 | K1 |    |    |
0 | K1 | K1 |    |    |    |
  +----+----+----+----+----+
    0    1    2    3    4
```
<!-- Generado por ejemplos/cap06/subtareas.test.ts, que ejecuta el bloque de arriba. -->

Es la misma grilla. Los dos programas son equivalentes, en el sentido del capítulo 5: describen
el mismo resultado. Pero el segundo dice algo que el primero no decía. **Una escalera de cuatro
escalones son cuatro escalones**, y eso ahora está escrito.

> **Leer con atención.** Un **procedimiento** es un comando nuevo que se define dándole un nombre
> a una secuencia de comandos. Usarlo, escribiendo su nombre, describe la misma acción que
> describen los comandos de su cuerpo.

Cuando el programa usa `stair(c)`, decimos que lo **invoca**, o que lo **llama**. Y cuando un
problema se resuelve con procedimientos, a cada uno lo llamamos una **subtarea**: una parte del
problema con nombre propio.

### El cursor se pasa de mano en mano

El `c` merece una aclaración. Un procedimiento no tiene un cursor propio: trabaja con el que le
den. Cuando `program` escribe `stair(c)`, le pasa a `stair` el mismo cursor que él recibió,
y `stair` lo mueve y pone marcas con él. Cuando `stair` termina, el cursor quedó donde
`stair` lo dejó, y `program` sigue desde ahí. Hay un solo cursor y una sola grilla, y los
procedimientos se los van pasando.

Si te olvidás de pasárselo, el compilador te avisa:

```ts rechazado espera=TS2554
function stair(c: Cursor): void {
  c.put("black");
}

function stairs(c: Cursor): void {
  stair();
}
```

```text
error TS2554: Expected 1 arguments, but got 0.
```

<!-- Verificado por check.sh: el bloque ts rechazado de arriba. -->

El mensaje dice que `stair` espera recibir una cosa y le diste cero. En el capítulo 7 vas a
ver que lo que hay entre paréntesis se llama *parámetro*, y que un procedimiento puede pedir más
de uno.

> **Para reflexionar.** Con procedimientos, el lenguaje crece: `stair` no existía y ahora es un
> comando tan válido como `put`. ¿Qué otros comandos le agregarías al cursor para dibujar
> letras? ¿Y para dibujar un damero?

## 6.3. Dividir antes de escribir

En la sección anterior escribimos `stair` primero y la escalera después. Para problemas
chicos da lo mismo. Para problemas grandes conviene el orden inverso: **escribir primero el
programa entero en términos de subtareas que todavía no existen**, y recién después escribir
cada una.

Pensemos así una guarda de tres baldosas, como las de un piso: roja, azul y roja, una al
lado de la otra. Antes de pensar en comandos del cursor, se puede escribir esto:

```ts rechazado espera=TS2304
function frieze(c: Cursor): void {
  redTile(c);
  nextTile(c);
  blueTile(c);
  nextTile(c);
  redTile(c);
}
```

El compilador lo rechaza, con razón: `redTile` no existe.

```text
error TS2304: Cannot find name 'redTile'.
```

<!-- Verificado por check.sh: el bloque ts rechazado de arriba. -->

Pero leído como texto, el programa ya está resuelto. Dice exactamente lo que hay que hacer, y
cualquiera puede revisar si es correcto sin saber todavía cómo se dibuja una baldosa. Lo que
falta son tres problemas más chicos, cada uno con un nombre que dice qué es.

Para que compile, alcanza con declarar las subtareas con el cuerpo vacío y, arriba de cada una,
lo que tiene que hacer. A ese armazón lo vamos a llamar **esqueleto**: el programa con todas sus
partes nombradas y ninguna escrita. Después se completa cada parte por separado, y cada una se
puede probar sola.

```ts
/** Draws a 2 by 2 red tile with the current cell as its south-west corner, and comes back. */
function redTile(c: Cursor): void {
  // to do
}
```

Esta forma de trabajar tiene una ventaja que va más allá del orden. Te obliga a decidir **qué**
hace cada parte antes de pensar **cómo** lo hace. Y esa decisión es la que importa: si las partes
están bien elegidas, escribirlas es fácil; si están mal elegidas, ninguna cantidad de código lo
arregla.

> **Para ampliar.** No todo el mundo piensa así, y no está mal. Hay quien arma un programa de
> arriba hacia abajo, con un plan, y hay quien lo arma probando piezas y juntándolas. Las dos
> formas son legítimas, y las dos terminan, si salen bien, en un programa dividido en partes con
> nombre. La distinción la plantearon Sherry Turkle y Seymour Papert en 1990. El artículo “Bricoleurs y planificadores”, en blog.ragnagrok.com, cuenta de dónde viene
> esa distinción y qué tiene que ver con trabajar con agentes.

## 6.4. El contrato de una subtarea

Un nombre promete algo. `stair` promete un escalón. Pero un escalón ¿de cuántas celdas? ¿Hacia
dónde sube? ¿Y dónde deja el cursor al terminar? El nombre no lo dice, y la última pregunta es
justo la que decide si la escalera sale bien.

Veamos esta otra versión. También dibuja un escalón de dos marcas negras, igual que la primera:

```ts ejecutable grilla=5x5 id=escalera-plana
function stair(c: Cursor): void {
  c.put("black");
  c.move("east");
  c.put("black");
}

function program(c: Cursor): void {
  stair(c);
  stair(c);
  stair(c);
  stair(c);
}
```

```prediccion
pregunta: ¿Qué dibuja este programa en la grilla de 5 por 5?
opciones:
  - "La misma escalera de cuatro escalones"
  - "Una línea horizontal en la fila de abajo"
  - "Una falla, porque el cursor se sale de la grilla"
correcta: "Una línea horizontal en la fila de abajo"
explicacion: |
  Este escalón deja el cursor sobre su segunda marca, en la misma fila.
  El siguiente escalón empieza ahí, así que nunca se sube: los cuatro quedan en la fila 0,
  y cada escalón pone una marca encima de la última del anterior.
```

```text salida=escalera-plana
  +------+------+------+------+------+
4 |      |      |      |      |      |
3 |      |      |      |      |      |
2 |      |      |      |      |      |
1 |      |      |      |      |      |
0 | K1   | K2   | K2   | K2   | @ K1 |
  +------+------+------+------+------+
    0      1      2      3      4
```
<!-- Generado por ejemplos/cap06/subtareas.test.ts, que ejecuta el bloque de arriba. -->

No es una escalera: es una línea, con marcas dobles donde un escalón empieza sobre el final del
anterior. Cada escalón está bien dibujado. Lo que cambió es un acuerdo que el nombre no decía:
dónde queda el cursor. El primer `stair` deja el cursor listo para el escalón siguiente. El
segundo lo deja sobre su última marca. Los dos son razonables, y con los dos la escalera
“funciona”: compila y no falla. Sólo que con el segundo no es una escalera.

Por eso una subtarea, además de nombre, necesita un **contrato**: lo que promete a quien la use.

> **Leer con atención.** El **contrato** de un procedimiento dice qué efecto tiene sobre la
> grilla, qué precondición necesita y dónde deja el cursor. Quien escribe el procedimiento se
> compromete a cumplirlo; quien lo usa, puede confiar en él sin leer su cuerpo.

En este libro el contrato se escribe en un comentario arriba del procedimiento:

```ts
/**
 * Draws a stair of two black marks, the current cell and the one to the east, and leaves the
 * cursor on the cell north of the second mark, where the next stair starts.
 *
 * Precondition: there is a cell to the east, and north of that one there is another.
 */
function stair(c: Cursor): void {
  c.put("black");
  c.move("east");
  c.put("black");
  c.move("north");
}
```

El contrato tiene tres partes, y las tres importan:

- **El efecto.** Qué marcas agrega o saca, y dónde.
- **La precondición.** Desde qué grillas funciona. Ya la viste en el capítulo 5: si el
  procedimiento usa comandos parciales, tiene una, aunque nadie la escriba.
- **Dónde termina el cursor.** Es la que más se olvida, porque al mirar el dibujo no se ve. Y es
  la que hace que las subtareas encajen o no.

Con el contrato escrito, la escalera se puede revisar sin leer el cuerpo de `stair`. Si
`stair` deja el cursor donde empieza el siguiente, cuatro escalones seguidos son una escalera.
Eso es todo lo que hay que saber. **El contrato es lo que permite usar una parte sin mirarla.**

> **Para reflexionar.** El capítulo 1 preguntaba, frente al pedido “dibujá un cuadrado rojo”,
> dónde quedaba el lápiz al terminar (el cursor, diríamos ahora). ¿Te parecía una pregunta importante entonces? ¿Y ahora?

## 6.5. Nombres

Un procedimiento sin contrato todavía se puede entender si el cuerpo es corto. Un procedimiento
mal nombrado, en cambio, engaña desde cada lugar donde se usa. El que lee `frieze` no ve el cuerpo
de `redTile`: ve el nombre, y confía.

Comparemos estas dos versiones de la misma guarda:

```ts
function frieze(c: Cursor): void {
  part1(c);
  move2(c);
  part2(c);
  move2(c);
  part1(c);
}
```

```ts
function frieze(c: Cursor): void {
  redTile(c);
  nextTile(c);
  blueTile(c);
  nextTile(c);
  redTile(c);
}
```

Hacen lo mismo. Pero la primera obliga a leer el cuerpo de cada subtarea para saber qué dibuja
la guarda, y la segunda no.

Como viste en el capítulo 3, el código de este libro está escrito en inglés. Nada de esta sección
depende de eso: un buen nombre es bueno en el idioma en que esté escrito el código, y uno malo es
malo en cualquiera. Lo que importa es que quien lea el programa entienda qué hace cada parte sin
abrirla. Algunos criterios que ayudan:

| En lugar de | Mejor | Por qué |
|---|---|---|
| `part1`, `step2`, `helper` | `redTile` | Un número de orden, o una palabra genérica, no dice qué hace |
| `moveMovePut` | `markEast` | El nombre dice *qué* se logra, no *cómo*: si el cuerpo cambia, el nombre sigue siendo cierto |
| `doTile`, `makeTile` | `redTile` | Todo procedimiento “hace” algo (*do*, *make*); la palabra no agrega nada |
| `rt` | `redTile` | Una abreviatura obliga a recordar qué quería decir |

Hay un criterio que resume los otros: **el nombre tiene que seguir siendo cierto aunque cambies
el cuerpo**. `moveMovePut` deja de serlo apenas alguien encuentra una forma mejor de hacer lo
mismo. `markEast` no.

### Nombres antes que comentarios

Si un nombre necesita un comentario que explique qué hace, probablemente es un mal nombre. El
comentario de un procedimiento no está para repetir el nombre ni para contar el cuerpo línea por
línea. Está para lo que el nombre no puede decir: el contrato. Dónde termina el cursor, qué
precondición tiene, qué pasa si ya había marcas.

Un comentario que narra el código, en cambio, envejece mal. Cuando alguien cambia el cuerpo y se
olvida del comentario, el comentario sigue diciendo lo de antes, y ahora miente. Un nombre
también puede mentir, pero miente en cada lugar donde se usa, y eso hace que alguien lo note.

> **Para reflexionar.** Los agentes suelen escribir muchos comentarios, a veces uno por línea.
> ¿Esos comentarios son un contrato o una narración? ¿Cuál de las dos cosas te sirve para revisar
> el código?

## 6.6. La forma del código

El código tiene, además de lo que dice, una forma: dónde van los saltos de línea, cuánto se
corre cada línea hacia la derecha (la **indentación**), dónde van los espacios. A la máquina la
forma le da igual. A quien lee, no: la indentación muestra qué comandos están dentro de qué
procedimiento sin tener que contar llaves.

Durante mucho tiempo, la forma del código fue una señal. Un programa desprolijo, con la
indentación mal y nombres de una letra, solía ser un programa escrito con apuro, y valía la pena
revisarlo con más cuidado. Esa señal ya no funciona. Las herramientas que acomodan la forma
automáticamente, y los agentes, que escriben siempre con una forma impecable, hicieron que todo
el código se vea prolijo. **Que un programa se vea ordenado no dice nada sobre si es correcto.**
La escalera plana de la sección 6.4 estaba perfectamente indentada.

Lo que sigue diciendo algo es lo que ninguna herramienta acomoda sola: cómo está dividido el
problema, qué nombres tienen las partes y si cada parte cumple su contrato. Ahí es donde conviene
poner la atención.

## 6.7. Subtareas y agentes

Hasta acá, las subtareas parecen una cuestión de prolijidad. Con agentes son otra cosa: son la
forma de poder revisar lo que escriben.

Un agente puede entregarte, en un minuto, un programa de cuatrocientas líneas. Leerlo línea por
línea, siguiendo el cursor, no es una opción. Pero si el programa está dividido en diez subtareas
con nombre y contrato, revisar se convierte en otras dos preguntas, mucho más chicas. Primero:
¿el programa principal, leído como una lista de subtareas, resuelve el problema? Segundo: ¿cada
subtarea cumple su contrato? La primera pregunta se responde leyendo diez líneas. La segunda se
puede responder de a una subtarea, y en buena parte puede responderla un juez.

Los jueces de los ejercicios de este capítulo están hechos así. El de la guarda no comprueba sólo
el dibujo final: comprueba cada subtarea contra su contrato, por separado. Si `redTile` no
deja el cursor donde dice, el juez lo detecta aunque la guarda, por casualidad, salga bien. El
artículo “No desaparece el control, se concentra”, en blog.ragnagrok.com, desarrolla esta idea:
revisar un programa hecho de piezas con contrato cuesta en proporción a las piezas, no a las
líneas.

Y hay un error típico que ahora podés reconocer. Un agente que escribe un programa grande puede
cambiar el contrato de una subtarea sin avisar, porque le resultaba más cómodo, y después
compensarlo en otro lado. El programa funciona en el ejemplo que el agente probó, y en ningún otro.
Eso es exactamente lo que pasa en el ejercicio de la bandera, más abajo.

> **Leer con atención.** Revisar el trabajo de un agente empieza por las subtareas: si la
> división es razonable, si los nombres dicen la verdad y si cada parte cumple su contrato. El
> código de cada parte viene después, y muchas veces lo revisa mejor un juez que una persona.

## 6.8. Los tres momentos de este capítulo

> **A mano.** La guarda de la sección 6.3, ya dividida en subtareas con su contrato. La tarea es
> completar cada una; vas a ver que `frieze` no cambia.

```ejercicio ruta=cap06-subtareas/01-guarda
```

> **Revisar al agente.** El pedido era una bandera verde, negra y verde que funcione desde
> cualquier celda. El agente la probó en el ejemplo, y en el ejemplo funciona. Conviene comparar
> el contrato de sus subtareas con el del esqueleto antes de correr nada.

```agente ruta=cap06-subtareas/02-bandera
```

> **A mano.** La cruz, sin esqueleto: esta vez decidir las subtareas, y escribir su contrato, es
> parte del ejercicio.

```ejercicio ruta=cap06-subtareas/03-cruz
```

## Ejercitación

1. **Qué dibuja.** Sin ejecutarlo, ¿cómo describirías en una oración lo que dibuja la escalera de la sección
   6.2 si se cambia el cuerpo de `program` por `stair(c); stair(c);`? ¿Cuál es la
   precondición de esa escalera más corta?

2. **Contratos.** Te proponemos escribir el contrato completo (efecto, precondición, dónde termina el cursor) de
   la segunda versión de `stair`, la que dibuja la escalera plana. Es un contrato perfectamente
   válido. ¿Para qué otro dibujo sería la subtarea adecuada?

3. **Nombres.** Para cada procedimiento, ¿qué nombre sería mejor, y por qué?
   (a) uno que pone una marca roja en la celda actual y otra en la del norte, y vuelve, llamado
   `redRed`; (b) uno que lleva el cursor a la esquina suroeste, llamado `step1`; (c) uno que
   dibuja una baldosa verde y se llama `makeGreenTileTwoByTwo`.

4. **De arriba hacia abajo.** La tarea es escribir, en papel, el esqueleto de un programa que dibuje una casa
   en una grilla de 5 por 5: un cuadrado de 3 por 3 de marcas negras como paredes y una marca roja
   arriba como techo. Sólo el programa principal y el contrato de cada subtarea, sin escribir
   ningún cuerpo.

5. **Dónde termina el cursor.** Se piden dos versiones de una subtarea `columnOfTwo`, que pone
   dos marcas azules, la actual y la del norte. En una, el cursor vuelve a la celda de abajo; en
   la otra, queda arriba. Para cada versión, el ejercicio pide el programa que dibuja tres columnas de dos
   separadas por una celda vacía. ¿Cuál de los dos programas es más fácil de leer?

6. **Comentarios.** Un agente escribió este comentario arriba de `redTile`:
   `// First puts a red mark, then moves east and puts another, then moves north and puts another,
   then west and puts another, and finally goes back south.` ¿Qué le falta para ser un contrato?
   ¿Qué tiene que sobra?

7. **Revisar en dos pasos.** Podés pedirle a un agente un programa que dibuje la letra E en
   una grilla de 4 por 5, dividido en subtareas con contrato. Antes de mirar los cuerpos, conviene leer sólo
   el programa principal y los contratos: ¿resuelven el problema? Después, ¿cada subtarea
   cumple su contrato? ¿En cuál de los dos pasos encontraste más problemas?

## Lo que el agente no decide por vos

Cómo se divide el problema. Un agente puede proponer una división, y a veces es buena. Pero las
partes que elijas son las palabras con las que vas a pensar, revisar y pedir cambios en ese
programa de ahora en adelante. Si la división es la del agente y no la entendés, cada revisión
futura va a empezar por reconstruirla. Y el contrato de cada parte, en especial dónde termina el
cursor, es un acuerdo: si no lo escribís vos, el agente lo elige, y puede elegir uno distinto en
cada parte.

## Referencias

- **Sawady O'Connor, F.** Artículos en blog.ragnagrok.com: [“Bricoleurs y planificadores”](https://blog.ragnagrok.com/es/2026-10-26-bricoleurs-y-planificadores) (2026) y
  [“No desaparece el control, se concentra”](https://blog.ragnagrok.com/es/2026-10-30-no-desaparece-el-control-se-concentra) (2026).
- **Turkle, S. y Papert, S. (1990).** Epistemological Pluralism: Styles and Voices within the
  Computer Culture. *Signs*, 16(1), 128-157.
