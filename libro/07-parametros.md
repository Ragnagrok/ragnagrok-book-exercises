---
capitulo: 7
titulo: "Parámetros: dejar huecos"
parte: "II · Primeros elementos"
bajada: "Dos procedimientos casi iguales se convierten en uno con un hueco. Parámetros y argumentos, el tipo del hueco, el alcance de un nombre, y el orden de los argumentos, que el compilador a veces no puede vigilar."
estado: borrador
publicar: true
---

# 7. Parámetros: dejar huecos

En el capítulo 6 aparecieron, una y otra vez, procedimientos casi iguales: `redTile` y
`blueTile`, `greenStripe` y `blackStripe`, cuatro brazos de una cruz que sólo cambiaban la
dirección. Este capítulo presenta la herramienta para escribir una sola versión de cada uno: el
**parámetro**, un hueco en un procedimiento que se llena cada vez que se lo usa. Al terminarlo vas
a poder escribir procedimientos con parámetros, usarlos con distintos argumentos, decir qué
describe una llamada sin ejecutarla, y reconocer qué errores con parámetros detecta el compilador
y cuáles tiene que detectar un juez.

## 7.1. Dos procedimientos casi iguales

Veamos estas dos subtareas del capítulo 6:

```ts
function redTile(c: Cursor): void {
  c.put("red");
  c.move("east");
  c.put("red");
  c.move("north");
  c.put("red");
  c.move("west");
  c.put("red");
  c.move("south");
}

function blueTile(c: Cursor): void {
  c.put("blue");
  c.move("east");
  c.put("blue");
  c.move("north");
  c.put("blue");
  c.move("west");
  c.put("blue");
  c.move("south");
}
```

Son el mismo procedimiento. Lo único que cambia es una palabra, repetida cuatro veces. Y tener
dos copias de lo mismo tiene un costo que no se ve el día que se escriben, sino el día que hay que
cambiarlas. Si mañana las baldosas pasan a ser de 3 por 3, hay que cambiar las dos copias, igual,
sin olvidarse de ninguna. Con dos copias es fácil. Con las ocho baldosas de colores de una guarda
más grande, no tanto. Y un agente que tiene que hacer ese cambio en un programa largo puede
cambiar siete y olvidarse de una, o cambiar las ocho de maneras levemente distintas.

**Cada copia de un mismo código es un lugar más donde un cambio puede quedar a medias.** Lo que
hace falta es escribir la baldosa una sola vez y decir, en cada uso, de qué color.

## 7.2. Un hueco con nombre

Pensemos en una oración con un espacio en blanco: “Mi casa es ___”. Es una oración incompleta, pero
ya dice mucho. Dice que va a hablar de la casa, y que falta un dato. Cada vez que alguien llena
el espacio (“Mi casa es grande”, “Mi casa es verde”) obtiene una oración completa distinta, sin
tener que escribir la oración de nuevo.

Si la oración tuviera dos espacios, haría falta distinguirlos, y para eso se les pone nombre:
“Mi ‹objeto› es ‹cualidad›”. Ahora se puede decir con precisión qué va en cada lugar.

Un **parámetro** es eso: un hueco con nombre en un procedimiento.

```ts
function tile(c: Cursor, color: Color): void {
  c.put(color);
  c.move("east");
  c.put(color);
  c.move("north");
  c.put(color);
  c.move("west");
  c.put(color);
  c.move("south");
}
```

`tile` tiene dos parámetros: `c`, que ya conocías, y `color`. Adentro del cuerpo, `color` se
usa en el lugar donde antes estaba `"red"` o `"blue"`. Y cada vez que se usa `tile`, se dice
qué va en el hueco:

```ts ejecutable grilla=6x2 id=tres-baldosas
function tile(c: Cursor, color: Color): void {
  c.put(color);
  c.move("east");
  c.put(color);
  c.move("north");
  c.put(color);
  c.move("west");
  c.put(color);
  c.move("south");
}

function program(c: Cursor): void {
  tile(c, "red");
  c.move("east");
  c.move("east");
  tile(c, "blue");
  c.move("east");
  c.move("east");
  tile(c, "red");
}
```

```text salida=tres-baldosas
  +------+------+------+------+------+------+
1 | R1   | R1   | B1   | B1   | R1   | R1   |
0 | R1   | R1   | B1   | B1   | @ R1 | R1   |
  +------+------+------+------+------+------+
    0      1      2      3      4      5
```
<!-- Generado por ejemplos/cap07/parametros.test.ts, que ejecuta el bloque de arriba. -->

Es la guarda del capítulo 6, con una sola baldosa escrita en lugar de dos.

> **Leer con atención.** Un **parámetro** es un nombre que un procedimiento declara entre sus
> paréntesis para representar un dato que todavía no conoce. Un **argumento** es el valor concreto
> que se pone en ese lugar cada vez que se usa el procedimiento.

En `tile(c, "blue")`, `color` es el parámetro y `"blue"` es el argumento. El parámetro es
siempre el mismo; el argumento cambia en cada uso. Es la diferencia entre el espacio en blanco y
la palabra que lo llena.

### El cursor era un parámetro

Ahora podés releer algo que venías escribiendo desde el capítulo 5. En
`function program(c: Cursor)`, el `c` es un parámetro. Siempre lo fue. Un procedimiento no tiene
cursor propio: tiene un hueco donde va un cursor, y quien lo usa decide cuál. Por eso en el
capítulo 6 había que escribir `stair(c)`, y no `stair()`: había que llenar el hueco.

Con dos parámetros, el orden importa. Los argumentos se asignan a los parámetros por posición:
el primer argumento al primer parámetro, el segundo al segundo. En `tile(c, "blue")`, el
cursor va a `c` y `"blue"` va a `color` porque están en ese orden. Volvemos sobre esto en la
sección 7.6, porque es la fuente de uno de los errores más difíciles de ver.

## 7.3. El hueco tiene forma

Un espacio en blanco en una oración admite cualquier cosa, incluso cosas que no tienen sentido:
“Mi casa es martes”. Un parámetro, en cambio, tiene tipo. `color: Color` dice que en ese hueco
sólo entra un color. Y el compilador lo comprueba en cada uso:

```ts rechazado espera=TS2345
function tile(c: Cursor, color: Color): void {
  c.put(color);
}

function frieze(c: Cursor): void {
  tile(c, "violet");
}
```

```text
error TS2345: Argument of type '"violet"' is not assignable to parameter of type 'Color'.
```

<!-- Verificado por check.sh: el bloque ts rechazado de arriba. -->

El mensaje dice que el argumento `"violet"` no entra en un parámetro de tipo `Color`, que admite
sólo los cuatro colores de Rune. Lo mismo pasa si falta un argumento:

```ts rechazado espera=TS2554
function tile(c: Cursor, color: Color): void {
  c.put(color);
}

function frieze(c: Cursor): void {
  tile(c);
}
```

```text
error TS2554: Expected 2 arguments, but got 1.
```

<!-- Verificado por check.sh: el bloque ts rechazado de arriba. -->

**El tipo de un parámetro es parte de lo que el procedimiento promete y exige**: promete funcionar con
cualquier valor de ese tipo, y exige que no le den otra cosa. La primera mitad la tenés que cumplir
vos al escribir el cuerpo. La segunda la vigila el compilador en cada uso.

## 7.4. General y particular

`tile` es un procedimiento **general**: describe todas las baldosas posibles, una por color.
`tile(c, "blue")` es un uso **particular**: describe una sola. Escribir un procedimiento con
parámetros es pasar de lo particular a lo general; usarlo es volver de lo general a lo particular.

Para saber qué describe una llamada particular no hace falta ejecutarla. Alcanza con leer el
cuerpo del procedimiento poniendo, en cada lugar donde aparece el parámetro, el argumento. A esto
se lo llama **sustitución**, y es la forma de leer procedimientos con parámetros que vas a usar
todo el tiempo.

```prediccion
pregunta: Con la definición de `tile` de la sección 7.2, ¿qué describe `tile(c, "green")`?
opciones:
  - "Una baldosa de 2 por 2 con una marca verde en cada celda, y el cursor de vuelta en la esquina"
  - "Una baldosa con una sola marca verde, en la celda actual"
  - "Nada: `color` es un parámetro y nunca se le dio un valor"
correcta: "Una baldosa de 2 por 2 con una marca verde en cada celda, y el cursor de vuelta en la esquina"
explicacion: |
  Se lee el cuerpo de `tile` poniendo `"green"` donde dice `color`.
  Quedan los mismos ocho comandos de `redTile`, con `"green"` en lugar de `"red"`.
  El parámetro recibe su valor en cada llamada: en ésta, el argumento `"green"`.
```

Podés observar que la sustitución es el mismo trabajo que hacías a mano cuando escribías `redTile` y
`blueTile` copiando y cambiando una palabra. La diferencia es que ahora lo hace la máquina, en
cada uso, sin olvidarse de ninguna aparición.

### Una guarda con huecos

Los procedimientos generales se pueden usar para escribir otros procedimientos generales. Una
guarda de tres baldosas con los colores como parámetros:

```ts ejecutable grilla=6x2 id=guarda-de-colores
function tile(c: Cursor, color: Color): void {
  c.put(color);
  c.move("east");
  c.put(color);
  c.move("north");
  c.put(color);
  c.move("west");
  c.put(color);
  c.move("south");
}

function nextTile(c: Cursor): void {
  c.move("east");
  c.move("east");
}

function frieze(c: Cursor, ends: Color, center: Color): void {
  tile(c, ends);
  nextTile(c);
  tile(c, center);
  nextTile(c);
  tile(c, ends);
}

function program(c: Cursor): void {
  frieze(c, "green", "black");
}
```

```text salida=guarda-de-colores
  +------+------+------+------+------+------+
1 | G1   | G1   | K1   | K1   | G1   | G1   |
0 | G1   | G1   | K1   | K1   | @ G1 | G1   |
  +------+------+------+------+------+------+
    0      1      2      3      4      5
```
<!-- Generado por ejemplos/cap07/parametros.test.ts, que ejecuta el bloque de arriba. -->

Acá pasa algo que conviene mirar despacio. Adentro de `frieze`, la llamada `tile(c, ends)`
usa como argumento un parámetro de `frieze`. Para saber qué color tiene la primera baldosa, hay que
sustituir dos veces: primero `ends` por `"green"`, en la llamada a `frieze`; después `color` por
ese mismo valor, en el cuerpo de `tile`. Los nombres son distintos (`ends`, `color`), y no
importa: lo que pasa de un procedimiento al otro es el valor, no el nombre.

## 7.5. El alcance de un nombre

Un parámetro existe sólo adentro del procedimiento que lo declara. `color` es un nombre que
`tile` usa para hablar de su hueco; afuera de `tile` no significa nada. Si lo usás afuera, el
compilador no sabe de qué le hablás:

```ts rechazado espera=TS2552
function tile(c: Cursor, color: Color): void {
  c.put(color);
}

function frieze(c: Cursor): void {
  tile(c, "red");
  c.put(color);
}
```

```text
error TS2552: Cannot find name 'color'. Did you mean 'colors'?
```

<!-- Verificado por check.sh: el bloque ts rechazado de arriba. -->

El compilador no encuentra ningún `color` en `frieze`, y sugiere un nombre parecido que sí existe
ahí: `colors`, una lista que trae Rune. No es lo que querías decir; el compilador sólo
encontró algo que se escribe parecido. La sugerencia no corrige el error, lo señala.

La parte del programa donde un nombre significa algo se llama su **alcance**. El alcance de un
parámetro es el cuerpo de su procedimiento. Eso tiene una consecuencia práctica muy cómoda: dos
procedimientos pueden usar el mismo nombre de parámetro sin interferir. `tile` tiene un
`color`, y otro procedimiento puede tener su propio `color`, y son huecos distintos que nunca se
mezclan. También explica por qué `frieze` puede llamar a sus parámetros `ends` y `center`, y
`tile` al suyo `color`: cada procedimiento elige los nombres con los que piensa su propio
problema.

> **Para reflexionar.** Si los parámetros no tuvieran alcance, y un `color` de un procedimiento
> fuera el mismo `color` en todos, ¿qué pasaría al usar `tile` adentro de `frieze`? ¿Qué
> tendría que saber quien escribe `frieze` sobre los nombres que usa `tile` por dentro?

## 7.6. El orden de los argumentos

Volvamos al orden. Los argumentos se asignan por posición, así que intercambiar dos argumentos
cambia qué valor va a qué hueco. A veces el compilador lo detecta. Si un procedimiento espera un
color y una dirección, en ese orden, y se lo usa al revés, los tipos no coinciden:

```ts rechazado espera=TS2345
function markAndAdvance(c: Cursor, color: Color, direction: Direction): void {
  c.put(color);
  c.move(direction);
}

function program(c: Cursor): void {
  markAndAdvance(c, "east", "red");
}
```

```text
error TS2345: Argument of type '"east"' is not assignable to parameter of type 'Color'.
```

<!-- Verificado por check.sh: el bloque ts rechazado de arriba. -->

El mensaje dice que `"east"` no es un `Color`: el segundo argumento va al hueco `color`, y una
dirección no entra ahí.

Pero en `frieze(c, ends, center)` los dos parámetros son colores. Si alguien escribe
`frieze(c, "black", "green")` queriendo decir verde afuera y negro al medio, el compilador no
tiene forma de saberlo: los dos argumentos son colores válidos, y entran en cualquiera de los dos
huecos. El programa compila, no falla, y dibuja la guarda al revés.

**El compilador vigila que cada argumento tenga la forma de su hueco, no que esté en el hueco que
vos querías.** Cuando dos parámetros tienen el mismo tipo, el orden queda librado a quien escribe.
Y a quien revisa.

Con agentes este error es más frecuente de lo que parece, y por una razón concreta. Un agente
puede declarar los parámetros en un orden distinto del que le pediste, porque le parecía más
natural, y escribir el cuerpo y su propia prueba de manera coherente con *su* orden. Todo cierra
adentro de su código. Lo que no cierra es el acuerdo con el resto del programa, que usa el orden
que fijaba el pedido. El ejercicio de la bandera de colores, al final del capítulo, es exactamente
ese caso.

> **Para reflexionar.** ¿Qué caso de prueba atrapa un orden de argumentos invertido? ¿Y cuál no
> puede atraparlo nunca, por más que se ejecute mil veces? La clave está en qué argumentos usa cada uno.

## 7.7. Qué conviene dejar como hueco

No todo lo que cambia entre dos procedimientos tiene que ser un parámetro. En la baldosa, las
direcciones son fijas: una baldosa siempre se dibuja hacia el este y hacia el norte, porque eso es
lo que significa que la celda actual sea su esquina suroeste. Si las direcciones fueran
parámetros, `tile(c, "red", "east", "north", "west", "south")` sería más general, pero
también más difícil de usar bien, y casi todas sus combinaciones posibles dibujarían cosas que no
son baldosas.

Un parámetro es una promesa de que el procedimiento funciona con cualquier valor de ese tipo. Antes de
agregar uno, conviene preguntarse si esa promesa tiene sentido, y si alguien va a necesitar usar
más de un valor.

### Repetir no es parametrizar

Hay una confusión que aparece casi siempre la primera vez que se aprenden parámetros, y conviene
nombrarla. Supongamos que querés poner varias marcas rojas en la celda actual. Podés escribir:

```ts
function threeReds(c: Cursor): void {
  c.put("red");
  c.put("red");
  c.put("red");
}
```

Y es natural pensar que el siguiente paso es un parámetro para la cantidad. Pero veamos qué
cambia entre `threeReds` y una hipotética `fiveReds`. No es una palabra en un lugar fijo, como
el color de la baldosa: es *cuántas veces* aparece un comando. Eso no se resuelve dejando un
hueco. Se resuelve con otra herramienta, la **repetición**, que es el tema del capítulo 8.

Son dos ideas distintas, y conviene no mezclarlas. Un parámetro deja un hueco en un lugar del
procedimiento para que se llene con un valor. La repetición hace una acción una cierta cantidad de
veces. Se pueden combinar (y en el capítulo 8 lo vas a hacer: repetir `amount` veces, con
`amount` como parámetro), pero ninguna reemplaza a la otra. Un procedimiento que repite como un
loro `c.put("red")`, `c.put("red")`, `c.put("red")` no tiene huecos; uno que tiene un hueco para
el color no repite nada.

## 7.8. Parámetros y agentes

Los parámetros de un procedimiento son la parte más visible de su contrato. Antes de leer el
cuerpo, la firma (`tile(c: Cursor, color: Color): void`) ya dice qué necesita, de qué tipo y en
qué orden. Por eso, cuando le pedís algo a un agente, la firma es una de las cosas que conviene
fijar vos: el nombre, los parámetros, sus tipos y su orden. Si la firma la elige el agente, elige
también cómo va a usarse ese procedimiento desde el resto del programa.

Y hay una segunda lección, más sutil, que aparece en los jueces. Un parámetro promete que el
procedimiento funciona con cualquier valor de su tipo. Un juez que prueba un procedimiento con un solo
valor de cada parámetro no comprueba esa promesa: comprueba un caso. Un agente que te muestra que
su procedimiento funciona “con el ejemplo” te está mostrando exactamente eso, un caso. Si el agente
dejó un valor fijo donde tenía que usar el parámetro, el ejemplo no lo va a revelar, porque en el
ejemplo el valor fijo y el parámetro coinciden. **Para cada parámetro, el juez necesita más de un
valor, y al menos uno distinto del ejemplo.**

## 7.9. Los tres momentos de este capítulo

> **A mano.** La bandera de colores: `stripe(c, color)` y `flag(c, outer, inner)`.
> La tarea es completarlos en ese orden.

```ejercicio ruta=cap07-parametros/02-bandera-de-colores
```

> **Revisar al agente.** El agente escribió la misma bandera y dice que la probó con el ejemplo.
> Antes de juzgarla, conviene comparar la primera línea de su `flag` con la del esqueleto.

```agente ruta=cap07-parametros/02-bandera-de-colores
```

> **Delegar con filtro.** La marca doble: un procedimiento con dos parámetros y un ejemplo. Te
> proponemos escribir tu juez en papel, antes de ver ningún programa, y después ver si atrapa al agente.

```ejercicio ruta=cap07-parametros/03-doble
```

## Ejercitación

1. **Parámetro o argumento.** En cada llamada, ¿cuáles son los argumentos y a qué parámetro va
   cada uno? `tile(c, "black")`; `frieze(c, "red", "red")`; `markAndAdvance(c, "blue", "south")`.

2. **Sustitución.** Te proponemos escribir, sin parámetros, el cuerpo que resulta de sustituir los argumentos en
   `frieze(c, "blue", "red")`. ¿Cuántos comandos del cursor quedan?

3. **Unir copias.** La tarea es escribir un solo procedimiento con parámetros que reemplace a los cuatro brazos
   de la cruz del ejercicio del capítulo 6 (en la solución del libro, `northArm`, `eastArm`,
   `southArm` y `westArm`; si dividiste distinto, valen tus subtareas). Pista:
   Rune tiene `opposite(direction)`, del capítulo 4. ¿Qué parámetros necesita? ¿De qué tipo?
   Después, el ejercicio pide reescribir `cross` usándolo.

4. **Qué dejar fijo.** Para `stripe(c, color)`, ¿tendría sentido agregar un parámetro para la
   dirección hacia la que se dibuja? ¿Y uno para el largo? Para cada uno, ¿qué ganarías y qué
   perderías? ¿Se puede hacer con lo que sabés hasta ahora?

5. **Alcance.** En este programa hay tres nombres `color`. Para cada uno, ¿dónde está su
   alcance y qué valor tiene cuando se ejecuta `program`?
   `function a(c: Cursor, color: Color): void { c.put(color); }`
   `function b(c: Cursor, color: Color): void { a(c, "red"); c.put(color); }`
   `function program(c: Cursor): void { b(c, "blue"); }`.
   ¿Qué marcas quedan en la celda actual?

6. **Orden invertido.** Se pide un procedimiento con dos parámetros del mismo tipo en el que
   invertir los argumentos dé, para algunos valores, el mismo resultado, y para otros, uno
   distinto. ¿Qué casos de prueba elegirías para que un juez detecte la inversión?

7. **La firma la fijás vos.** Podés pedirle a un agente “un procedimiento que dibuje una L de un color”,
   sin decirle nada más, y mirar la firma que eligió: ¿qué parámetros puso? ¿En qué orden? ¿Dónde
   deja el cursor? Después, la idea es escribir la firma y el contrato que hubieras querido, y volver a
   pedírselo con ellos. ¿Qué cambió?

## Lo que el agente no decide por vos

Qué es un hueco y qué es fijo, y en qué orden van los huecos. Un agente va a generalizar donde le
parezca razonable, y va a ordenar los parámetros como le resulte natural. Si eso no coincide con
cómo se usa el procedimiento en el resto del programa, ningún tipo lo va a detectar cuando los
parámetros sean del mismo tipo. Y la promesa de que el procedimiento funciona con cualquier valor de
cada parámetro sólo la comprueba un juez que use más de un valor: escribir ese juez, con valores
distintos de los del ejemplo, es tuyo.

## Referencias

- **Microsoft (2025).** *The TypeScript Handbook*. “More on Functions”.
  https://www.typescriptlang.org/docs/handbook/2/functions.html
