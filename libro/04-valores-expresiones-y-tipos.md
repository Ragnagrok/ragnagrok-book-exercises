---
capitulo: 4
titulo: "Valores, expresiones y tipos"
parte: "II · Primeros elementos"
bajada: "Una expresión describe un valor; no hace la cuenta. Los tipos clasifican valores, y el compilador los usa para rechazar programas antes de que corran."
estado: borrador
publicar: true
---

# 4. Valores, expresiones y tipos

Este capítulo presenta los primeros elementos de cualquier lenguaje de programación: los
**valores**, las **expresiones** que los describen y los **tipos** que los clasifican. Al
terminarlo vas a poder leer una expresión en TypeScript y decir qué valor describe, distinguir
una operación que siempre tiene resultado de una que a veces no lo tiene, y entender qué está
comprobando el compilador cuando rechaza una línea. Son ideas chicas, pero todo lo demás se
construye encima de ellas, y son las primeras que vas a usar para juzgar código que no escribiste.

## 4.1. Valores y expresiones

Los programas trabajan con datos: números, textos, colores, posiciones en una grilla, nombres de
personas. A cada uno de esos datos lo vamos a llamar **valor**.

> **Leer con atención.** Un **valor** es un dato que un programa puede usar: un número, un texto, un
> color, una posición. Un valor no depende de cómo se lo escriba.

El número cinco es un valor. El color rojo es un valor. La posición de la esquina de una grilla es
un valor. Podés observar que todavía no dijimos cómo se *escriben*. Eso es a propósito, porque un mismo
valor se puede escribir de muchas formas.

Pensemos en el número cinco. Lo podés escribir `5`, o con la palabra *cinco*, o *five* si escribís en
inglés, o con los dedos de una mano levantados. También `4 + 1`, o `2 + 3`, o `10 / 2`. Todas esas
formas son distintas, y todas se refieren al mismo número. Quien conoce la regla con la que se interpreta cada una llega siempre al
mismo valor.

A cada una de esas formas de escribir un valor la vamos a llamar **expresión**.

> **Leer con atención.** Una **expresión** es un texto que describe un valor. Se dice que la
> expresión **denota** ese valor. Dos expresiones que denotan el mismo valor son
> **equivalentes**, y se pueden intercambiar.

En TypeScript, estas expresiones denotan todas el número cinco:

| Expresión | Valor que describe |
|---|---|
| `5` | el número cinco |
| `4 + 1` | el número cinco |
| `2 + 3` | el número cinco |
| `10 / 2` | el número cinco |

<!-- Verificado por ejemplos/cap04/valores.test.ts. -->

### Una expresión no hace la cuenta

Hay una forma de leer `4 + 1` que conviene abandonar desde ahora: la de la escuela, donde `4 + 1`
es una cuenta que hay que hacer y cuyo resultado es 5. Leída así, la expresión es una orden
(“sumá”) y el valor aparece después, como el producto de un trabajo.

En programación conviene leerla de otra manera. **`4 + 1` no es la acción de sumar: es otra forma
de escribir el cinco.** Describe el cinco tanto como `5`. Que una computadora, para usarla, tenga
que calcular algo, es un detalle de cómo se ejecuta, no de qué significa.

¿Por qué importa esta diferencia, si al final el resultado es el mismo? Porque cambia la pregunta
que te hacés al leer código. Si leés `4 + 1` como una cuenta, te preguntás *qué pasos hace*. Si lo
leés como una descripción, te preguntás *qué valor describe*. La segunda pregunta es mucho más
fácil de responder cuando las expresiones crecen, y es la que vas a necesitar para revisar lo que
escribe un agente. Un agente puede escribir la misma idea de veinte maneras distintas. Lo que tenés
que poder decir es si las veinte describen lo mismo.

> **Para reflexionar.** ¿De cuántas formas distintas podés describir el número 12 usando sólo
> números del 1 al 4, sumas y multiplicaciones? ¿Alguna de esas formas es “más correcta” que las
> otras? ¿Alguna es más clara? ¿Para quién?

### Expresiones compuestas

Las expresiones se arman con otras expresiones. `2 + 3` está hecha de `2`, de `3` y de la suma.
`(2 + 3) * 4` está hecha de `2 + 3`, de `4` y de la multiplicación. Y así se puede seguir: una
expresión compuesta se puede usar como parte de una más grande, sin límite.

Cuando una expresión tiene varias operaciones, hay reglas que dicen cuál se agrupa primero. En
TypeScript, como en la escuela, la multiplicación se agrupa antes que la suma: `2 + 3 * 4` describe
14, no 20. Si querés el 20, lo decís con paréntesis: `(2 + 3) * 4`. Una buena costumbre, sobre todo
cuando el código lo va a leer otra persona, es poner los paréntesis aunque no hagan falta. No
cambian el valor. Ahorran una duda.

<!-- Verificado por ejemplos/cap04/valores.test.ts. -->

### Textos y booleanos

No todos los valores son números. Un **texto** (en inglés, *string*) se escribe entre comillas:
`"Martina"` describe el texto Martina. El `+` entre dos textos los pone uno a continuación del
otro: `"Mar" + "tina"` describe el mismo texto que `"Martina"`.

Un **booleano** es uno de dos valores: `true` (verdadero) o `false` (falso). Se obtienen, por
ejemplo, al comparar: `2 + 3 === 5` describe `true`, y `2 + 3 > 7` describe `false`. El `===` es
la comparación de igualdad de TypeScript, con tres signos. Los booleanos se combinan con `&&` (y),
`||` (o) y `!` (no): `3 < 5 && 5 < 4` describe `false`, porque la segunda parte es falsa.

Los booleanos parecen el tipo de valor menos interesante, y son el más usado para juzgar. Toda
pregunta que le hagas a un programa (“¿terminó bien?”, “¿el cursor quedó donde empezó?”, “¿hay
marcas rojas?”) tiene un booleano como respuesta.

## 4.2. Tipos

Los valores se agrupan en conjuntos. El cinco pertenece a los números; `"Martina"` a los textos;
`true` a los booleanos. A cada uno de esos conjuntos lo vamos a llamar **tipo**.

> **Leer con atención.** El **tipo** de un valor es el conjunto al que pertenece. El tipo de una
> expresión es el tipo del valor que describe.

En TypeScript, los tres tipos que vimos se llaman `number`, `string` y `boolean`. Rune
agrega otros, y dos de ellos tienen una forma especial. Así los define:

```ts
type Color = "red" | "blue" | "green" | "black";
type Direction = "north" | "east" | "south" | "west";
```

El `|` se lee “o”. `Color` es el tipo de los cuatro colores de las marcas, y `Direction` el de las
cuatro direcciones. Cada uno es una lista cerrada de valores posibles: tiene exactamente esos
cuatro, y ninguno más.

> **Leer con atención.** Una **variante** es un tipo que se define enumerando sus valores
> posibles, uno por uno. `Color` y `Direction` son variantes **sin datos**: cada valor es sólo un
> nombre. En el capítulo 14 vas a ver variantes **con datos**, donde cada caso puede llevar
> información propia.

Las variantes son la forma que tiene un programa de decir “esto es una de estas cosas, y nada
más”. Esa lista cerrada es la que le permite al compilador comprobar que no falte ni sobre ningún
caso, como vas a ver en el capítulo 9.

¿Para qué sirven los tipos? Hay un ejercicio que ayuda a verlo: buscarle un significado a la suma de un color con una dirección, o a la multiplicación de dos palabras. No hay
ninguno. Sumar el rojo con el norte no describe ningún valor. Los tipos son lo que le permite a un lenguaje decir
eso antes de ejecutar el programa.

### El compilador comprueba tipos

En el capítulo 3 viste al compilador rechazar `c.move("up")`. Ahora podemos decir con
precisión qué hizo: comprobó que el valor que le pasaste a `move` perteneciera al tipo
`Direction`, y no pertenecía. Lo mismo pasa si querés darle un nombre de tipo `Direction` a algo
que no es una dirección:

```ts rechazado espera=TS2322
const towards: Direction = "up";
```

```
error TS2322: Type '"up"' is not assignable to type 'Direction'.
```

<!-- Verificado por check.sh: el bloque de arriba se rechaza con TS2322. -->

El mensaje nombra el tipo, `Direction`, y no repite sus cuatro valores: para verlos, el editor te
lleva a la definición. Y el ejercicio de las palabras multiplicadas tiene en TypeScript una respuesta exacta.
Multiplicar dos textos, o un texto por un número, se rechaza:

```ts rechazado espera=TS2362
const result = "3" * 2;
```

```
error TS2362: The left-hand side of an arithmetic operation must be of type 'any', 'number', 'bigint' or an enum type.
```

<!-- Verificado por check.sh: el bloque de arriba se rechaza con TS2362. -->

El mensaje dice que a la izquierda de una operación aritmética tiene que haber un número (y nombra
otros tipos que en este libro no usamos: `any` está prohibido desde el capítulo 3, `bigint` no hace
falta, y los conjuntos cerrados los escribimos como variantes y no con `enum`).

### Lo que el tipo dice, y lo que no

Con el rojo y el norte la cosa es más sutil, y vale la pena mirarla con cuidado. En Rune los
colores y las direcciones se escriben como textos. Y el `+` entre dos textos es válido: los pega.
Entonces `"red" + "north"` **sí** es una expresión de TypeScript, y describe el texto
`"rednorth"`. Lo que el compilador no te deja es tratar ese texto como un color:

```ts rechazado espera=TS2322
const mix: Color = "red" + "north";
```

```
error TS2322: Type 'string' is not assignable to type 'Color'.
```

<!-- Verificado por check.sh: el bloque de arriba se rechaza con TS2322. -->

Vale la pena mirar el detalle del mensaje. El compilador no dice “no se puede sumar un color con una
dirección”. Dice que el resultado es un `string` cualquiera, y que un `string` cualquiera no es un
`Color`. El tipo protege donde lo declaraste: en el nombre `mix`. Si no hubieras escrito
`: Color`, el compilador habría aceptado la línea sin quejarse, y `mix` habría sido el texto
`"rednorth"`.

**Un tipo comprueba exactamente lo que dice, en todos los lugares donde lo dice, y nada más.** En
el capítulo 1 vimos tres clases de filtro: la muestra, la lista y la garantía. La comprobación de
tipos es una garantía: no prueba algunos casos, cubre todos los usos posibles de `mix`. Pero
es una garantía *sobre lo que el tipo dice*. Si el tipo no dice nada, no garantiza nada.

> **Para reflexionar.** Un agente escribió `const background = "red" + "north";` sin ningún tipo
> declarado, y el compilador no se quejó. ¿El código está bien? ¿Qué información te falta para
> decidirlo? ¿Dónde tendría que estar esa información para que el compilador te ayude?

## 4.3. Operaciones totales y parciales

Algunas operaciones tienen resultado para cualquier valor que les des. La suma de dos números
siempre describe un número. Pegar dos textos siempre describe un texto. A estas operaciones las
vamos a llamar **totales**.

Otras no. La división, en matemática, no tiene resultado cuando el divisor es cero: `1 / 0` no
describe ningún número. A estas operaciones las vamos a llamar **parciales**. Y a la condición que
tiene que cumplirse para que una operación parcial tenga resultado la vamos a llamar su
**precondición**. La precondición de la división es que el divisor no sea cero.

> **Leer con atención.** Una operación es **total** si tiene resultado para todos los valores de
> su tipo, y **parcial** si para algunos no lo tiene. La **precondición** de una operación parcial
> es la condición que tienen que cumplir los valores para que la operación tenga resultado.

```prediccion
pregunta: ¿Qué describe `1 / 0` en TypeScript?
opciones:
  - "Nada: el programa se detiene con un error"
  - "El compilador lo rechaza"
  - "Un número especial, `Infinity`"
  - "`0`"
correcta: "Un número especial, `Infinity`"
explicacion: |
  La división de TypeScript nunca falla: para el divisor cero inventa un valor.
  Es cómodo, y es peligroso: el error sigue de largo en vez de detenerse donde nació.
```

### La sorpresa del cero

Acá TypeScript tiene una sorpresa, y conviene conocerla temprano. En TypeScript, `1 / 0` no es un
error. Describe un valor especial, `Infinity`. Y `-1 / 0` describe `-Infinity`. Y `0 / 0` describe
otro valor especial, `NaN` (del inglés *not a number*, “no es un número”), que tiene una
propiedad desconcertante: no es igual a sí mismo. Si `nan` es el nombre de `0 / 0`, entonces
`nan === nan` describe `false`.

<!-- Verificado por ejemplos/cap04/valores.test.ts. -->

Es decir: el lenguaje convirtió una operación parcial en una total, *inventando valores* para los
casos que no tenían resultado. La división nunca falla. Siempre devuelve algo.

¿Es bueno o malo? Tiene una consecuencia práctica importante. Si un programa divide por cero por
error, no se detiene ahí: sigue, con un `Infinity` o un `NaN` adentro. Ese valor viaja por el
programa, se suma con otros, se compara, se guarda. El problema aparece mucho más tarde y lejos de
donde nació, como una cuenta que da `NaN` en una pantalla, y para entonces es difícil saber de
dónde vino. Es el mismo fenómeno que vimos en el capítulo 1 con la decisión que nadie tomó en voz
alta: **un error que no se detiene donde nace aparece lejos, disfrazado de otra cosa.**

En el capítulo 5 vas a ver la estrategia opuesta. Cuando el cursor de Rune recibe una orden
que no puede cumplir, no inventa nada: se detiene en ese momento y dice por qué. A eso lo vamos a
llamar falla. Es menos cómodo y mucho más fácil de depurar.

> **Para reflexionar.** Imaginemos un programa que calcula el promedio de las notas de un curso
> dividiendo la suma por la cantidad de alumnos. ¿Qué describe ese cálculo para un curso sin
> alumnos? ¿Qué preferirías que pasara: que el programa muestre `NaN` en la pantalla, que muestre
> 0, o que se detenga y diga que no hay alumnos? ¿Quién debería decidirlo?

## 4.4. Las trampas de `number`

`number` es el tipo de los números en TypeScript, y es uno solo: no hay un tipo para los enteros y
otro para los números con coma. Esto simplifica mucho, y tiene tres trampas que todo el que
programa en TypeScript (o en JavaScript, que es el lenguaje sobre el que está construido) termina
conociendo. Es mejor conocerlas ahora y por escrito que en un error de producción.

```prediccion
pregunta: ¿Qué describe `0.1 + 0.2 === 0.3`?
opciones:
  - "`true`"
  - "`false`"
correcta: "`false`"
explicacion: |
  `0.1 + 0.2` describe `0.30000000000000004`: en binario, 0,1 no se puede escribir exacto.
```

**Primera trampa: los decimales no son exactos.** `0.1 + 0.2` no describe `0.3`. Describe
`0.30000000000000004`. Y por lo tanto `0.1 + 0.2 === 0.3` describe `false`. No es un error del
lenguaje: la computadora guarda los números en binario, y en binario 0,1 no tiene una escritura
exacta, igual que en decimal un tercio no la tiene (0,333…). La consecuencia práctica es que
nunca conviene comparar con `===` números que salen de cuentas con decimales, y que el dinero no se
guarda en pesos con centavos sino en centavos enteros. El capítulo 19 vuelve sobre esto.

**Segunda trampa: los enteros son exactos sólo hasta cierto punto.** Hasta 9.007.199.254.740.991
(que es 2⁵³ − 1) todos los enteros se representan exactamente. Más allá, no. `2 ** 53 + 1 === 2 **
53` describe `true`: sumarle uno a 2⁵³ da el mismo número. (`**` es la potencia.) Para contar
marcas en una grilla nunca vas a llegar tan lejos, pero los identificadores de una base de datos o
los montos de un banco sí pueden.

**Tercera trampa: el `+` también pega textos.** `"3" + 2` no describe 5: describe el texto `"32"`.
Si uno de los dos lados de un `+` es un texto, el otro se convierte en texto y se pegan. El
compilador lo permite, porque es una operación válida entre un texto y un número. Pero casi nunca
es lo que alguien quiso decir cuando el `"3"` vino, por ejemplo, de lo que una persona escribió en
un formulario.

<!-- Las tres trampas están verificadas en ejemplos/cap04/valores.test.ts. -->

Las tres tienen algo en común: **el compilador no las ve**, porque en las tres los tipos están
bien. Son ejemplos de lo que en el capítulo 3 llamamos “lo que el compilador no ve”. Y son
exactamente la clase de error que un agente comete con naturalidad, porque escribe el código que
aparece más seguido, y en el código que aparece más seguido estas trampas están por todos lados.

> **Revisar al agente.** Un agente escribió esta línea para decidir si un pago cubre una deuda:
> `const covers = payment + surcharge === debt;`. Las tres cantidades son `number` con centavos, por
> ejemplo `payment = 10.1`, `surcharge = 0.2` y `debt = 10.3`. Sin ejecutar nada: ¿qué describe
> `covers` con esos valores? ¿Qué le dirías al agente que cambie?

## 4.5. Valores de Rune

Rune tiene sus propios tipos de valores, y también funciona como laboratorio para pensar
en expresiones.

Ya conocés `Color` y `Direction`. El tercero es `Position`: un lugar de la grilla, con una columna
`x` y una fila `y`. Se escribe así:

```ts
const origin: Position = { x: 0, y: 0 };
```

Esa expresión, `{ x: 0, y: 0 }`, describe la posición de la columna 0 y la fila 0: la esquina de
abajo a la izquierda. Las columnas se cuentan desde 0 de izquierda a derecha, y las filas desde 0
de abajo hacia arriba. En una grilla de 6 columnas, entonces, las columnas van de 0 a 5. La esquina
de arriba a la derecha de una grilla de 6 por 4 es `{ x: 5, y: 3 }`, no `{ x: 6, y: 4 }`. Este
detalle, contar desde cero, es una de las fuentes de error más comunes de la programación, en
personas y en agentes. Vas a encontrarlo en los ejercicios.

### Funciones que describen valores

Rune trae dos funciones que trabajan con estos valores. `opposite` recibe una dirección y
describe la dirección contraria: `opposite("north")` describe `"south"`. `neighbor` recibe una posición
y una dirección, y describe la posición de al lado en esa dirección:

```ts
neighbor(origin, "north")                    // describes { x: 0, y: 1 }
neighbor(neighbor(origin, "east"), "east")   // describes { x: 2, y: 0 }
opposite(opposite("east"))                   // describes "east"
```

<!-- Verificado por ejemplos/cap04/valores.test.ts. -->

Lo que está a la derecha de cada `//` es un **comentario**: texto para quien lee, que el lenguaje
ignora. En este libro los usamos así, para decir qué valor describe una expresión.

Aplicar una función a sus argumentos es otra forma de escribir una expresión.
`neighbor(origin, "north")` describe una posición tanto como `{ x: 0, y: 1 }`; son equivalentes. Y, como cualquier
expresión, se puede usar como parte de otra: `neighbor(neighbor(origin, "east"), "east")` es la vecina
al este de la vecina al este del origen.

Dos detalles sobre `neighbor` que vale la pena notar desde ahora.

```prediccion
pregunta: Si `origin` es `{ x: 0, y: 0 }`, ¿qué describe `origin` después de escribir `neighbor(origin, "north")`?
opciones:
  - "`{ x: 0, y: 1 }`: el origen se movió al norte"
  - "`{ x: 0, y: 0 }`: `neighbor` describe otra posición y no cambia nada"
  - "Depende de si el cursor está en el origen"
correcta: "`{ x: 0, y: 0 }`: `neighbor` describe otra posición y no cambia nada"
explicacion: |
  Una expresión describe un valor; no hace nada. `neighbor(origin, "north")` es otra forma de escribir `{ x: 0, y: 1 }`.
```

El primero: **`neighbor` no mueve nada.** No hay ningún cursor que se desplace, ni ninguna grilla
que cambie. `neighbor(origin, "north")` describe una posición, igual que `4 + 1` describe un número.
Después de escribirla, `origin` sigue siendo `{ x: 0, y: 0 }`. Mover el cursor es otra cosa, y es
el tema del capítulo 5.

El segundo: **`neighbor` no mira bordes.** `neighbor(origin, "west")` describe `{ x: -1, y: 0 }`, una
posición que no está en ninguna grilla. Como valor existe; como lugar de la grilla, no. `neighbor` es
una operación total: siempre describe una posición. Saber si esa posición cae adentro de una grilla
es otra pregunta, que Rune responde con otra función, `inside`.

<!-- Verificado por ejemplos/cap04/valores.test.ts. -->

El compilador también comprueba los tipos de los argumentos de una función. `opposite` espera una
dirección; si le das un color, lo rechaza:

```ts rechazado espera=TS2345
const odd = opposite("red");
```

```
error TS2345: Argument of type '"red"' is not assignable to parameter of type 'Direction'.
```

<!-- Verificado por check.sh: el bloque de arriba se rechaza con TS2345. -->

## 4.6. Nombres para valores

Escribir `{ x: 0, y: 0 }` cada vez que querés hablar del origen es incómodo y, peor, oscuro: quien
lee no sabe si ese `{ x: 0, y: 0 }` es “el origen” o una posición que casualmente es la misma. Por
eso los lenguajes permiten darle **nombre** a un valor.

```ts
const width = 6;
const height = 4;
const cells = width * height;                               // describes 24
const northEastCorner: Position = { x: width - 1, y: height - 1 };  // describes { x: 5, y: 3 }
```

<!-- Verificado por ejemplos/cap04/valores.test.ts. -->

`const` declara un nombre. A la izquierda del `=` va el nombre; a la derecha, la expresión que
describe su valor. Opcionalmente, después del nombre y de `:`, el tipo. Desde esa línea en
adelante, el nombre se puede usar en cualquier lugar donde iría la expresión, y describe lo mismo.
`width * height` describe 24 porque `width` describe 6 y `height` describe 4.

A los nombres de un programa se los llama **identificadores**. En TypeScript se escriben sin
espacios; cuando tienen varias palabras, se pegan y cada palabra nueva empieza con mayúscula:
`northEastCorner`, `cellCount`. En este libro los escribimos en inglés; el capítulo 3 explica por
qué.

### Un nombre `const` no cambia

Un nombre declarado con `const` describe siempre el mismo valor. Si intentás darle otro, el
compilador lo rechaza:

```ts rechazado espera=TS2588
const size = 3;
size = 4;
```

```
error TS2588: Cannot assign to 'size' because it is a constant.
```

<!-- Verificado por check.sh: el bloque de arriba se rechaza con TS2588. -->

Puede parecer una limitación. Es una ayuda. Si `size` no puede cambiar, entonces cada vez que leés
`size` en el programa sabés qué describe, sin tener que buscar si en algún lugar alguien le asignó
otra cosa. Es la misma razón por la que en matemática una letra describe el mismo número en toda
la demostración. En el capítulo 11 vas a ver nombres que sí cambian, y vas a ver también por qué
conviene usarlos sólo cuando hacen falta.

### Por qué `width * height` y no `24`

`width * height` y `24` son expresiones equivalentes: describen el mismo número. ¿Por qué preferir
la primera?

Pasa algo parecido con los colores. Hay una forma de escribir “el primer color” como una
expresión que pregunta por el primero, en lugar de escribir directamente el nombre del color azul.
Si algún día cambian los colores, el programa que escribió el nombre del color queda
desactualizado, y el otro sigue funcionando. Es algo que pasa en muchos programas mal escritos.

Con `width * height` pasa lo mismo. Hoy describe 24. Si mañana la grilla es de 8 por 8 y cambiás
sólo `width` y `height`, la expresión describe 64 sin que la toques. El `24` seguiría diciendo 24, y
estaría mal. **Las dos expresiones son equivalentes hoy. Sólo una dice por qué vale lo que vale.**

Este es el primer encuentro con una idea que recorre todo el libro. Un programa no sólo tiene que
describir el valor correcto: tiene que describirlo *de una forma que siga siendo correcta cuando
algo cambie*. Y hay que notar que esto no lo puede comprobar ningún juez que mire sólo valores: el `24` y el
`width * height` pasan exactamente las mismas pruebas. Es una de las cosas que vas a tener que mirar
vos cuando revises código, propio o ajeno.

## 4.7. Los tres momentos de este capítulo

> **A mano.** El ejercicio de abajo (en el repositorio,
> `ejercicios/cap04-valores/01-describir-valores`) te pide completar seis nombres de una grilla de 6 por 4 con expresiones que describan lo que
> dice cada comentario: la cantidad de celdas, la esquina noreste, la vecina al norte del origen,
> la dirección para volver, una comparación y un texto. Antes de escribir cada expresión, conviene
> anotar en papel qué valor tiene que describir.

```ejercicio ruta=cap04-valores/01-describir-valores
```

> **Revisar al agente.** En el ejercicio de abajo (en el repositorio,
> `ejercicios/cap04-valores/02-esquinas-de-la-grilla`), un agente escribió las cuatro esquinas de una grilla de 7 por 5. El compilador acepta su código
> sin una queja, y los comentarios del agente explican su razonamiento con mucha seguridad. Antes de
> correr el juez, la tarea es marcar en papel dónde cae cada esquina del agente y encontrar la idea
> equivocada que las une.

```agente ruta=cap04-valores/02-esquinas-de-la-grilla
```

En este capítulo todavía no hay *delegar con filtro*. Para delegar hace falta poder decir qué
tiene que pasar, y eso empieza a ser interesante cuando hay algo que pasa: es el tema del
capítulo 5.

## Ejercitación

1. **Expresiones equivalentes.** Te proponemos escribir cinco expresiones de TypeScript distintas
   que describan el número 12, con al menos una multiplicación, una resta y paréntesis. Para cada
   una, se pide escribir en castellano cómo se lee.

2. **Qué describe.** Sin ejecutar nada, ¿qué valor describe cada expresión y de qué tipo
   es? `2 + 3 * 4`; `(2 + 3) * 4`; `"Mar" + "tina"`; `3 < 5 && 5 < 4`; `"3" + 2`; `10 / 4`;
   `opposite(opposite("south"))`; `neighbor({ x: 3, y: 2 }, "west")`. Después podés comprobarlo
   escribiendo un test con `expect`, como en el capítulo 3.

3. **Total o parcial.** Para cada operación, se pide decir si es total o parcial en matemática y
   qué hace TypeScript en los casos problemáticos: la resta de dos números; la división de dos números; la
   raíz cuadrada de un número; `opposite`; `neighbor`; “la celda de la grilla en la posición `p`”.
   Para las parciales, también hay que escribir la precondición.

4. **Rojo más norte.** El ejercicio consiste en explicar con tus palabras por qué el compilador acepta
   `const x = "red" + "north";` y rechaza `const x: Color = "red" + "north";`. ¿Qué cambió
   entre las dos líneas? ¿Cuál de las dos protege mejor al resto del programa?

5. **Contar desde cero.** En una grilla de 10 columnas por 3 filas, ¿cuál es la posición de las
   cuatro esquinas y de la celda del medio de la fila de abajo? ¿Hay una sola celda del medio?
   ¿Qué tendrías que decidir para que la pregunta tenga una sola respuesta?

6. **El 24 y el `width * height`.** Un agente te entrega un programa donde aparece `24` en tres
   lugares distintos. En uno es la cantidad de celdas de una grilla de 6 por 4; en otro, las horas
   del día; en otro, una cantidad de marcas. ¿Qué problema tiene ese programa aunque hoy funcione
   bien? ¿Qué le pedirías al agente que cambie?

7. **Revisar al agente, en papel.** Un agente escribió `const average = sum / count;` para
   calcular el promedio de las notas de un curso, y te dijo que “funciona perfecto”. ¿Qué le
   preguntarías antes de aceptarlo? La tarea es escribir la pregunta tal como se la escribirías.

## Lo que el agente no decide por vos

Qué valor tiene que describir cada expresión, y por qué. El agente puede escribir `24` o
`width * height`, `0.1 + 0.2 === 0.3` o una comparación con tolerancia, una división que devuelve
`Infinity` o una que se detiene: todas compilan. Cuál es la correcta depende de qué querés que
signifique el programa y de qué va a cambiar mañana. Eso lo sabés vos, o no lo sabe nadie.

## Referencias

- **ECMA International (2025).** *ECMAScript 2025 Language Specification* (ECMA-262, 16.ª
  edición). Sección 6.1.6.1, “The Number Type”: el formato de doble precisión de IEEE 754, los
  valores `NaN` e `Infinity` y el rango de enteros exactos.
- **IEEE (2019).** *IEEE Standard for Floating-Point Arithmetic* (IEEE 754-2019).
- **Microsoft (2025).** *The TypeScript Handbook*. “Everyday Types”.
  https://www.typescriptlang.org/docs/handbook/2/everyday-types.html
