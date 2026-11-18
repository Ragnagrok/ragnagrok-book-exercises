---
capitulo: 8
titulo: "Repetición simple y funciones"
parte: "II · Primeros elementos"
bajada: "Repetir un comando una cantidad de veces sin escribirlo esa cantidad de veces, contar bien las vueltas, y darle nombre a una expresión para que describa un valor a partir de otros."
estado: borrador
publicar: true
---

# 8. Repetición simple y funciones

Hasta ahora, si querías que el cursor hiciera algo cinco veces, tenías que escribirlo cinco veces.
Este capítulo presenta la primera forma de repetir: hacer algo una **cantidad fija** de veces. Y
presenta las **funciones**, que son a las expresiones lo que los procedimientos son a los
comandos: una forma de darles nombre y dejarles huecos. Al terminarlo vas a poder escribir
repeticiones que hacen exactamente las vueltas que tienen que hacer (ni una más, ni una menos),
escribir funciones que describen valores, y reconocer el error más común de todos los que tienen
que ver con contar.

## 8.1. Diez veces lo mismo

Pensemos en este pedido: “poné cinco marcas rojas en la celda actual”. Con lo que sabés hasta ahora,
el programa es éste:

```ts ejecutable grilla=1x1 id=cinco-a-mano
function program(c: Cursor): void {
  c.put("red");
  c.put("red");
  c.put("red");
  c.put("red");
  c.put("red");
}
```

Funciona. Pero tiene tres problemas, y los tres crecen con el número.

El primero es obvio: si el pedido dice cincuenta, son cincuenta líneas. El segundo es más sutil:
para saber qué hace el programa, hay que **contar** las líneas. El número cinco no aparece escrito
en ningún lado; está implícito en la cantidad de renglones. El tercero es el que más importa en este
libro: para revisar el programa, no alcanza con contar. Hay que leer cada línea y comprobar que
todas dicen lo mismo, porque una sola distinta (un `"red"` que dice `"blue"`, un `put` que dice
`take`) cambia el resultado.

Un agente no tiene ningún problema en escribir cincuenta líneas iguales. Lo hace en un instante y
sin aburrirse. El problema lo tiene quien lo revisa. **Un programa que repite a mano esconde el
número que importa y multiplica lo que hay que leer.**

## 8.2. Repetir una cantidad de veces

TypeScript tiene una forma de decir “hacé esto cinco veces” sin escribirlo cinco veces:

```ts ejecutable grilla=1x1 id=cinco-rojas
function program(c: Cursor): void {
  for (let i = 0; i < 5; i++) {
    c.put("red");
  }
}
```

```text salida=cinco-rojas
  +------+
0 | @ R5 |
  +------+
    0
```
<!-- Generado por ejemplos/cap08/repeticion.test.ts, que ejecuta el bloque de arriba. -->

La primera línea es la que hace falta mirar con cuidado. En este libro la vamos a usar siempre con
la misma forma, y conviene leerla como una sola unidad:

```ts
for (let i = 0; i < n; i++) {
  body
}
```

Se lee “repetí `n` veces el cuerpo”. El cuerpo es lo que va entre las llaves: uno o más comandos,
que se ejecutan en orden, completos, en cada vuelta. El número de vueltas es `n`, y es lo único que
cambia de una repetición a otra. En el programa de arriba, `n` es 5.

Las piezas de la primera línea tienen su función, y vale la pena conocerlas aunque casi siempre se
escriban igual. `i` es un nombre que lleva la cuenta de las vueltas: empieza en 0 (`let i = 0`),
aumenta en uno al final de cada vuelta (`i++`), y la repetición sigue mientras `i < n` describa
`true`. Cuando `i` llega a `n`, se termina. El nombre `i` cambia de valor mientras el programa
corre, cosa que hasta ahora ningún nombre hacía: los nombres que conocés, los de `const`, describen
siempre el mismo valor. Por eso se declara con `let` y no con `const`. Los nombres que cambian son
el tema del capítulo 11; por ahora alcanza con usar `i` como contador y no tocarlo dentro del
cuerpo.

> **Leer con atención.** Una **repetición simple** ejecuta un mismo cuerpo de comandos una cantidad
> de veces que se conoce antes de empezar. En TypeScript la escribimos
> `for (let i = 0; i < n; i++) { … }`, y se lee “repetí `n` veces”.

El cuerpo puede tener más de un comando. Este programa repite cuatro veces dos comandos, poner y
moverse, y deja una línea de cuatro marcas:

```ts ejecutable grilla=6x1 id=linea-con-lugar
function program(c: Cursor): void {
  for (let i = 0; i < 4; i++) {
    c.put("red");
    c.move("east");
  }
}
```

```text salida=linea-con-lugar
  +----+----+----+----+----+----+
0 | R1 | R1 | R1 | R1 | @  |    |
  +----+----+----+----+----+----+
    0    1    2    3    4    5
```
<!-- Generado por ejemplos/cap08/repeticion.test.ts, que ejecuta el bloque de arriba. -->

Podés observar dónde terminó el cursor: no en la última celda marcada, sino en la siguiente. En cada
vuelta el cuerpo pone y después se mueve, y la última vuelta también se mueve. Este detalle va a
volver en la sección 8.4, y no para bien.

> **Para reflexionar.** El programa de cinco líneas y el de la repetición describen la misma
> grilla. ¿Son el mismo programa? ¿En qué sentido sí y en qué sentido no? Si un agente te entregara
> cualquiera de los dos, ¿cuál revisarías más rápido, y por qué?

### Repetir es componer

La repetición no reemplaza a los procedimientos: se combina con ellos. Su cuerpo puede llamar a
cualquier procedimiento, y un procedimiento puede tener una repetición adentro. Ésta es una de las
formas en que crecen los programas: piezas chicas que se repiten, dentro de piezas más grandes que
también se repiten. El ejercicio de la sección 8.7 lo usa para pintar un rectángulo entero a partir
de un procedimiento que pinta una sola fila.

## 8.3. Repetir y parametrizar, juntos

En el capítulo 7 quedó pendiente `threeReds`: tres veces `c.put("red")`, una abajo de la otra.
Ahí vimos que lo que cambia entre `threeReds` y una hipotética `fiveReds` no es un valor en un
lugar fijo, sino cuántas veces aparece un comando, y que eso no se resuelve con un hueco. Ahora
tenemos la herramienta que lo resuelve. Pero la confusión entre las dos ideas vuelve a aparecer en
cuanto las dos están a mano, así que vale la pena mirarla una vez más desde este lado.

```prediccion
pregunta: "Reescribiste `threeReds` con un `for` que da 3 vueltas. Ahora necesitás poner siete marcas rojas, y en otro lugar del programa, dos. ¿Qué le falta a `threeReds`?"
opciones:
  - "Otra repetición, para repetir la repetición"
  - "Un parámetro para la cantidad, que la repetición use como su `n`"
  - "Nada: alcanza con llamarlo varias veces"
  - "Cambiar el 3 por un 7"
correcta: "Un parámetro para la cantidad, que la repetición use como su `n`"
explicacion: |
  La repetición ya está: lo que falta es un hueco. Cambiar el 3 por un 7 sirve para el siete y rompe
  el dos. Llamarlo varias veces sólo da múltiplos de tres. Con un parámetro `amount`, el mismo
  procedimiento sirve para cualquier número.
```

La repetición resolvió una parte del problema: ya no hay que escribir el comando tantas veces como
marcas. Pero el número de vueltas quedó fijo, escrito en el `for`. Para que cambie de un uso a otro
hace falta, además, un hueco. Las dos herramientas se combinan: este procedimiento tiene dos
huecos, el color y la cantidad, y una repetición que usa la cantidad como número de vueltas:

```ts ejecutable grilla=1x1 id=poner-varias
function putSeveral(c: Cursor, color: Color, amount: number): void {
  for (let i = 0; i < amount; i++) {
    c.put(color);
  }
}

function program(c: Cursor): void {
  putSeveral(c, "blue", 2);
  putSeveral(c, "red", 3);
}
```

```text salida=poner-varias
  +--------+
0 | @ B2R3 |
  +--------+
    0
```
<!-- Generado por ejemplos/cap08/repeticion.test.ts, que ejecuta el bloque de arriba. -->

Leído descriptivamente, el programa describe una celda con dos marcas azules y tres rojas. No hace
falta seguir las cinco vueltas para saberlo. Alcanza con saber qué describe `putSeveral`, que dice
su nombre y confirman sus parámetros.

## 8.4. Contar bien

Si hay un error que todos los programadores cometieron alguna vez, y que los agentes cometen
también, es contar mal las vueltas de una repetición. Tiene un nombre en inglés, *off-by-one*: el
error de a uno. El programa da una vuelta de más o una de menos. Casi siempre compila, casi siempre
parece funcionar, y casi siempre falla en el borde.

```prediccion
pregunta: "¿Cuántas marcas pone `for (let i = 1; i < 5; i++) { c.put(\"red\"); }`?"
opciones:
  - "5"
  - "4"
  - "6"
  - "Ninguna: el compilador lo rechaza"
correcta: "4"
explicacion: |
  `i` empieza en 1 y la repetición sigue mientras `i < 5`: las vueltas son con i igual a 1, 2, 3 y 4.
  Cuatro. Empezar en 0 y comparar con `<` es lo que hace que el número de vueltas sea exactamente
  el número escrito.
```

La forma `for (let i = 0; i < n; i++)` tiene una virtud: da exactamente `n` vueltas, y el `n` está
escrito. Cada variación cambia la cuenta. Con `i <= n` son `n + 1`. Empezando en 1 y con `i < n`,
son `n - 1`. Por eso en este libro usamos siempre la misma forma: no porque las otras estén
prohibidas, sino porque la forma fija se revisa de un vistazo, y cada variación obliga a contar.

### Los postes y los tramos

Pero aunque el `for` dé exactamente las vueltas que dice, el error de a uno tiene otra fuente, que
no está en la repetición sino en el problema. Un alambrado de cuatro tramos necesita cinco postes.
Una línea de cuatro celdas necesita cuatro marcas, pero sólo tres pasos para ir de la primera a la
última.

El programa de la línea de la sección 8.2 da cuatro pasos. En una grilla con lugar de sobra, eso no
se nota: el cuarto paso deja el cursor en una celda vacía, más allá de la línea. Pero en una grilla
de exactamente cuatro celdas de ancho, el mismo programa falla:

```ts ejecutable grilla=4x1 espera=falla id=linea-justa
function program(c: Cursor): void {
  for (let i = 0; i < 4; i++) {
    c.put("red");
    c.move("east");
  }
}
```

```text salida=linea-justa
failure: can't move east: the cursor is at the edge, at (3, 0)
  +------+------+------+------+
0 | R1   | R1   | R1   | @ R1 |
  +------+------+------+------+
    0      1      2      3
```
<!-- Generado por ejemplos/cap08/repeticion.test.ts, que ejecuta el bloque de arriba. -->

Las cuatro marcas quedaron puestas. Lo que falló fue el último paso, que nadie necesitaba. Éste es
el patrón típico de este error: el programa hace todo bien, y después se pasa.

> **Revisar al agente.** Supongamos que le pediste a un agente “una línea roja de cuatro celdas hacia
> el este” y te devolvió el programa de arriba. Lo probó en la grilla de 6 por 1 de la sección 8.2,
> y funcionó. ¿Qué tendría que haber probado para encontrar el error? ¿Cómo se lo dirías, en una
> oración, para que lo corrija sin que tengas que escribir vos el código?

Una forma de escribirlo bien es separar la primera marca de las demás: la primera se pone sin
moverse, y cada una de las otras tres viene precedida por un paso. Cuatro marcas, tres pasos:

```ts ejecutable grilla=4x1 id=linea-sin-pasarse
function program(c: Cursor): void {
  c.put("red");
  for (let i = 0; i < 3; i++) {
    c.move("east");
    c.put("red");
  }
}
```

```text salida=linea-sin-pasarse
  +------+------+------+------+
0 | R1   | R1   | R1   | @ R1 |
  +------+------+------+------+
    0      1      2      3
```
<!-- Generado por ejemplos/cap08/repeticion.test.ts, que ejecuta el bloque de arriba. -->

Ninguna de las dos versiones es “la correcta” en general. Las dos describen una línea de cuatro
marcas; lo que cambia es **dónde termina el cursor** y, por lo tanto, cuánto lugar necesita. La
primera necesita una celda más allá de la línea. La segunda termina sobre la última marca. Es la
misma situación que la del escalón del capítulo 6: dos versiones razonables que dibujan lo mismo y
dejan el cursor en lugares distintos. Lo que no puede pasar es que el procedimiento no diga cuál de
las dos hace.

> **Leer con atención.** Cuando un procedimiento repite pasos, su contrato tiene que decir dónde
> termina el cursor, y su precondición tiene que pedir exactamente el lugar que necesita. El error
> de a uno vive en la distancia entre lo que el contrato dice y lo que el código hace.

### Cuando las piezas no encajan

El error de a uno se vuelve más difícil de ver cuando una pieza que repite se usa como subtarea de
otra. Cada pieza, mirada sola, está bien. El error aparece en el encaje: una pieza termina en un
lugar y la siguiente supone que empezó en otro.

> **A mano.** El ejercicio de abajo (en el repositorio,
> `ejercicios/cap08-repeticion/01-cuadrado-de-color`) pide dos procedimientos: `line`, que marca
> `length` celdas hacia una dirección y deja el cursor en la celda **siguiente** a la última, y
> `square`, que dibuja el borde de un cuadrado usando cuatro líneas. Antes de escribir, conviene contar en
> papel, para un cuadrado de lado 3: ¿cuántas celdas tiene el borde? ¿De qué largo tiene que ser
> cada una de las cuatro líneas para que ninguna esquina se marque dos veces?

```ejercicio ruta=cap08-repeticion/01-cuadrado-de-color
```

> **Revisar al agente.** Le pedimos el mismo ejercicio a un agente. Su `line` está bien escrita y
> dibuja exactamente `length` celdas. Antes de correr el juez, vale la pena leer el comentario de su `line` y
> compararlo con el contrato del esqueleto: es la tercera parte del contrato del capítulo 6, la que
> más se olvida. Después podés dibujar en papel lo que hace su `square(c, "red", 3)`, mirando con
> atención las esquinas.

```agente ruta=cap08-repeticion/01-cuadrado-de-color
```

El cuadrado del agente se **ve** bien: es el borde de un cuadrado de lado 3. Pero cada esquina
tiene dos marcas, porque cada línea empieza sobre la celda donde terminó la anterior, y las dos la
marcan. El juez lo atrapa porque el pedido dice “exactamente una marca” por celda, y lo comprueba
celda por celda. Una persona que mira la grilla, en cambio, puede no notarlo: una celda con una
marca y una con dos se distinguen por un solo dígito, `R1` y `R2`. Es el mismo error de la
línea justa, mudado de lugar: en vez de un paso de más, una marca de más.

### Un número que no es una cantidad

Hay una segunda trampa, propia de TypeScript, y se ve en cuanto la cantidad de vueltas viene de un
parámetro. El tipo `number` no distingue entre enteros y no enteros: `2.5` es un `number` tan
válido como `3`. ¿Qué hace una repetición si le pedís 2,5 vueltas?

```prediccion
pregunta: "¿Cuántas marcas azules pone `for (let i = 0; i < 2.5; i++) { c.put(\"blue\"); }`?"
opciones:
  - "2"
  - "3"
  - "2,5: la última es media marca"
  - "Ninguna: el compilador rechaza el 2.5"
correcta: "3"
explicacion: |
  Las vueltas son con i igual a 0, 1 y 2, porque 2 < 2.5 describe true. Recién con i igual a 3 la
  condición describe false. El compilador no se queja: 2.5 es un number, y el for compara números.
```

```ts ejecutable grilla=1x1 id=dos-y-medio
function program(c: Cursor): void {
  for (let i = 0; i < 2.5; i++) {
    c.put("blue");
  }
}
```

```text salida=dos-y-medio
  +------+
0 | @ B3 |
  +------+
    0
```
<!-- Generado por ejemplos/cap08/repeticion.test.ts, que ejecuta el bloque de arriba. -->

Nadie escribe `2.5` a mano en un `for`. Pero un `2.5` puede llegar por un parámetro: el resultado de
una división, un dato que vino de afuera, un cálculo de un agente. Y entonces
`putSeveral(c, "blue", 5 / 2)` pone tres marcas sin que nadie se entere. Si la cantidad tiene que ser entera, eso es una
**precondición**, y como cualquier precondición, conviene declararla con `requires`, como en el
capítulo 5. El ejercicio de *delegar con filtro* de este capítulo gira alrededor de esta trampa.

## 8.5. Funciones: expresiones con nombre

En el capítulo 6 le diste nombre a una secuencia de comandos, y la llamaste procedimiento. En el
capítulo 7 le dejaste huecos. Las expresiones admiten el mismo tratamiento. Pensemos en la cantidad de
celdas de una grilla: es el ancho por el alto. Para una grilla de 6 por 4, `6 * 4`. Para una de 3
por 5, `3 * 5`. Es la misma expresión con distintos números, y podemos darle nombre y huecos:

```ts
function cells(width: number, height: number): number {
  return width * height;
}
```

<!-- Verificado por ejemplos/cap08/funciones.test.ts. -->

Esto es una **función**. Se parece mucho a un procedimiento, con dos diferencias. La primera está
después de los paréntesis: `: number` dice de qué tipo es el valor que describe la función, igual
que `: void` decía, en un procedimiento, que no describe ninguno. La segunda es `return`, que dice
cuál es ese valor: el de la expresión que lo sigue.

Ahora `cells(6, 4)` es una expresión, y describe 24. Para saber qué describe no hace falta
“ejecutar” nada en el sentido del capítulo 5: alcanza con reemplazar cada parámetro por su
argumento en la expresión del `return`. `cells(6, 4)` describe lo mismo que `6 * 4`, y `6 * 4`
describe 24. Igual que en el capítulo 4, la expresión no hace la cuenta: describe un valor.

> **Leer con atención.** Una **función** es una expresión con nombre y, casi siempre, con huecos.
> Se usa como cualquier otra expresión: en cualquier lugar donde va un valor de su tipo. Un
> **procedimiento** describe una acción; una función describe un valor.

Una función puede usar otras funciones, y así se arman expresiones compuestas que se leen como lo
que significan. Éstas usan `neighbor` y la idea de contar desde cero del capítulo 4:

```ts
function toTheNorthEast(p: Position): Position {
  return neighbor(neighbor(p, "east"), "north");
}

function northEastCorner(width: number, height: number): Position {
  return { x: width - 1, y: height - 1 };
}
```

<!-- Verificado por ejemplos/cap08/funciones.test.ts. -->

`toTheNorthEast({ x: 2, y: 1 })` describe `{ x: 3, y: 2 }`. `northEastCorner(6, 4)` describe
`{ x: 5, y: 3 }`, y no `{ x: 6, y: 4 }`: los postes y los tramos otra vez, ahora en una expresión.
Esa resta de 1 aparece en un solo lugar, con un nombre que dice qué es. Si está mal, está
mal en un lugar, y se arregla en uno.

### Por qué importan con agentes

Una función tiene una propiedad que la vuelve especialmente fácil de juzgar: si describe un valor y
no hace nada más, lo único que hay que comprobar es ese valor. Para juzgar `northEastCorner` alcanza
con una tabla: para estos argumentos, este resultado. No hay cursor que seguir, ni grilla que
dibujar, ni orden de efectos. Muchos de los filtros que vas a escribir en la Parte IV son,
justamente, tablas y leyes sobre funciones. **Cuanto más de un programa puede escribirse como
funciones, más fácil es comprobar lo que escribió otro.**

## 8.6. Funciones con procesamiento

Algunas preguntas no se pueden contestar con una sola expresión. El cursor sólo ve la celda donde
está: `c.count("red")` cuenta las rojas de la celda actual, no las de al lado. Para saber
cuántas rojas hay en la celda de al norte, hay que ir a mirar. Y una función, en TypeScript, puede
tener comandos adentro antes de su `return`:

```ts ejecutable grilla=1x2 id=rojas-al-norte
function redsToTheNorth(c: Cursor): number {
  c.move("north");
  const howMany = c.count("red");
  c.move("south");
  return howMany;
}

function program(c: Cursor): void {
  c.move("north");
  c.put("red");
  c.put("red");
  c.move("south");
  for (let i = 0; i < redsToTheNorth(c); i++) {
    c.put("green");
  }
}
```

```text salida=rojas-al-norte
  +------+
1 | R2   |
0 | @ G2 |
  +------+
    0
```
<!-- Generado por ejemplos/cap08/repeticion.test.ts, que ejecuta el bloque de arriba. -->

`redsToTheNorth` es una **función con procesamiento**: para describir su valor, hace cosas. Se mueve
al norte, mira, y vuelve. El programa de abajo la usa para decidir cuántas marcas verdes poner en la
celda de abajo, y pone tantas verdes como rojas hay arriba: dos.

La línea que más importa de `redsToTheNorth` es la tercera: `c.move("south")`. Sin ella,
la función contestaría lo mismo, pero dejaría el cursor en otro lugar. Y quien la usa no lo espera:
para el programa de abajo, `redsToTheNorth(c)` es una pregunta. Una pregunta no debería mover lo que
pregunta. Hay un detalle más que muestra por qué: el `for` vuelve a preguntar `redsToTheNorth(c)` en
cada vuelta, para ver si tiene que seguir. Si la función no volviera al sur, la segunda pregunta se
haría desde otra celda.

> **Leer con atención.** Una función con procesamiento puede usar comandos para calcular su valor,
> pero tiene que **deshacer sus efectos** antes de terminar: quien la usa la lee como una expresión,
> y una expresión no cambia nada. Si una función deja efectos, su contrato lo tiene que decir, y
> probablemente no debería ser una función.

Éste es un error que los agentes cometen con frecuencia, por una razón comprensible: la función con
el error contesta bien. Si la probás una vez, con un caso, el valor que devuelve es correcto. Lo
que está mal es lo que deja atrás, y eso no se ve en el valor. El ejercicio de *revisar al agente*
de este capítulo es exactamente esto.

> **Para ampliar.** En la Parte III vas a trabajar con grillas como valores, sin mover ningún
> cursor: funciones que reciben una grilla y describen otra, sin modificar la que recibieron. Ahí
> este problema desaparece por construcción. `run`, que usás desde el capítulo 3, ya trabaja así:
> corre tu programa sobre una copia, y la grilla que le pasaste queda intacta.

## 8.7. Los tres momentos de este capítulo

Además del cuadrado de la sección 8.4, que tiene un momento *a mano* y uno de *revisar al agente*,
el capítulo cierra con tres ejercicios más, uno por momento.

> **A mano.** En el ejercicio de abajo (en el repositorio, `ejercicios/cap08-repeticion/02-rectangulo`)
> escribís dos procedimientos: `row`, que pinta una fila de celdas y vuelve, y `rectangle`, que
> pinta un rectángulo relleno usando `row` como subtarea. Antes de escribir, conviene contar en papel las
> marcas, los pasos de ida y los pasos de vuelta de una fila de cuatro. El juez tiene un caso
> pensado para los postes y los tramos.

```ejercicio ruta=cap08-repeticion/02-rectangulo
```

> **Revisar al agente.** En el ejercicio de abajo (en el repositorio,
> `ejercicios/cap08-repeticion/03-hay-roja-al-este`), un agente escribió una función que responde
> si hay una marca roja al este. La respuesta es correcta. Antes de correr el juez, conviene compararla con el
> contrato del esqueleto y ejecutarla en papel dos veces seguidas sobre la misma grilla.

```agente ruta=cap08-repeticion/03-hay-roja-al-este
```

> **Delegar con filtro.** El pedido de `putSeveral` (en el repositorio,
> `ejercicios/cap08-repeticion/04-poner-varias`) tiene una segunda oración: qué pasa cuando la
> cantidad no es un entero mayor o igual a 0. Te proponemos escribir en papel tu juez antes de ver el programa del
> agente, y ver después si alguno de tus casos comprueba esa segunda oración.

```ejercicio ruta=cap08-repeticion/04-poner-varias
```

## Ejercitación

1. **Cuántas vueltas.** Sin ejecutar nada, ¿cuántas veces se ejecuta el cuerpo en cada caso?
   `for (let i = 0; i < 6; i++)`; `for (let i = 0; i <= 6; i++)`; `for (let i = 1; i < 6; i++)`;
   `for (let i = 0; i < 0; i++)`; `for (let i = 0; i < 1.5; i++)`. Después podés escribir cada uno en la
   versión web, con un `c.put("red")` adentro, y comprobarlo.

2. **Postes y tramos.** Para cada pedido, ¿cuántas marcas hay que poner y cuántos pasos hay
   que dar? Una línea de 5 celdas que termina sobre la última; una línea de 5 celdas que termina en
   la celda siguiente a la última; el borde de un cuadrado de lado 4 que termina donde empezó.

3. **A mano.** Volviendo a la escalera del capítulo 6, la tarea es escribir `stairs(c, steps)`, que dibuja
   `steps` escalones usando el `stair` con contrato de la sección 6.4 y una repetición, y
   el contrato de `stairs`: dónde termina el cursor y qué lugar necesita, en función de
   `steps`. ¿Cuántas celdas hacia el este y hacia el norte hacen falta para 4 escalones? Conviene contar
   los postes y los tramos antes de contestar.

4. **Repetir y parametrizar.** Un compañero escribió `redLineOfThree`, `redLineOfFive` y
   `blueLineOfThree`. ¿Cuántos procedimientos hacen falta en realidad? Se pide escribirlos y señalar en tu
   versión qué parte resolvió la repetición y qué parte resolvieron los parámetros.

5. **Funciones.** Te proponemos escribir `perimeter(width, height)`, que describe cuántas celdas tiene el borde de
   un rectángulo de `width` por `height` (cuidado con las esquinas, que no se cuentan dos veces), y
   `center(width, height)`, que describe la posición de la celda central de una grilla de lados
   impares, y para cada una, una tabla de tres argumentos con su resultado esperado.

6. **Revisar al agente, en papel.** Un agente escribió esta función para contar las marcas negras
   de la celda de al oeste:

   ```ts
   function blacksToTheWest(c: Cursor): number {
     c.move("west");
     c.move("east");
     return c.count("black");
   }
   ```

   Si la ejecutás en papel sobre una grilla donde la celda de al oeste tiene dos negras y la actual
   ninguna, ¿qué devuelve? ¿Deja el cursor donde estaba? ¿Qué te dice eso sobre juzgar una función
   sólo mirando dónde quedó el cursor?

7. **Para discutir.** “Si el agente escribe el `for`, no necesito saber contar vueltas.” ¿Qué
   argumento en contra se puede dar usando el ejemplo de la línea justa de la sección 8.4?

## Lo que el agente no decide por vos

Cuántas veces, y dónde termina. Un agente escribe un `for` correcto en un instante, pero el número
de vueltas sale del problema, y el problema lo entendés vos: si son marcas o pasos, si el cursor
vuelve o se queda, qué lugar necesita. Y una función que contesta bien puede dejar efectos que
nadie pidió. Decidir que una pregunta no mueve nada, y comprobarlo con un caso que pregunte dos
veces, es tuyo.

## Referencias

- **Sawady O'Connor, F. (2026).** “Lo que chequeás, no lo que pediste”. blog.ragnagrok.com.
  <https://blog.ragnagrok.com/es/2026-10-30-lo-que-chequeas-no-lo-que-pediste>
