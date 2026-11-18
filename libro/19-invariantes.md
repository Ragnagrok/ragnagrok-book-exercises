---
capitulo: 19
titulo: "Representación e invariantes"
parte: "III · Modelar información"
bajada: "Un tipo dice qué valores se pueden escribir; un invariante dice cuáles de ésos representan algo. Constructores que chequean, parsear en vez de validar, tipos con marca, dinero en centavos enteros y un centavo que se pierde con los montos negativos."
estado: borrador
publicar: true
---

# 19. Representación e invariantes

En los capítulos 13 a 18 elegiste cómo representar cosas: un registro para una parcela, una
variante para un estado, una lista, un diccionario, un módulo que esconde sus detalles. Cada vez
que se elige una representación aparece una pregunta que el tipo no siempre contesta: de todos
los valores que se pueden escribir con ese tipo, ¿cuáles tienen sentido? Este capítulo trata de
esa pregunta.

Al terminarlo vas a poder decir qué invariante tiene una representación, escribir un constructor
que lo chequea en un solo lugar, convertir datos de afuera en valores de tipos precisos en lugar
de revisarlos en cada uso, marcar con un tipo lo que ya se revisó, representar dinero sin perder
centavos y desconfiar de una ley que sólo está escrita en un comentario.

## 19.1. Lo que el tipo deja escribir

Rune define la grilla así, en `rune/src/grid.ts`:

```ts
export interface Grid<T> {
  readonly width: number;
  readonly height: number;
  /** `rows[y][x]` is the cell at column `x`, row `y`. Row 0 is the bottom one. */
  readonly rows: readonly (readonly T[])[];
  /** Where the cursor stands. Always inside the grid. */
  readonly cursor: Position;
}
```

Veamos el último comentario: *always inside the grid*, siempre adentro de la grilla. El tipo no
dice eso. Dice que `cursor` es una posición, cualquiera. Y como `Grid` es una interfaz, cualquier
objeto con esos cuatro campos es una grilla. Éste, por ejemplo, compila sin una queja:

```ts
const broken: Grid<Marks> = {
  width: 2,
  height: 1,
  rows: [[noMarks, noMarks]],
  cursor: { x: 5, y: 0 },
};
```

Una grilla de dos columnas con el cursor en la columna 5. ¿Qué pasa si se la usa? Esto es lo que
dibuja `toText(broken)`, y esto es lo que responde `run` cuando un programa intenta mover el
cursor hacia el oeste:

```text salida=cursor-afuera
  +---+---+
0 |   |   |
  +---+---+
    0   1

can't move west: the cursor is at the edge, at (5, 0)
```

<!-- Generado por ejemplos/cap19/invariantes.test.ts. -->

El dibujo no muestra el cursor: no está en ninguna celda, así que no hay dónde ponerle la `@`. Y
el motivo de la falla habla de un borde en la posición (5, 0), que no existe. Ninguna de las dos
respuestas es un error de Rune. Rune hizo lo que podía con un valor que nunca tendría que haber
existido. El error está en la línea que armó la grilla, y aparece lejos de ahí, con un mensaje
que no la nombra.

> **Leer con atención.** Un **invariante de representación** es una condición que tiene que
> cumplir todo valor de una representación para representar algo. La grilla de Rune tiene varios:
> el cursor está adentro, hay `height` filas, cada fila tiene `width` celdas. La idea de separar lo
> que una representación puede escribir de lo que representa de verdad la formuló Tony Hoare en
> 1972, en un trabajo sobre cómo demostrar que una representación de datos es correcta.

**Un tipo dice qué valores se pueden escribir; un invariante dice cuáles de ésos representan
algo.** Todo lo que hay entre los dos es un lugar donde puede vivir un error.

## 19.2. Tres maneras de cuidar un invariante

Hay tres formas de cuidar un invariante, y cada una cuida otra cosa.

1. **Que el tipo no tenga valores ilegales.** Es lo que hiciste en el capítulo 14 con las
   variantes, y lo que Yaron Minsky llamó hacer irrepresentables los estados ilegales. `Color`
   tiene cuatro valores, y los cuatro son colores: no hay invariante que cuidar, porque el tipo y
   lo que representa coinciden. Cuando se puede, es lo mejor.
2. **Un constructor que chequea.** Una función que es la puerta de entrada a la representación:
   recibe lo que haga falta, comprueba el invariante y, si no se cumple, no construye nada. Rune
   tiene varias: `gridOf` no acepta un ancho de cero, y `withCursor` no acepta una posición
   afuera de la grilla.
3. **Una ley que se comprueba.** Para las operaciones: “las partes de un reparto suman el total”.
   No la ve ningún tipo. La comprueba un test, sobre todos los casos que el test alcance a mirar.

La grilla rota de la sección anterior muestra el límite de la segunda forma. `withCursor` chequea
que el cursor quede adentro, pero nada obliga a usar `withCursor`: un objeto literal entra por la
ventana. **Un constructor que chequea protege el invariante sólo si es la única puerta.**

Con un agente esto pesa más. Cuando cualquier función puede construir el valor a mano, cada
función nueva es un lugar más donde el invariante se puede romper. Un agente que escribe la
función número cuarenta no se acuerda del comentario de la línea 15 de `grid.ts`, y no tiene por
qué: no lo leyó. Si la regla vive en una sola función y todo pasa por ahí, hay una sola cosa que
revisar. Es la cuenta de la sección 17.8, la del artículo “No desaparece el control, se concentra”:
con piezas que garantizan sus reglas, revisar deja de costar una lectura por línea y pasa a costar
una lectura por pieza.

## 19.3. Parsear en vez de validar

En el capítulo 3 quedó una promesa pendiente. `readColor` convertía un texto en un color con
`text as Color`, y el lint lo rechazaba porque eso no convierte nada: le promete al compilador que
el texto ya es un color. La pregunta era cómo hacerlo bien.

La primera idea suele ser una función que **valida**: mira el texto y contesta si es un color o no.

```prediccion
pregunta: "`isColor(text)` devuelve `true` si `text` es uno de los cuatro colores. Adentro del `if (isColor(text))`, ¿qué tipo tiene `text` para el compilador?"
opciones:
  - "`Color`: la función acaba de comprobar que lo es"
  - "`string`: la función devuelve un booleano, y el compilador no sabe qué significa"
  - "`Color | undefined`, porque podría no ser un color"
correcta: "`string`: la función devuelve un booleano, y el compilador no sabe qué significa"
explicacion: |
  `isColor` devuelve `boolean`. Para el compilador, ese `true` no dice nada sobre `text`:
  podría significar cualquier cosa. Adentro del `if`, `text` sigue siendo un texto cualquiera,
  y pasárselo a `put` es un error de tipo.
```

```ts rechazado espera=TS2345
function isColor(text: string): boolean {
  return colors.some((color) => color === text);
}

function paint(c: Cursor, text: string): void {
  if (isColor(text)) {
    c.put(text);
  }
}
```

```text
error TS2345: Argument of type 'string' is not assignable to parameter of type 'Color'.
```

<!-- Verificado por check.sh: el bloque ts rechazado de arriba. -->

La función supo algo (que el texto es un color) y lo tiró: devolvió un `true` que no dice de qué
texto ni qué cosa comprobó. Quien la usa vuelve a tener un `string`. Y ahí está la tentación de
escribir `text as Color`, que es exactamente la puerta que el lint cierra.

La alternativa es una función que **parsea**: recibe el texto y devuelve el color, o la noticia de
que no lo es.

```ts
export function parseColor(text: string): Color | undefined
```

El resultado no es una respuesta sobre el texto: es el color mismo, con su tipo. Quien la usa
tiene que mirar el caso `undefined` (con `strict`, el compilador no lo deja pasar por alto), y
después de mirarlo tiene un `Color`, no un texto que alguien revisó alguna vez.

> **Leer con atención.** **Validar** es comprobar si un dato cumple una condición y responder sí o
> no. **Parsear** es transformar un dato menos preciso en uno más preciso, o fallar. Un parser
> guarda lo que aprendió en el tipo de lo que devuelve. La consigna *parse, don't validate*
> (“parseá, no valides”) es de Alexis King, en un artículo de 2019.

Hay un lugar natural para parsear: la **frontera** del programa. Los textos que escribe una
persona, los archivos, lo que llega por la red, entran como texto o como algo peor (el capítulo 20
muestra qué devuelve `JSON.parse`). Se parsean una vez, en el borde, y adentro del programa
circulan sólo valores de tipos precisos. Así el interior no tiene que revisar nada, porque no
puede recibir nada sin revisar. **Validar pregunta y se olvida de la respuesta; parsear guarda la
respuesta en el tipo.**

> **A mano.** Te proponemos escribir `parseColor` vos, sin `as`. El enunciado sugiere dos caminos, y
> los dos funcionan porque, adentro de una comparación con `===`, el compilador sabe más que antes
> de ella.

```ejercicio ruta=cap19-invariantes/01-leer-un-color
```

## 19.4. Lo que un tipo no puede decir

Con `Color` fue fácil, porque el conjunto de colores es chico y TypeScript puede listarlo. Muchos
invariantes no son así. “Un número entero”, “un porcentaje entre 0 y 100”, “un texto con forma de
email”: TypeScript no tiene manera de escribir esos conjuntos como tipos. Lo más cerca que se
llega, a primera vista, es ponerles nombre:

```ts
type Percentage = number;

const discount: Percentage = 250;
```

Compila. Y no ganaste nada, porque en TypeScript un nombre así es sólo otro nombre: `Percentage` y
`number` son el mismo tipo, y cualquier número es un `Percentage`. Es el **tipado estructural**
del capítulo 13, el del `Spot` que pasaba por una `Position`: lo que importa es qué valores admite
un tipo, no cómo se lo nombró.

Para estos invariantes queda la segunda forma de la sección 19.2: un constructor que chequea. En
este libro un constructor así devuelve el valor o un motivo, con las variantes del capítulo 14:

```ts
type Parsed<T> = { readonly kind: "ok"; readonly value: T } | { readonly kind: "error"; readonly reason: string };
```

El motivo importa por la misma razón que importan los motivos de las fallas de Rune: lo lee una
persona, o un agente, que tiene que entender qué estaba mal en el dato sin abrir el código.

Pero falta algo. Si `Percentage` es `number`, cualquiera puede saltearse el constructor y escribir
`250`. El constructor tiene que ser la única puerta, y para eso el tipo tiene que distinguir un
número revisado de uno cualquiera.

## 19.5. Tipos con marca

El artículo “Sistemas de tipos para máquinas que programan”, en blog.ragnagrok.com, usa como
ejemplo un `Email` escrito en Haskell: un tipo que envuelve un texto, cuyo constructor no se
exporta, de modo que la única forma de conseguir un `Email` es una función que revisa el texto
primero. Su repositorio tiene ese código y, aparte, el intento de fabricar un `Email` sin pasar
por esa función, que el compilador rechaza.

En TypeScript, por ser estructural, hay que hacerlo de otra manera. La técnica se llama **tipo con
marca** (*branded type*): se le agrega al tipo una propiedad imaginaria, que ningún texto tiene.

```ts
/** A text that was checked to be an email. The only way to get one is `parseEmail`. */
export type Email = string & { readonly __brand: "Email" };

export type ParsedEmail =
  | { readonly kind: "ok"; readonly email: Email }
  | { readonly kind: "error"; readonly reason: string };
```

`string & { readonly __brand: "Email" }` se lee “un texto que además tiene la marca `Email`”.
Ningún texto la tiene de verdad: la propiedad `__brand` no existe cuando el programa corre. Existe
sólo para el compilador, y le alcanza para distinguir. Un `Email` sigue siendo un texto, y se lo
puede usar como texto en todos lados. Pero un texto no es un `Email`:

```ts rechazado espera=TS2322,TS2345
type Email = string & { readonly __brand: "Email" };

function sendWelcome(to: Email): string {
  return `welcome, ${to}`;
}

const ada: Email = "ada@example.com";
const sent = sendWelcome("ada@example.com");
```

```text
error TS2322: Type 'string' is not assignable to type 'Email'.
  Type 'string' is not assignable to type '{ readonly __brand: "Email"; }'.
error TS2345: Argument of type 'string' is not assignable to parameter of type 'Email'.
  Type 'string' is not assignable to type '{ readonly __brand: "Email"; }'.
```

<!-- Verificado por check.sh: el bloque ts rechazado de arriba. -->

Ahora `sendWelcome` dice en su firma algo que antes estaba en un comentario: no recibe cualquier
texto, recibe uno que ya pasó por la revisión. Quien la llama con un texto suelto no compila.

### La única puerta

¿Cómo se consigue, entonces, un `Email`? Con una función que el compilador acepta como prueba:

```ts
export function parseEmail(text: string): ParsedEmail {
  if (isEmail(text)) return { kind: "ok", email: text };
  return { kind: "error", reason: `not an email: ${JSON.stringify(text)}` };
}

/** The only place in the program that decides what an Email is. */
function isEmail(text: string): text is Email {
  // The rule: one "@", something before it, a dot in the domain. Writing it is this chapter's delegation exercise.
}
```

El tipo de respuesta de `isEmail` no es `boolean`: es `text is Email`. Eso se llama un
**predicado de tipo**, y le dice al compilador: “si devuelvo `true`, este texto es un `Email`”.
Adentro del `if`, entonces, `text` ya tiene el tipo `Email`, y `parseEmail` lo puede devolver. Es
la diferencia entre `isColor` y `parseColor`, pero ahora para un conjunto que TypeScript no sabe
listar. Con la regla del repositorio, que es simple a propósito, los tres ejemplos que usa dan
esto:

```text salida=emails
"ada@example.com" -> ok: ada@example.com
"not an email" -> error: not an email: "not an email"
"@example.com" -> error: not an email: "@example.com"
```

<!-- Generado por ejemplos/cap19/invariantes.test.ts. -->

Hay dos formas de fabricar un `Email` sin `parseEmail`, y conviene conocerlas. La primera es `as`:
`"not an email" as Email` compila, porque `as` le ordena al compilador que confíe. El lint del
libro la rechaza:

```
error  Do not use any type assertions  @typescript-eslint/consistent-type-assertions
```

<!-- Verificado por ejemplos/cap19/rechazados/email-con-as.ts (check.sh). -->

La segunda es más incómoda: un predicado que miente. Una función `trustMe(text): text is Email`
cuyo cuerpo es `return true` compila y pasa el lint, y convierte cualquier texto en un `Email`.
El compilador no lee el cuerpo de un predicado; cree lo que el tipo dice. (Está comprobado en
`ejemplos/cap19/invariantes.test.ts`.)

Eso no le quita valor a la marca. Le pone un nombre exacto a lo que garantiza. **Una marca no
prueba que el dato sea válido: prueba que pasó por el único lugar que lo decide.** Para confiar
en todos los `Email` del programa alcanza con confiar en `isEmail`, y en que nadie abrió una
puerta. Lo primero se comprueba con tests; lo segundo, con el lint bloqueado del capítulo 20. Es
el control que se concentra: en lugar de revisar cada función que recibe un email, se revisa una.

> **Para ampliar.** No es la única forma de lograrlo en TypeScript. Una clase con un campo
> privado (capítulo 18) también se distingue de cualquier otro objeto con la misma forma, y su
> constructor puede ser privado, como en el `Email` de Haskell. La marca tiene la ventaja de que
> no cambia nada cuando el programa corre: un `Email` es un texto, sin envoltorio.

> **Delegar con filtro.** La regla de `isEmail` cabe en un renglón, y por eso es fácil
> escribirla mal. Conviene escribir el juez de `parseEmail` antes de mirar el programa del agente.

```ejercicio ruta=cap19-invariantes/03-email
```

## 19.6. Dinero en centavos enteros

En el capítulo 4 viste que `0.1 + 0.2` no es `0.3`. Los números de TypeScript son de punto flotante,
y no pueden representar exactamente la mayoría de las fracciones decimales. Para el dinero, eso es
inaceptable: los centavos se pierden de a poco, en redondeos que nadie eligió. La representación
habitual es otra: **los montos van en centavos enteros**. $100,01 es `10001`. Mientras los números
sean enteros y no pasen de 2⁵³ (el límite del capítulo 4), las sumas y las restas son exactas.

Representar en centavos tiene un invariante (el monto es entero) y obliga a una operación que con
coma no hacía falta pensar: **repartir**. Una comisión del 3,5% sobre $100,01, un descuento entre
tres productos, un pago entre dos comercios. Repartir 10.001 centavos en proporción 35 a 965 da
350,035 y 9.650,965, que no son centavos. Hay que redondear, y al redondear se pierde algo que
hay que devolver. La operación tiene una ley: **las partes suman exactamente el total. No se crea
ni se pierde un centavo.** Martin Fowler describió en 2002 un tipo `Money` con una operación de
este estilo, y desde entonces es un patrón conocido.

El artículo “No desaparece el control, se concentra” tiene un `Money` en PHP con su
`allocate`. Le pedimos a un agente que lo pasara a TypeScript. Ésta es su respuesta:

```agente ruta=cap19-invariantes/02-repartir-sin-perder
```

El agente hizo un trabajo cuidadoso. PHP tiene división entera (`intdiv`) y TypeScript no:
`cents * w / total` da un número con coma, y hay que redondearlo. El agente buscó una función que
redondeara igual que `intdiv`, encontró `Math.trunc`, que corta los decimales, y lo dejó escrito
en el comentario. Probó con la comisión del artículo y le dio 351 y 9.650, que suman 10.001.

> **Revisar al agente.** Antes de seguir, vale la pena hacer en papel la cuenta que pide el
> enunciado del ejercicio: `allocate(-1, [1, 1])`, un centavo de reintegro en dos partes iguales.

```prediccion
pregunta: "Con el código del agente, ¿qué devuelve `allocate(-1, [1, 1])`?"
opciones:
  - "`[-1, 0]`: el centavo suelto va a la primera parte"
  - "`[0, 0]`: las partes se redondean hacia el cero y el centavo suelto no se reparte"
  - "`[0, -1]`"
  - "Falla, porque no se puede repartir un monto negativo"
correcta: "`[0, 0]`: las partes se redondean hacia el cero y el centavo suelto no se reparte"
explicacion: |
  Cada parte es `Math.trunc(-0.5)`, que es 0 (en realidad `-0`, un cero negativo que JavaScript distingue del 0 en muy pocos lugares).
  Las partes suman 0, así que `left` es `-1 - 0`, o sea -1. El `for` corre mientras `i < -1`:
  ninguna vez. Las partes suman 0 y el monto era -1. Un centavo desapareció.
```

### El centavo perdido

`Math.trunc` corta los decimales. Para los números positivos eso es redondear para abajo. Para
los negativos es redondear **para arriba**, hacia el cero: `Math.trunc(-0.5)` es 0, no -1. Y la
cuenta de centavos sueltos estaba pensada para el otro caso. Con montos positivos, las partes
truncadas suman de menos, `left` es positivo y el `for` reparte lo que falta. Con montos
negativos, las partes suman de más (más cerca del cero), `left` da negativo, y un `for` que cuenta
hasta un número negativo no corre nunca.

El agente tradujo bien. `intdiv` también redondea hacia el cero, y el `Money` original de PHP
tiene exactamente el mismo error: es el error que cuenta el artículo. Lo encontró un test de
propiedades, una idea que el capítulo 22 desarrolla: generar miles de repartos al azar y
comprobar la ley en cada uno. Con fast-check, la biblioteca de propiedades del libro, sobre la
versión del agente, falla enseguida, y fast-check achica el contraejemplo hasta el más chico que
encuentra: -1 centavo en partes `[1, 1]`. Es el mismo caso mínimo que da el repositorio del
artículo en PHP.

Hay un detalle más, y es el que hace a este error difícil de ver. Si el generador produce sólo
montos de cero o más, la misma ley, sobre el mismo código con el error, pasa diez mil casos sin
fallar (también está en `ejemplos/cap19/invariantes.test.ts`). El comentario dice una ley. Un test
que sólo mira donde la ley se cumple no la comprueba: la repite.

```prediccion
pregunta: "Un test de la ley prueba diez mil repartos al azar, con montos entre 0 y 1.000.000, y pasa. ¿Qué te dice sobre `allocate`?"
opciones:
  - "Que la ley se cumple: diez mil casos es mucho"
  - "Que la ley se cumple para montos de cero o más; sobre los negativos no dice nada"
  - "Nada: un test al azar nunca dice nada"
correcta: "Que la ley se cumple para montos de cero o más; sobre los negativos no dice nada"
explicacion: |
  Un test de propiedades es una muestra muy grande, pero es una muestra de lo que el generador
  produce. Si el generador nunca produce un monto negativo, el test no puede encontrar el centavo
  perdido. Diez mil casos dentro de la zona segura valen lo mismo que uno.
```

### Dos arreglos

El primer arreglo cambia una palabra: `Math.floor` en lugar de `Math.trunc`. `Math.floor` redondea
siempre hacia abajo, hacia menos infinito, también con negativos: `Math.floor(-0.5)` es -1. Así
cada parte queda en su parte exacta o por debajo, las partes suman de menos, `left` nunca es
negativo (y es menor que la cantidad de partes), y el `for` del agente vuelve a ser correcto tal
como está. `allocate(-1, [1, 1])` da `[0, -1]`.

El segundo arreglo es el del artículo: dejar el redondeo hacia el cero y repartir los sueltos con
su signo, sumando -1 en lugar de 1 cuando `left` es negativo. También cumple la ley. Pero para
`allocate(-1, [1, 1])` da `[-1, 0]`: el centavo de reintegro le toca a la otra parte. Los dos
arreglos son correctos según la ley, y le dan el centavo a partes distintas. **Cuál es el bueno no
lo decide la ley: lo decide quien sabe a quién le corresponde ese centavo.**

### ¿Y `bigint`?

TypeScript tiene otro tipo de número, `bigint`, para enteros de cualquier tamaño: `10001n` es un
`bigint`. No tiene el límite de 2⁵³, y su división es entera. Parece hecho para el dinero.

```prediccion
pregunta: "¿Cuánto vale `-1n / 2n`?"
opciones:
  - "`0n`: la división de bigint corta hacia el cero, como `intdiv`"
  - "`-1n`: la división entera redondea hacia abajo"
  - "`-0.5`"
correcta: "`0n`: la división de bigint corta hacia el cero, como `intdiv`"
explicacion: |
  La división de `bigint` descarta la parte fraccionaria, o sea que redondea hacia el cero, igual
  que `intdiv` y que `Math.trunc`. Pasar los montos a `bigint` arregla el límite de 2⁵³, pero no
  el centavo perdido.
```

`-1n / 2n` es `0n`. La división de `bigint` redondea hacia el cero, igual que la de PHP. Pasar a
`bigint` resuelve un problema (los montos enormes) y deja intacto el otro. Además, `bigint` y
`number` no se mezclan, y el compilador lo vigila:

```ts rechazado espera=TS2365
function addFee(cents: bigint, fee: number): bigint {
  return cents + fee;
}
```

```text
error TS2365: Operator '+' cannot be applied to types 'bigint' and 'number'.
```

<!-- Verificado por check.sh: el bloque ts rechazado de arriba. -->

Es una ventaja y un costo. Nadie suma por accidente un monto con un porcentaje con coma, pero cada
conversión hay que escribirla, y en cada una hay que decidir cómo se redondea. Para montos de
personas y comercios, `number` entero alcanza (2⁵³ centavos son más de noventa billones de
pesos). Para otros dominios, `bigint` es la opción. Lo que no cambia con ninguna de las dos es
que el redondeo es una decisión, y que la ley hay que comprobarla.

> **Para reflexionar.** El artículo compara el reparto con la forma vieja de calcular la comisión:
> multiplicar el total por 0,035 y redondear a dos decimales. Con $100,01 eso da $3,50, y
> `allocate` da 351 centavos. Ninguna de las dos cuentas está mal. ¿Quién decide cuál se usa? ¿Lo
> podría decidir un test?

## 19.7. Leyes que valen aunque no mires

El artículo “Construir o podar el infinito”, en blog.ragnagrok.com, toma una imagen de la física.
La energía de un gas aislado vale lo mismo aunque no sepas dónde está ninguna de sus moléculas.
Emmy Noether mostró en 1918 que esas cantidades que se conservan salen de las simetrías del
sistema, no del detalle de cada trayectoria. El equivalente en un programa son los invariantes y
las leyes: lo que tiene que valer pase lo que pase en el detalle. Cuando no podés leer cada línea
que escribió un agente, lo que te queda son esas reglas.

Pero la imagen tiene una trampa, y este capítulo la mostró dos veces. En la física, la
conservación de la energía vale aunque nadie la haga cumplir. En un programa, un invariante vale
sólo si algo lo hace cumplir. El comentario de `Grid` decía “siempre adentro”, y un objeto literal
lo desmintió. El comentario de `allocate` decía “no se pierde un centavo”, y se perdía.

| Invariante | Quién lo hace cumplir | Qué clase de seguridad da |
|---|---|---|
| Un `Color` es uno de cuatro | El tipo | Garantía: no hay otro valor posible |
| El cursor está adentro de la grilla | `gridOf` y `withCursor`, si nadie arma la grilla a mano | Garantía con una condición que nadie vigila |
| Un `Email` pasó por la regla | La marca, con el lint bloqueado | Garantía de origen: todo `Email` salió de `isEmail` |
| La regla de `isEmail` es la correcta | Los tests del juez | Muestra: los casos que alguien imaginó |
| Las partes de `allocate` suman el total | Un test de propiedades | Muestra grande, del tamaño de lo que genera el generador |

Es la distinción del capítulo 1 entre una muestra, una lista y una garantía, ahora aplicada a la
representación. **Una ley escrita en un comentario no es una ley: es una afirmación que nadie
comprobó.** Se vuelve una ley de conservación del programa recién cuando un tipo, un constructor
o un test la hace valer, y vale exactamente hasta donde ese mecanismo alcanza.

## 19.8. ¿Quién comprobó todo esto?

Repasemos lo que hizo el compilador en este capítulo. Rechazó un texto suelto donde iba un `Email`,
rechazó sumar un `bigint` con un `number` y obligó a mirar el `undefined` de `parseColor`. Aceptó,
en cambio, la grilla con el cursor afuera, el `as Email` (que frenó el lint, no él), el predicado
que miente y el centavo perdido. Lo que separó una cosa de la otra no fue la gravedad del error:
fue qué clase de error puede ver un compilador.

Esa pregunta abre la Parte IV, que se llama, justamente, “¿Cómo sé que está bien?”. El capítulo
20 dibuja con precisión el mapa de lo que el compilador ve, dónde tiene agujeros y cómo se cierran
para que nadie, tampoco un agente apurado, los pueda abrir. Los capítulos 21 y 22 se ocupan de lo
que queda del otro lado: los tests por ejemplos y las propiedades, la herramienta que encontró el
centavo perdido de `allocate`.

## 19.9. Los tres momentos de este capítulo

> **A mano.** `parseColor`, la conversión de texto a color que el capítulo 3 dejó pendiente. La
> tarea es escribirla sin `as`, y antes hacer la lista de textos que alguien podría creer que son
> colores. El ejercicio está en la sección 19.3.

> **Revisar al agente.** El `allocate` que el agente pasó de PHP a TypeScript, con su comentario
> que promete una ley. Si leíste la sección 19.6 ya sabés dónde está el error: el ejercicio es
> arreglarlo y que el juez pase entero, negativos incluidos.

```ejercicio ruta=cap19-invariantes/02-repartir-sin-perder
```

> **Delegar con filtro.** `parseEmail`, con la regla del repositorio del artículo. La idea es
> escribir el juez en papel antes de mirar el programa del agente, que dice haberlo probado con los
> dos ejemplos del pedido. El ejercicio está en la sección 19.5.

## Ejercitación

1. **Invariantes a la vista.** Para cada representación, se pide escribir su invariante en una
   oración y decir con cuál de las tres formas de la sección 19.2 lo cuidarías: (a) una fecha como
   tres números `day`, `month`, `year`; (b) un rango de precios como `{ min: number; max: number }`;
   (c) el estado de un pedido como `{ paid: boolean; shipped: boolean }`, donde no se puede enviar
   lo que no se pagó; (d) una lista de jugadores sin nombres repetidos.

2. **Variante o constructor.** Del ejercicio anterior, ¿cuáles se pueden reescribir para que el
   tipo no tenga valores ilegales, como en el capítulo 14? Te proponemos reescribir al menos uno.

3. **Validar o parsear.** La tarea es reescribir como parser esta función que valida:
   `function isDirection(text: string): boolean`. ¿Qué tipo devuelve tu versión? ¿Qué puede
   hacer quien la llama que antes no podía?

4. **Una marca para el dinero.** Te proponemos escribir un tipo con marca `Cents` y su constructor
   `parseCents(n: number): Cents | undefined`, que acepta sólo enteros seguros
   (`Number.isSafeInteger`). ¿Qué pasa con `parseCents(0.1 + 0.2)`? ¿Y con `parseCents(2 ** 53)`?
   Después, podés escribir `plus(a: Cents, b: Cents): Cents`. ¿Necesitás chequear algo adentro de
   `plus`? ¿Por qué, o por qué no?

5. **El predicado que miente.** Se pide escribir un `isEmail` que compile, pase el lint y deje
   entrar `"not an email"`. ¿Lo atrapa el juez del ejercicio de `parseEmail`? ¿Qué caso del juez lo
   atrapa primero?

6. **Repartir a mano.** El ejercicio consiste en calcular con `Math.floor` y con el arreglo del
   artículo: `allocate(-7, [1, 1, 1])` y `allocate(7, [1, 1, 1])`. ¿Dan lo mismo los dos arreglos
   con el monto positivo? ¿Y con el negativo?

7. **La ley en el generador.** ¿Qué tendría que generar un test de la ley
   de `allocate` para poder encontrar el centavo perdido? La respuesta cabe en una oración. Después,
   se pide nombrar otro caso que tu generador tendría que producir y que no sea un monto negativo
   (una pista: los pesos).

8. **Para discutir.** “Si el agente escribe los constructores, también puede escribir los predicados
   que mienten. Entonces las marcas no sirven.” Te proponemos escribir un argumento a favor y uno en
   contra, usando la idea de “la única puerta”.

## Lo que el agente no decide por vos

Qué valores representan algo. Un agente elige una representación en segundos, y casi siempre
elige la que se escribe más rápido: un `string`, un `number`, un objeto literal. Decidir cuál es el
invariante, dónde está la única puerta que lo chequea y qué ley tienen las operaciones es tuyo,
porque es lo que dice qué significa el programa. También es tuyo lo que la ley no decide: a quién
le toca el centavo que sobra, si `"Red"` es un color, si `"a@b."` debería ser un email. Y cuando
un comentario promete una ley, es tuyo preguntar qué la comprueba, y sobre qué casos.

## Referencias

- **Hoare, C. A. R. (1972).** “Proof of correctness of data representations”. *Acta Informatica*,
  1(4), 271-281. <https://doi.org/10.1007/BF00289507>
- **King, A. (2019).** “Parse, don't validate”.
  <https://lexi-lambda.github.io/blog/2019/11/05/parse-don-t-validate/>
- **Minsky, Y. (2011).** “Effective ML Revisited” (el origen de *make illegal states
  unrepresentable*). Jane Street Tech Blog. <https://blog.janestreet.com/effective-ml-revisited/>
- **Fowler, M. (2002).** *Patterns of Enterprise Application Architecture*. Addison-Wesley. El
  patrón *Money*.
- **Noether, E. (1918).** “Invariante Variationsprobleme”. *Nachrichten von der Gesellschaft der
  Wissenschaften zu Göttingen*.
- **Sawady O'Connor, F. (2026).** “Sistemas de tipos para máquinas que programan”.
  blog.ragnagrok.com.
  <https://blog.ragnagrok.com/es/2026-06-18-sistemas-de-tipos-para-maquinas-que-programan>.
  Repo: github.com/Ragnagrok/type-systems-for-machines-that-program (el `Email` de Haskell).
- **Sawady O'Connor, F. (2026).** “No desaparece el control, se concentra”. blog.ragnagrok.com.
  <https://blog.ragnagrok.com/es/2026-10-30-no-desaparece-el-control-se-concentra>. Repo:
  github.com/Ragnagrok/control-doesnt-go-away-it-concentrates (el `Money` de PHP y su centavo).
- **Sawady O'Connor, F. (2026).** “Construir o podar el infinito”. blog.ragnagrok.com.
  <https://blog.ragnagrok.com/es/2026-10-24-construir-o-podar-el-infinito>
- **Microsoft (2025).** *The TypeScript Handbook*. “Narrowing” (predicados de tipo).
  <https://www.typescriptlang.org/docs/handbook/2/narrowing.html>
- **MDN Web Docs.** `Math.trunc`, `Math.floor` y `BigInt` (la división de `bigint` redondea hacia
  el cero). <https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt>
