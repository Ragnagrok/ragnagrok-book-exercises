---
capitulo: 16
titulo: "Diccionarios y conjuntos"
parte: "III · Modelar información"
bajada: "Elegir cómo guardar algo según lo que le vas a preguntar. Conjuntos para saber si algo está, diccionarios para buscar por clave y para contar, por qué una posición no sirve como clave, y la diferencia entre un mundo denso y uno disperso."
estado: borrador
publicar: true
---

# 16. Diccionarios y conjuntos

Al final del capítulo 15 quedaron dos descripciones del mismo nivel de Sokoban: una con listas de
coordenadas, otra con una grilla de símbolos. Cada una respondía rápido unas preguntas y despacio
otras. Este capítulo convierte esa observación en un criterio: **se elige la representación por
lo que le vas a preguntar**. Al terminarlo vas a poder usar conjuntos (`Set`) y diccionarios
(`Map`), contar con un diccionario, escribir claves que funcionen para posiciones, decidir entre
copiar y modificar, y elegir entre una grilla densa, un mundo disperso y una simple lista.

## 16.1. Preguntar antes de guardar

Casi todo lo que un programa le pregunta a sus datos es de una de tres clases:

- **¿Está?** ¿Hay una pared en (2, 0)? ¿Ya pasé por esta celda? ¿Este color aparece en la grilla?
- **¿Qué hay en…?** ¿Qué semana tiene la etiqueta “W3”? ¿De qué color está pintada la celda
  (5, 8)?
- **¿Cuántos?** ¿Cuántas celdas tienen rojo? ¿Cuántas veces aparece cada color?

Con lo que viste en el capítulo 15, las tres se responden con un recorrido de lista. “¿Está?” es
un `some`. “¿Qué hay en…?” es un `find`. “¿Cuántos?” es un `filter` seguido de `length`, o un
`reduce`. Funcionan. Pero cada pregunta recorre la lista entera, o hasta encontrar lo que busca, y
el código que la responde dice *cómo* buscar en lugar de decir *qué* se pregunta.

Hay estructuras hechas para cada una de estas preguntas. Un **conjunto** responde “¿está?”. Un
**diccionario** responde “¿qué hay en esta clave?”, y con eso, también “¿cuántos?”. No es que
resuelvan problemas que una lista no resuelve: es que **la pregunta queda escrita en una sola
operación con nombre**, y esa operación no depende de cuántos elementos haya.

> **Leer con atención.** Elegir una **representación** es decidir cómo se guarda una información
> en el programa. No hay una representación buena en general: hay una buena para las preguntas
> que el programa le va a hacer. Por eso, antes de elegir, conviene escribir esas preguntas.

## 16.2. Conjuntos

Un conjunto guarda valores sin repetir y sin que importe el orden. Se construye con `new Set`, a
partir de una lista:

```ts id=conjunto-de-colores
export const used = new Set<Color>(["red", "blue", "red"]);
```

La lista tenía tres elementos, y el conjunto tiene dos: el segundo `"red"` no agrega nada, porque
ya estaba. Las preguntas básicas son `has` (¿está?) y `size` (¿cuántos distintos hay?):

```text salida=conjunto-basico
used.size          2
used.has("red")    true
used.has("green")  false
```

<!-- Generado por ejemplos/cap16/diccionarios.test.ts. -->

> **Leer con atención.** Un **conjunto** (`Set<T>`) es un valor que contiene valores de tipo `T`
> sin repeticiones. Su pregunta principal es `has(x)`: si `x` está. `size` describe cuántos
> elementos distintos tiene. El orden en que se agregaron no forma parte de lo que el conjunto
> dice, aunque al recorrerlo se lo visite en ese orden.

Que no haya repeticiones da, gratis, una pregunta que con listas costaba un recorrido entero:
cuántos valores distintos hay.

```ts id=distintos
export function distinctColors(cs: readonly Color[]): number {
  return new Set(cs).size;
}
```

Un conjunto se puede recorrer con `for … of`, como una lista, y se puede convertir en lista con
los tres puntos: `[...used]` describe `["red", "blue"]`. El orden de ese recorrido es el orden en
que los elementos entraron por primera vez (MDN, s. f.-b). Es un orden fijo, que no cambia de una
ejecución a otra, pero no es algo que el conjunto *diga*: dos conjuntos con los mismos elementos
cargados en distinto orden son, como conjuntos, el mismo.

### Modificar un conjunto

`add` agrega un elemento y `delete` lo saca. Los dos **modifican** el conjunto, como `push`
modificaba una lista. Y, como con las listas, hay un tipo que no tiene esos comandos:
`ReadonlySet<T>`, con `has`, `size` y el recorrido, y nada más. En este libro, los parámetros que
son conjuntos llevan ese tipo, por la misma razón que las listas llevan `readonly`. Volvemos a
esto en la sección 16.7.

## 16.3. Diccionarios

Un diccionario asocia **claves** con **valores**. En un diccionario de verdad, la clave es la
palabra y el valor, su definición. En un programa, la clave puede ser una etiqueta y el valor, la
semana que lleva esa etiqueta:

```ts id=por-etiqueta
export function indexByLabel(weeks: readonly Week[]): Map<string, Week> {
  const byLabel = new Map<string, Week>();
  for (const w of weeks) {
    byLabel.set(w.label, w);
  }
  return byLabel;
}
```

El tipo `Map<string, Week>` se lee “un diccionario de textos en semanas”: las claves son de tipo
`string` y los valores, de tipo `Week`. `set(k, v)` asocia la clave `k` con el valor `v`, y
`get(k)` describe el valor asociado a `k`. Con las semanas del capítulo 15,
`indexByLabel(weeks).get("W3")` describe la tercera semana, sin recorrer nada.

¿Y si la clave no está? `get("W9")` describe `undefined`, y esta vez **el tipo lo dice**: el tipo
de `get` es `Week | undefined`. Es la diferencia con los corchetes de las listas, del capítulo 15.
Allí la lectura podía no encontrar nada y el tipo lo callaba; acá el compilador no te deja usar el
resultado de `get` como una semana hasta que te ocupes del caso en que no hay ninguna.

> **Leer con atención.** Un **diccionario** (`Map<K, V>`) asocia cada **clave** de tipo `K` con un
> **valor** de tipo `V`. Cada clave aparece una sola vez. `get(k)` describe el valor asociado a
> `k`, o `undefined` si `k` no es una clave; `has(k)` dice si lo es. Es una operación parcial, y su
> tipo, `V | undefined`, lo dice.

Hay otra cosa que dice la definición: **cada clave aparece una sola vez**. Si dos semanas
tuvieran la misma etiqueta, el segundo `set` reemplazaría al primero, y `indexByLabel` se quedaría
sólo con la última. No es un error de `Map`: es lo que significa que la etiqueta sea la clave. Si
pueden repetirse, no son una buena clave, o el valor tiene que ser una lista de semanas. Es una
decisión del contrato, y no la va a tomar el compilador.

### Un diccionario que ya conocías

Venís usando un diccionario desde la Parte II sin llamarlo así. En el capítulo 13 viste que las
marcas de una celda, el tipo `Marks` de Rune, son un `Readonly<Record<Color, number>>`: un
registro con un campo por color, que también se puede leer como un diccionario que a cada color
le asocia una cantidad. Y Rune
escribe cada color en el texto de la grilla con otro diccionario igual, de colores en letras.

`Record<K, V>` y `Map<K, V>` asocian claves con valores, pero prometen cosas distintas. Un
`Record<Color, number>` tiene un valor **para cada** color, siempre: es total, y el compilador
exige que estén los cuatro. Un `Map<Color, number>` puede tener algunos colores y otros no: es
parcial, y por eso su `get` puede describir `undefined`. **Cuando las claves son una variante
cerrada y todas tienen un valor, `Record` dice más; cuando sólo algunas lo tienen, o las claves
no se conocen de antemano, hace falta un `Map`.**

## 16.4. Contar

Contar cuántas veces aparece cada cosa es un acumulador cuyo valor es un diccionario. Para una
lista de colores:

```ts id=contar
export function tally(cs: readonly Color[]): Map<Color, number> {
  const counts = new Map<Color, number>();
  for (const c of cs) {
    counts.set(c, (counts.get(c) ?? 0) + 1);
  }
  return counts;
}
```

Las tres decisiones del capítulo 11 siguen ahí. Empieza vacío: sin elementos, ningún color tiene
cuenta. Se actualiza sumando 1 en la clave del elemento actual. Se lee al terminar. La única parte
nueva es `counts.get(c) ?? 0`. El operador `??` se lee “o, si no hay nada”: describe lo de la
izquierda, salvo que sea `undefined`, y en ese caso lo de la derecha. La primera vez que aparece
un color, `get` describe `undefined`, y la cuenta empieza de 0.

```prediccion
pregunta: Si `counts = tally(["red", "blue", "red", "green", "red"])`, ¿qué describe `counts.get("black")`?
opciones:
  - "0"
  - "undefined"
  - "Falla: \"black\" no es una clave"
  - "No compila: falta \"black\" en el diccionario"
correcta: "undefined"
explicacion: |
  `tally` sólo asocia cuentas a los colores que aparecen. "black" no apareció, así que no es una
  clave, y `get` describe `undefined`. El tipo de `get` es `number | undefined` justamente por
  eso.
```

```text salida=contar
counts.get("red")    3
counts.get("black")  undefined
counts.size          3
```

<!-- Generado por ejemplos/cap16/diccionarios.test.ts. -->

### El atajo que el lint no deja tomar

Hay una versión de `tally` que se ve en mucho código, y que un agente puede escribir: primero se
asegura de que la clave esté, y después lee con un signo de admiración al final del `get`.

```ts
if (!counts.has(c)) {
  counts.set(c, 0);
}
counts.set(c, counts.get(c)! + 1);
```

```text
10:19  error  Forbidden non-null assertion  @typescript-eslint/no-non-null-assertion
```

<!-- Verificado por ejemplos/cap16/rechazados/contar-con-admiracion.ts (check.sh). -->

El `!` le dice al compilador “confiá en mí: esto no es `undefined`”. En este caso es verdad, porque
la línea de arriba lo garantiza. Pero el compilador no puede comprobarlo, y el día que alguien
cambie la línea de arriba, el `!` va a seguir afirmando algo que ya no es cierto. Por eso el lint
de este libro lo prohíbe, igual que prohíbe `as`: **una afirmación que el compilador no comprueba
es una precondición escrita donde nadie la va a revisar.** El `??` dice qué hacer si no hay nada,
y eso sí se puede comprobar.

### Con un `Record`, si querés los ceros

`tally` no dice nada de los colores que no aparecen. Si lo que hace falta es una cuenta para los
cuatro colores, con 0 donde corresponde, el tipo que lo dice es `Marks`:

```ts id=contar-todos
export function tallyAll(cs: readonly Color[]): Marks {
  let counts: Marks = noMarks;
  for (const c of cs) {
    counts = { ...counts, [c]: counts[c] + 1 };
  }
  return counts;
}
```

Empieza en `noMarks`, que tiene 0 para cada color, y en cada elemento describe un registro nuevo
igual al anterior, con un color más. Acá `counts[c]` no puede ser `undefined`, porque un
`Record<Color, number>` tiene un valor para cada color: la lectura es total. Las dos funciones
cuentan lo mismo, y dan respuestas distintas a una pregunta que el pedido tiene que contestar:
¿un color que no aparece tiene cuenta 0, o no tiene cuenta?

## 16.5. Claves que no son lo que parecen

En el capítulo 15 quedó una advertencia: `includes` no funciona bien con posiciones, porque
compara registros como `===`, y en el capítulo 13 viste que dos registros con el mismo contenido
no son el mismo registro. Con conjuntos y diccionarios pasa lo mismo, y es más fácil de pasar por
alto, porque no hay ningún `===` a la vista.

```ts id=objetos-como-claves
export const visited = new Set<Position>([{ x: 0, y: 0 }, { x: 0, y: 0 }]);
```

```prediccion
pregunta: ¿Qué describen `visited.size` y `visited.has({ x: 0, y: 0 })`?
opciones:
  - "1 y true"
  - "2 y true"
  - "2 y false"
  - "No compila: una posición no puede estar en un conjunto"
correcta: "2 y false"
explicacion: |
  Cada `{ x: 0, y: 0 }` escrito en el programa crea un registro nuevo. El conjunto compara
  registros por identidad, no por contenido: los dos que se agregaron son distintos entre sí, y
  el de la pregunta es un tercero, distinto de los dos.
```

```text salida=objetos-como-claves
visited.size                 2
visited.has({ x: 0, y: 0 })  false
```

<!-- Generado por ejemplos/cap16/diccionarios.test.ts. -->

Para un conjunto, dos números son iguales si son el mismo número, y dos textos, si tienen las
mismas letras. Pero dos registros son iguales sólo si son **el mismo registro**: el mismo valor
creado una vez, no dos registros con el mismo contenido. La regla que usan `Set` y `Map` para
decidir si dos claves son la misma se llama *SameValueZero* (MDN, s. f.-a), y para los registros,
las listas y cualquier objeto compara identidad. Es la misma regla de `includes`. Por eso en el
capítulo 15 había que preguntar con `samePosition`, que compara `x` con `x` e `y` con `y`.

> **Leer con atención.** Un `Set` o un `Map` reconoce dos números o dos textos como la misma
> clave si tienen el mismo valor. Dos registros, en cambio, son la misma clave sólo si son el
> mismo registro. **Una posición, un registro o una lista no sirven como clave** cuando lo que
> querés comparar es su contenido.

### Claves de texto

La salida es convertir cada posición en algo que sí se compare por valor: un texto.

```ts id=clave
/** The key of a position: its two coordinates, with a comma in between. */
export function keyOf(p: Position): string {
  return `${p.x},${p.y}`;
}
```

Lo que está entre comillas invertidas es una **plantilla de texto**: un texto donde cada
`${…}` se reemplaza por el valor de la expresión de adentro. `keyOf({ x: 3, y: 1 })` describe
`"3,1"`. Ahora dos posiciones con el mismo contenido tienen la misma clave, aunque sean registros
distintos, y el conjunto las reconoce:

```text salida=claves-de-texto
new Set([keyOf({ x: 0, y: 0 }), keyOf({ x: 0, y: 0 })]).size  1
new Set([keyOf({ x: 0, y: 0 })]).has(keyOf({ x: 0, y: 0 }))   true
```

<!-- Generado por ejemplos/cap16/diccionarios.test.ts. -->

La coma no es un adorno. Una clave tiene que cumplir dos condiciones. La primera ya la viste:
**posiciones iguales, claves iguales**. La segunda es la que se olvida: **posiciones distintas,
claves distintas**. Si la función que arma la clave confunde dos posiciones distintas, el
diccionario va a mezclar lo que guarda en una con lo que guarda en la otra, sin ningún aviso. Con
una coma en el medio, el texto de la clave dice exactamente dónde termina una coordenada y empieza
la otra. Sin ella, no. El ejercicio de delegar de este capítulo es justamente ese caso.

> **Para reflexionar.** `keyOf` convierte una posición en texto. ¿Se puede volver del texto a la
> posición? Vale la pena escribir en papel la función que lo haría, y pensar qué debería hacer con
> un texto como `"3"` o `"a,b"`, que no es la clave de ninguna posición.

## 16.6. Un mundo disperso

Con claves de texto, el nivel del capítulo 15 se puede describir con conjuntos en lugar de
listas. Es la misma idea, la de las coordenadas por clase de objeto, con la estructura que
corresponde a la pregunta que más se hace: “¿hay una pared acá?”.

```ts id=nivel-disperso
export interface SparseLevel {
  readonly width: number;
  readonly height: number;
  readonly walls: ReadonlySet<string>;
  readonly boxes: ReadonlySet<string>;
  readonly targets: ReadonlySet<string>;
  readonly player: Position;
}

export function keysOf(ps: readonly Position[]): ReadonlySet<string> {
  return new Set(ps.map(keyOf));
}

export function toSparse(level: Level): SparseLevel {
  return {
    width: level.width,
    height: level.height,
    walls: keysOf(level.walls),
    boxes: keysOf(level.boxes),
    targets: keysOf(level.targets),
    player: level.player,
  };
}
```

`keysOf` es un `map` (cada posición, a su clave) seguido de un conjunto. Y las preguntas del juego
quedan escritas como preguntas:

```ts id=preguntas-dispersas
/** Whether the player or a box could step onto `p`: there's no wall and no box there. */
export function isFree(level: SparseLevel, p: Position): boolean {
  const k = keyOf(p);
  return !level.walls.has(k) && !level.boxes.has(k);
}

/** Whether every box is on a target. */
export function won(level: SparseLevel): boolean {
  for (const box of level.boxes) {
    if (!level.targets.has(box)) {
      return false;
    }
  }
  return true;
}
```

`won` es el ejercicio de delegar del capítulo 15, en la otra representación: recorre las cajas, y
para cada una pregunta si es un destino. Con un conjunto vacío de cajas, el ciclo no da ninguna
vuelta y el nivel está ganado, como pedía aquel pedido.

Las listas de coordenadas de cada clase de objeto se pueden reunir en una sola estructura que a
cada clase le asocie su lista. Es un diccionario cuyas claves son las clases de objeto. En TypeScript, como esas clases son una
variante cerrada (paredes, cajas, destinos), el registro `SparseLevel` es su versión total: el
compilador exige que estén las tres.

### Denso o disperso

Hay dos maneras de describir un mundo hecho de celdas. Una es la del capítulo 13: una grilla
`Grid<T>` con un valor en **cada** celda. Para el nivel, el tipo de la celda podría ser éste, con
las variantes del capítulo 14:

```ts id=celda-densa
/** A square of a dense level: every cell of the grid has one. */
export type Square =
  | { readonly kind: "wall" }
  | { readonly kind: "floor"; readonly box: boolean; readonly target: boolean };
```

La otra es la de esta sección: guardar sólo **lo que hay**, y que la ausencia de una clave diga
“acá no hay nada”. A la primera se la llama representación **densa**; a la segunda, **dispersa**.
Describen el mismo nivel, y se pueden dibujar igual: dibujado desde los conjuntos, el nivel da
exactamente el texto del capítulo 15.

```text salida=nivel-disperso
  +---+---+---+---+---+
2 |   |   | # |   | . |
1 | @ | $ |   | * |   |
0 |   |   | # |   |   |
  +---+---+---+---+---+
    0   1   2   3   4
```

<!-- Generado por ejemplos/cap16/diccionarios.test.ts, con drawSparse; el test comprueba que es el mismo texto que el capítulo 15. -->

Lo que cambia es qué cuesta cada pregunta:

| Pregunta | Densa (`Grid<Square>`) | Dispersa (conjuntos de claves) |
|---|---|---|
| ¿Qué hay en (3, 1)? | Una lectura: `at(g, p)` | Tres preguntas: `has` en cada conjunto |
| ¿Dónde están las cajas? | Recorrer todas las celdas | Ya está: es `boxes` |
| ¿Está ganado? | Recorrer todas las celdas | Recorrer sólo las cajas |
| ¿Puede haber una caja sobre una pared? | No: `Square` no lo permite | Sí: nada impide la misma clave en `walls` y en `boxes` |
| ¿Puede el mundo no tener bordes? | No: la grilla tiene ancho y alto | Sí: cualquier clave vale |

Las dos últimas filas son las más interesantes, porque no hablan de velocidad. La representación
densa, con su variante, hace **imposible** una caja sobre una pared: es la idea del capítulo 14.
La dispersa la permite, y si importa, hay que escribirla como invariante y chequearla. Al revés,
un mundo sin bordes (un lienzo infinito, un mapa que crece a medida que se explora) no tiene grilla
posible, y sólo se puede describir de manera dispersa. Es lo que hace el lienzo del ejercicio de
delegar de este capítulo.

**Denso cuando casi todas las celdas dicen algo y el mundo tiene bordes; disperso cuando casi
todas están vacías, o cuando no hay bordes.** Y en un mismo programa pueden convivir las dos, cada
una para las preguntas que responde mejor.

## 16.7. Copiar o modificar

Mover una caja, en la representación dispersa, es sacar una clave del conjunto de cajas y poner
otra. Si el conjunto es de quien te llamó, modificarlo tiene el mismo problema que el `sort` del
capítulo 15. Por eso `SparseLevel` usa `ReadonlySet`, y el compilador no deja tocarlo:

```ts rechazado espera=TS2339
function moveBox(boxes: ReadonlySet<string>, from: string, to: string): ReadonlySet<string> {
  boxes.delete(from);
  return boxes;
}
```

```text
error TS2339: Property 'delete' does not exist on type 'ReadonlySet<string>'.
```

<!-- Verificado por check.sh: el bloque ts rechazado de arriba. -->

La convención de este libro es la misma que con las listas: **lo que recibís no se modifica; si
hace falta cambiarlo, se describe uno nuevo**. Para eso, se copia, y la copia, que es tuya, sí se
puede modificar:

```ts id=mover-caja
/** The same boxes, with the one at `from` now at `to`. Precondition: there's a box at `from`. */
export function moveBox(boxes: ReadonlySet<string>, from: Position, to: Position): ReadonlySet<string> {
  const next = new Set(boxes);
  next.delete(keyOf(from));
  next.add(keyOf(to));
  return next;
}
```

`new Set(boxes)` crea un conjunto nuevo con los mismos elementos. Con los diccionarios es igual:
`new Map(counts)` copia, y como `set` describe el mismo diccionario sobre el que se usó, copiar y
cambiar una clave entra en una línea:

```ts id=contar-uno-mas
/** The same counts, with one more of `c`. */
export function countOne(counts: ReadonlyMap<Color, number>, c: Color): ReadonlyMap<Color, number> {
  return new Map(counts).set(c, (counts.get(c) ?? 0) + 1);
}
```

```text salida=copiar-no-cambia
before.get("red")                   1
countOne(before, "red").get("red")  2
before.get("red") after             1
```

<!-- Generado por ejemplos/cap16/diccionarios.test.ts. -->

Copiar tiene un costo: para cambiar una clave se copian todas, y el trabajo crece con el tamaño
del diccionario. Por eso `tally`, en la sección 16.4, no copia: modifica `counts`, que creó ella
misma y que nadie más tiene hasta que la devuelve. **Modificar lo que es tuyo está bien; modificar
lo que te prestaron, no.** Esa frontera se escribe en los tipos: `Map` adentro de la función,
`ReadonlyMap` en los parámetros.

Las versiones más nuevas del lenguaje traen operaciones de conjuntos que describen conjuntos
nuevos sin modificar los que reciben, como `union` e `intersection`; forman parte de ECMAScript
2025 (Rauschmayer, 2025). La configuración de este libro es la de ES2022, así que no están, y se
escriben a mano con un recorrido: un buen ejercicio, que está en la Ejercitación.

## 16.8. Cuándo alcanza una lista

Con conjuntos y diccionarios a mano, es tentador usarlos para todo. No hace falta. Una lista sigue
siendo lo que corresponde cuando lo que importa es lo que un conjunto descarta:

- **El orden.** Las semanas del registro van en orden; el ranking de lluvia es un orden. Un
  conjunto no lo dice.
- **Las repeticiones.** El camino de un cursor puede pasar dos veces por la misma celda, y eso es
  parte del camino. El conjunto de celdas visitadas es otra cosa: es lo que el ejercicio de
  revisar de este capítulo cuenta.
- **Pocos elementos, recorridos siempre enteros.** Si siempre vas a procesar todos, y son pocos,
  la lista no le hace más difícil la vida a nadie.

| Si lo que más preguntás es… | Conviene usar |
|---|---|
| todos, en orden | una lista |
| si un valor está | un conjunto |
| qué hay en una clave | un diccionario |
| cuántas veces aparece cada cosa | un diccionario de cuentas |
| un valor para **cada** caso de una variante cerrada | un `Record` |
| qué hay en cada celda de un mundo con bordes, casi lleno | una grilla |
| qué hay en un mundo casi vacío o sin bordes | un diccionario o conjuntos de claves |

La tabla no es una regla: es la pregunta de la sección 16.1, contestada para los casos más
comunes. Cuando un agente elige una representación, la elige por alguna pregunta. Conviene saber
cuál, y si es la que tu programa más hace.

## 16.9. Los tres momentos de este capítulo

> **A mano.** Los colores de una grilla: el conjunto de los que aparecen y un diccionario con
> cuántas celdas tienen cada uno.

```ejercicio ruta=cap16-diccionarios/01-colores-de-la-grilla
```

> **Revisar al agente.** Por cuántas celdas distintas pasa un camino. El agente usó un conjunto,
> que es la herramienta correcta, y dice que lo probó con un camino que vuelve al principio. Antes
> de juzgarlo, conviene releer la sección 16.5.

```agente ruta=cap16-diccionarios/02-celdas-distintas
```

El agente puso posiciones en el conjunto, y el conjunto las comparó por identidad: cada paso del
camino es un registro nuevo, así que ninguno se repite y la cuenta da el largo del camino. Su
prueba pudo haber pasado si el camino que usó repetía *el mismo* registro, por ejemplo una
variable `start` al principio y al final. **Un caso de prueba construido de una manera que el
programa real nunca usa puede esconder justo el error que buscabas.**

> **Delegar con filtro.** Un lienzo sin bordes, guardado como un diccionario de claves en colores.
> La tarea es escribir tu juez en papel antes de ver el programa del agente. Tu juez no sabe cómo
> son las claves: sólo puede pintar y leer.

```ejercicio ruta=cap16-diccionarios/03-lienzo-disperso
```

```agente ruta=cap16-diccionarios/03-lienzo-disperso
```

La clave del agente pega las dos coordenadas sin nada en el medio: (1, 12) y (11, 2) dan las dos
`"112"`, y pintar una pinta la otra. En cualquier grilla de hasta 10 por 10 eso no pasa nunca,
porque todas las coordenadas tienen una cifra, y por eso un juez con ejemplos chicos lo aprueba.
El juez que lo atrapa es el que se pregunta, por escrito, la segunda condición de una clave:
posiciones distintas, claves distintas.

## Ejercitación

1. **Qué estructura.** Para cada pedido, la tarea es decidir si usarías una lista, un conjunto, un
   diccionario, un `Record` o una grilla, y por qué: (a) las celdas por las que ya pasó el cursor;
   (b) el orden en que las visitó; (c) cuántas marcas de cada color hay en total; (d) el nombre de
   cada dirección en castellano; (e) los alumnos de un curso con su nota; (f) las piezas de una
   partida de ajedrez.

2. **El resumen de ninguno, otra vez.** ¿Qué describe `new Set([]).size`? ¿Y `tally([])`? ¿Y
   `tallyAll([])`? Para cada una, ¿te parece la respuesta correcta para “la lista vacía”?

3. **Claves.** Para cada función que arma la clave de una posición, se pide encontrar dos
   posiciones distintas con la misma clave, o explicar por qué no las hay: `` `${p.x}${p.y}` ``;
   `` `${p.x},${p.y}` ``; `` `${p.x + p.y}` ``; `` `${p.x * 1000 + p.y}` ``. Para la última, ¿hay
   alguna precondición sobre `y` que la haga correcta?

4. **De vuelta.** La tarea es escribir `fromKey(k: string): Position | undefined`, que convierte una
   clave de `keyOf` en la posición, y describe `undefined` si el texto no es una clave. Y después,
   la propiedad que relaciona las dos funciones, en castellano. ¿Vale también al revés, empezando
   por un texto?

5. **Operaciones de conjuntos.** Se pide escribir `union(a, b)` e `intersection(a, b)` para
   `ReadonlySet<string>`, sin modificar ninguno de los dos. Con ellas, `won` del nivel disperso se
   puede escribir de otra manera.

6. **Una invariante.** En el nivel disperso nada impide que una clave esté en `walls` y en `boxes` a
   la vez. El ejercicio consiste en escribir `valid(level: SparseLevel): boolean`, que diga si no
   hay ninguna caja sobre una pared ni fuera del ancho y el alto. ¿Quién debería llamarla, y cuándo?

7. **Denso y disperso.** La tarea es escribir `toDense(level: SparseLevel): Grid<Square>`, con
   `gridOf` y `map`. ¿Qué tiene que hacer con una clave que está en `walls` y en `boxes`?

8. **Pedirlo bien.** Para empezar, podés pedirle a un agente “una función que cuente cuántas veces
   aparece cada palabra de un texto”. Después, conviene mirar qué devuelve: ¿un `Map`, un objeto
   común, un `Record`? ¿Usó `!` o `??`? ¿Qué hace con “Casa” y “casa”? El paso final es escribir el
   contrato que hubieras querido, con la firma, y volver a pedírselo.

## Lo que el agente no decide por vos

Qué se le va a preguntar a los datos, y qué cuenta como la misma clave. Un agente va a elegir una
representación razonable para el ejemplo que le diste, y va a poner en un conjunto lo que le
parezca, también registros que el conjunto no sabe comparar. Si un color ausente cuenta 0 o no
cuenta, si dos etiquetas pueden repetirse, si una caja puede estar sobre una pared, si el mundo
tiene bordes: son decisiones de modelo, y se escriben en los tipos (`Record` o `Map`, `ReadonlySet`,
la variante de la celda) y en los casos del juez, con coordenadas de más de una cifra.

## Referencias

- **MDN Web Docs (s. f.-a).** *Map*. Mozilla. (Igualdad de claves con *SameValueZero* y recorrido
  en orden de inserción.)
  https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map
- **MDN Web Docs (s. f.-b).** *Set*. Mozilla.
  https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set
- **Rauschmayer, A. (2025).** “Ecma International approves ECMAScript 2025: What’s new?”. *2ality*.
  https://2ality.com/2025/06/ecmascript-2025.html
