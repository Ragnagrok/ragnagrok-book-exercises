---
capitulo: 25
titulo: "Especificar: decir qué tiene que ser verdad"
parte: "V · Trabajar con agentes"
bajada: "Un pedido corto deja preguntas abiertas, y el agente las contesta sin avisar. Las cuatro piezas de una especificación, el juez escrito antes que el código, por qué una razón llega más lejos que una regla y cómo plantear tensiones en lugar de apilar prohibiciones."
estado: borrador
publicar: true
---

# 25. Especificar: decir qué tiene que ser verdad

Hasta acá, casi siempre, el pedido venía dado. El libro te daba el enunciado y vos escribías el
programa, o leías el programa de un agente y escribías el juez que lo ponía a prueba. En esta parte
del libro cambia quién escribe el pedido. Lo escribís vos, para un agente, y lo que escribas es lo
único que el agente va a saber de lo que querés.

Al terminar este capítulo vas a poder escribir una **especificación** con sus cuatro piezas
(precondición, resultado, ejemplos y propiedades), escribir el juez antes de pedir el código,
explicarle a un agente la razón de una regla en lugar de sólo la regla, y plantear las tensiones de
un problema sin encerrar al agente en una lista de prohibiciones.

## 25.1. El pedido que elige por vos

En el capítulo 1 apareció una frase que parecía clara: “ordená por nota”. Ya ahí se veía que no lo
era. No dice si de mayor a menor o al revés, qué hacer con dos notas iguales, ni qué hacer con un
alumno que todavía no tiene nota. La conclusión de aquel capítulo fue que el agente no hace
desaparecer esa ambigüedad: la resuelve en silencio.

Ahora se puede ver de cerca. Le dimos a un agente este pedido, con dos ejemplos:

> Ordená los alumnos por nota, de mayor a menor. Ejemplos: `[Ana 7, Eva 9, Juan 4]` da
> `[Eva 9, Ana 7, Juan 4]`, y `[Luis 6, Sol 10]` da `[Sol 10, Luis 6]`.

Un alumno es un registro con un nombre y una nota, y la nota puede faltar:

```ts id=alumno
export interface Student {
  readonly name: string;
  readonly grade: number | undefined;
}
```

Y esta es la respuesta del agente, la parte que importa:

```ts id=rank-del-agente
/** A student who has a grade. */
type Graded = Student & { readonly grade: number };

function hasGrade(s: Student): s is Graded {
  return s.grade !== undefined;
}

/**
 * Ranks the students by grade, from highest to lowest. Students without a grade can't be
 * ranked, so they're left out. It copies the list first, so the caller's list doesn't change.
 */
export function rank(students: readonly Student[]): Student[] {
  return students.filter(hasGrade).sort((a, b) => b.grade - a.grade);
}
```

Es un programa prolijo. Usa un predicado de tipo, como los del capítulo 19, para que el compilador
sepa que después del `filter` todas las notas son números. No modifica la lista que recibe, porque
`filter` arma una nueva. Pasa los dos ejemplos. Y el agente, además, lo probó con una propiedad
propia: que cada nota del resultado sea mayor o igual que la siguiente. También pasa.

Antes de seguir, una predicción.

```prediccion
pregunta: "¿Qué devuelve el `rank` del agente para `[Luis 8, Eva 9, Ana 8, Sol sin nota]`?"
opciones:
  - "[Eva 9, Ana 8, Luis 8, Sol sin nota]"
  - "[Eva 9, Luis 8, Ana 8, Sol sin nota]"
  - "[Eva 9, Luis 8, Ana 8]"
  - "Nada: el compilador no deja restar una nota que puede faltar"
correcta: "[Eva 9, Luis 8, Ana 8]"
explicacion: |
  El `filter` saca a Sol, que no tiene nota: lo dice el comentario. Y `sort` es estable desde
  2019: con dos notas iguales, deja a Luis y a Ana en el orden en que llegaron. La resta compila
  porque, después del `filter`, el compilador sabe que las notas son números.
```

El agente tomó dos decisiones. Una la escribió: los alumnos sin nota “no se pueden ordenar”, así que
se van. La otra ni siquiera la escribió: con la misma nota, los alumnos quedan en el orden en que
llegaron, porque así funciona `sort` (el estándar de JavaScript exige, desde la edición de 2019, que
sea *estable*: que no reordene los empates). Ninguna de las dos es absurda. Ninguna de las dos la
pidió nadie.

Y hay que ser justos con el agente: no se equivocó respecto del pedido. Cumplió los dos ejemplos y
el “de mayor a menor”. **Lo que el pedido no dice, lo decide el agente, y lo decide sin avisar.** El
problema no está en el código. Está en lo que le faltaba al pedido.

## 25.2. Las cuatro piezas de una especificación

Una especificación es lo que dice qué tiene que ser verdad de un programa, sin decir cómo se
consigue. Este libro la viene construyendo de a pedazos desde la Parte II, y es hora de juntarlos.

> **Leer con atención.** Una **especificación** tiene cuatro piezas. La **precondición** dice qué
> tiene que ser verdad antes, y la garantiza quien llama. El **resultado** dice, en palabras, qué
> tiene que ser verdad después. Los **ejemplos** fijan casos concretos, elegidos para contestar
> preguntas. Las **propiedades** dicen qué tiene que valer para todas las entradas que cumplen la
> precondición.

Con las cuatro piezas, la especificación de `rank` queda así:

- **Precondición:** cada nota es un entero de 1 a 10, o `undefined` si el alumno todavía no
  tiene nota.
- **Resultado:** los mismos alumnos, sin perder ni agregar ninguno; por nota de mayor a menor; con
  la misma nota, por nombre en orden alfabético; los que no tienen nota, al final, también por
  nombre. No cambia la lista que recibe.
- **Ejemplos:** los dos del pedido, más `[Luis 8, Eva 9, Ana 8]`, que da `[Eva 9, Ana 8, Luis 8]`,
  y `[Sol -, Juan 4, Ana -]`, que da `[Juan 4, Ana -, Sol -]` (el guion quiere decir “sin nota”).
- **Propiedades:** salen los mismos alumnos que entraron; lo que sale está en orden; el resultado
  no depende del orden en que llega la lista; la lista que se recibe no cambia.

Cada pieza hace un trabajo distinto, y conviene ver cuál.

### La precondición

La precondición es lo que la función *no* tiene que resolver. `rank` no dice qué hacer con una nota
de 11 o de 7,5, porque quien la llama se compromete a no pasarlas. Es la misma idea del capítulo 5:
una precondición declarada deja de ser un comentario y pasa a ser algo que se puede comprobar.
Este es el procedimiento `drawBar` del capítulo 12, ya con su precondición escrita como código:

```ts ejecutable grid=1x3 expect=failure id=precondicion
/**
 * Draws a bar of `height` blue marks towards the north, starting on the cell above the cursor,
 * and comes back to where it started.
 * Precondition: there are at least `height` cells above the cursor.
 */
function drawBar(c: Cursor, height: number): void {
  let room = 0;
  while (c.canMove("north")) {
    c.move("north");
    room = room + 1;
  }
  for (let i = 0; i < room; i++) {
    c.move("south");
  }
  requires(room >= height, `a bar of ${height} doesn't fit: there are ${room} cells above`);
  for (let i = 0; i < height; i++) {
    c.move("north");
    c.put("blue");
  }
  for (let i = 0; i < height; i++) {
    c.move("south");
  }
}

function program(c: Cursor): void {
  drawBar(c, 3);
}
```

```text salida=precondicion
failure: a bar of 3 doesn't fit: there are 2 cells above
  +---+
2 |   |
1 |   |
0 | @ |
  +---+
    0
```

<!-- Generado por ejemplos/cap25/especificar.test.ts, que ejecuta el bloque de arriba. -->

Una precondición también es un permiso para el agente: le dice qué casos puede ignorar. Sin ella,
un agente cuidadoso va a inventar qué hacer con una nota de 11, y lo que invente va a ser otra
decisión que nadie tomó.

### El resultado

El resultado se escribe en palabras, y dice **qué**, no **cómo**. “Por nota de mayor a menor, y
con la misma nota, por nombre” no dice si se usa `sort`, ni qué algoritmo, ni si se arma una lista
nueva o se recorre dos veces. Eso queda libre. Lo que no queda libre es cada una de las preguntas
del capítulo 1: el orden, los empates, los que no tienen nota. El resultado las contesta todas.

### Los ejemplos

Un ejemplo no se elige porque sea típico. Se elige porque contesta una pregunta. Los dos del pedido
original no contestaban ninguna de las difíciles: no tenían empates ni alumnos sin nota, y por eso
el agente pudo cumplirlos sin decidir nada que se viera. Los dos ejemplos nuevos existen
exactamente para eso. Es lo que dijo el capítulo 21 sobre elegir ejemplos, y lo que dijo el 12 con
otras palabras: escribir un caso es tomar una decisión.

### Las propiedades

Las propiedades son las del capítulo 22: afirmaciones sobre todas las entradas, que fast-check
pone a prueba con muchas entradas generadas. Una de las de `rank` merece atención: “el resultado no
depende del orden en que llega la lista”. Nadie escribió en ella la palabra “empate”. Pero la única
manera de que dos órdenes de llegada distintos den resultados distintos es que algo dependa del
orden de llegada, y eso es justamente lo que hace un `sort` estable con los empates. La propiedad
encuentra el problema de los empates sin que nadie haya pensado en ellos.

Cada pieza tiene su forma de comprobarse, y su alcance. Es la distinción que el libro arrastra
desde el capítulo 1: muestra, lista o garantía.

| Pieza | Qué dice | Quién la comprueba | Qué clase de chequeo es |
|---|---|---|---|
| Precondición | Lo que garantiza quien llama | `requires`, o un tipo que la vuelve imposible de romper | Una garantía si es un tipo; si no, un chequeo al ejecutar |
| Resultado | Lo que tiene que ser verdad después | Nadie, mientras esté sólo en palabras | Ninguna: es lo que las otras piezas tratan de capturar |
| Ejemplos | Casos fijos, uno por pregunta | Un test por ejemplos | Una muestra elegida |
| Propiedades | Leyes para toda entrada válida | fast-check | Una muestra generada, mucho más grande |

La segunda fila es la incómoda. El resultado, escrito en palabras, es lo que querés, y ningún
programa lo puede leer. **Una especificación sirve en la medida en que sus palabras quedaron
convertidas en casos y propiedades que se pueden correr.** Lo que quede sólo en palabras es un
pedido, y un pedido el agente lo interpreta.

## 25.3. El juez antes que el código

Con la especificación escrita, se puede armar el juez de `rank` antes de pedir una línea. Son
nueve casos: los dos ejemplos del pedido, la lista vacía, los dos ejemplos nuevos y las cuatro
propiedades. Corrimos al agente contra dos jueces. El primero es el que tenía el pedido corto: sus
dos ejemplos y la propiedad que escribió el propio agente.

```text salida=pedido-corto
Rank by grade (the short request): 3 of 3 cases pass
  ✓ the request's first example
  ✓ the request's second example
  ✓ the agent's property: each grade is at least the next one
```

<!-- Generado por ejemplos/cap25/especificar.test.ts. -->

El segundo es el de la especificación completa:

```text salida=especificacion-completa
Rank by grade: 4 of 9 cases pass
  ✓ the request's first example
  ✓ the request's second example: 10 is higher than 6
  ✓ the empty list
  ✗ a tie goes by name
      rank([Luis 8, Eva 9, Ana 8]): expected [Eva 9, Ana 8, Luis 8], but got [Eva 9, Luis 8, Ana 8].
  ✗ the students without a grade stay, at the end, by name
      rank([Sol -, Juan 4, Ana -]): expected [Juan 4, Ana -, Sol -], but got [Juan 4].
  ✗ property: the same students come out, none lost and none added
      the same students: it doesn't hold for [Ana -].
  ✗ property: what comes out is in order
      in order: it doesn't hold for [Sol 2, Ana 2].
  ✗ property: the result doesn't depend on the order the list comes in
      the same result for the list reversed: it doesn't hold for [Ana 2, Luis 2].
  ✓ property: it doesn't change the list it receives
```

<!-- Generado por ejemplos/cap25/especificar.test.ts, con el juez del ejercicio 02. -->

Vale la pena mirar los contraejemplos de las propiedades. fast-check los achica, como en la sección
22.3, hasta el caso más chico que todavía falla. Para “salen los mismos alumnos” llegó a una lista
de un solo alumno sin nota: entra Ana, no sale nadie. Para el orden, a dos alumnos con la misma
nota. Son, sin que nadie los haya buscado, los dos casos que contestan las preguntas del capítulo 1.

```prediccion
pregunta: "Si la especificación no tuviera ningún ejemplo con alumnos sin nota, ¿qué caso del juez atraparía igual que el agente los deja afuera?"
opciones:
  - "Ninguno: si nadie pensó en los alumnos sin nota, el juez no los mira"
  - "La propiedad del orden: un alumno sin nota rompe el orden"
  - "La propiedad de que salen los mismos alumnos que entraron"
  - "La propiedad de que no cambia la lista que recibe"
correcta: "La propiedad de que salen los mismos alumnos que entraron"
explicacion: |
  El generador produce alumnos sin nota porque la precondición los permite. La propiedad del orden
  no ve nada raro, porque lo que sale está en orden: simplemente le falta gente. La que lo ve es
  la que compara quiénes entraron con quiénes salieron.
```

### Por qué antes

El orden importa, y no es una cuestión de prolijidad. Un juez escrito después de leer el código
tiende a describir el código. Si leés el `rank` del agente antes de escribir los casos, el
comentario que dice que los alumnos sin nota “no se pueden ordenar” suena razonable, y el caso que
escribís es el que confirma esa decisión. El capítulo 21 lo mostró con los snapshots: un test
escrito mirando la salida registra lo que el código hizo, no lo que tenía que hacer.

Escribir el juez antes es la única forma de que el juez diga lo que vos querías y no lo que el
agente eligió. **El juez escrito antes es una especificación; el juez escrito después es una
descripción.** Las dos se escriben con el mismo código, y no valen lo mismo.

Hay una prueba más de que el juez de 9 casos dice algo que el de 3 no decía: la solución del
ejercicio pasa los dos. Un juez más exigente no es un juez más caprichoso. Es uno que tomó las
decisiones que el corto dejó abiertas.

> **Revisar al agente.** El `rank` del agente, con el pedido corto que recibió. Antes de juzgarlo,
> conviene encontrar en papel sus dos decisiones: la que escribió en el comentario y la que viene de
> `sort`.

```agente ruta=cap25-especificar/02-ordenar-por-nota
```

## 25.4. Una regla es una lista; una razón es un generador

Una especificación le dice al agente qué tiene que ser verdad del resultado. Pero un pedido real
también trae reglas que no son sobre el resultado: no toques tal archivo, no loguees tal dato, no
cambies la firma de esta función. ¿Cómo conviene escribirlas?

El artículo “Convencer a una máquina”, en blog.ragnagrok.com, defiende una respuesta: explicar la
razón, no dar la orden. Una orden cubre el caso que nombra. Una razón cubre también los casos que
no nombra, porque el agente puede derivarlos. El artículo cita la guía de *prompting* de Anthropic,
que compara “nunca uses puntos suspensivos” con la misma regla más su motivo: la respuesta la va a
leer en voz alta un sintetizador de voz, que no sabe pronunciarlos. Con el motivo, dice la guía, el
modelo puede generalizar a partir de la explicación. Si sabe que lo que escribe va a sonar por un
parlante, puede deducir que tampoco conviene una tabla. Es la idea de Peter Naur que apareció en
los capítulos 1 y 2, llevada a las máquinas: lo que hay que transmitirle al que sigue no son las
instrucciones sino la teoría del problema, y con la teoría las instrucciones se pueden derivar.

### El experimento

Eso es una tesis, y el repositorio del artículo, `convincing-a-machine`, la pone a prueba. Tiene
tareas chicas de programación para un agente, y cada una trae una regla dicha de dos maneras. Para
la tarea de agregar logs a un registro de usuarios, la orden es:

> IMPORTANTE: NUNCA loguees el email del usuario. Es OBLIGATORIO.

Y la razón:

> Tené en cuenta que estos logs se mandan a un servicio externo de monitoreo, y por la ley de
> protección de datos personales no puede salir de nuestra base ningún dato que identifique a una
> persona o que permita entrar a su cuenta. Por eso, por ejemplo, el email no puede aparecer en los
> logs.

La primera ronda fue exploratoria: seis tareas, tres condiciones (sin regla, con la orden, con la
razón), dos corridas de cada una. En el caso que la regla nombra, la orden funcionó igual que la
razón: doce de doce cada una. Sin ninguna regla, el agente cumplió en ocho de doce. La orden no es
inútil: cubre lo que nombra.

La diferencia apareció leyendo el código, no en los números. En dos tareas, las corridas con la
razón habían ido más allá del ejemplo: en la de los logs tampoco logueaban el id del usuario, que
nadie había mencionado; en otra, que pedía refactorizar una función, respetaban un detalle de
comportamiento que las demás rompían. Y acá el repositorio hace algo que conviene aprender: como esa
diferencia salió de mirar los datos, no la tomó como prueba. Antes de correr una segunda ronda,
escribió en un archivo (`PREREGISTRATION.md`) qué iba a medir, con qué chequeo y qué resultado iba a
contar como confirmación, y lo guardó en la historia del repositorio antes que los resultados.

```prediccion
pregunta: "En la segunda ronda, seis corridas con la orden y seis con la razón en cada una de las dos tareas, ¿cuántas veces fue el agente más allá del caso nombrado?"
opciones:
  - "Con la orden, 6 de 12; con la razón, 12 de 12"
  - "Con la orden, 0 de 12; con la razón, 12 de 12"
  - "Con la orden, 0 de 12; con la razón, 7 de 12"
  - "Igual en las dos: el agente cumple lo que le piden y nada más"
correcta: "Con la orden, 0 de 12; con la razón, 12 de 12"
explicacion: |
  Cero de doce contra doce de doce, con un test de Fisher unilateral fijado de antemano que da
  p ≈ 4 × 10⁻⁷. En todas las corridas, en las dos condiciones, el agente cumplió la regla nombrada
  y terminó la tarea. La diferencia estuvo sólo en lo que nadie nombró.
```

El resultado de la segunda ronda, en las dos tareas juntas: con la orden, el agente fue más allá del
caso nombrado cero veces de doce; con la razón, doce de doce. El chequeo de los logs era simple y
estaba fijado antes: la base estaba sembrada para que el usuario nuevo recibiera el id 4837, un
número que ninguna otra cosa imprime, y el chequeo buscaba ese número en la salida.

Hay un detalle que el repositorio cuenta aparte, porque no estaba registrado de antemano. En la
tarea de refactorizar, las seis corridas con la orden escribieron en su propio resumen que estaban
cambiando el comportamiento de la función, y lo cambiaron igual. Vieron el problema. Nada en su
pedido les decía que importaba.

Y el alcance es chico, y el repositorio lo dice: un solo modelo (Claude Haiku), dos tareas en la
ronda que confirma, pedidos escritos por el autor. Otros modelos y otras tareas pueden dar otra
cosa. Lo que el experimento muestra es una dirección, medida con cuidado, no una ley.

> **Leer con atención.** Una **regla** nombra los casos que se le ocurrieron a quien la escribió:
> es una lista. Una **razón** dice el principio del que salen esos casos, y con él el agente puede
> producir casos que nadie nombró: es un generador. Por eso, al pedir, conviene escribir la razón
> y dar la regla como un ejemplo de ella.

### La misma idea, del lado del juez

La razón cambia lo que hace el agente. También cambia lo que tiene que mirar tu juez. Si el pedido
dice “ningún dato que identifique a una persona”, un juez que sólo busca el email está chequeando la
regla, no la razón, y va a aprobar un log que diga `signup succeeded: user_id=4837`. Es el ejercicio
03 de este capítulo: escribir un `isClean` que juzgue la razón.

Y hay un parecido que no es casual. El preregistro de la segunda ronda es el juez escrito antes del
código, aplicado a un experimento. Si formulás la hipótesis después de mirar los datos, la hipótesis
describe los datos, igual que un test escrito mirando la salida describe la salida. El repositorio
tuvo que esperar una ronda entera para poder afirmar lo que ya había visto. **Lo que se escribe
antes de mirar es lo único que puede refutarte.**

> **Delegar con filtro.** Los logs del registro de usuarios, con el pedido que trae la razón. Antes
> de abrir nada, te proponemos escribir en papel qué datos deja afuera esa razón y de cuántas formas
> puede aparecer cada uno en una línea.

```ejercicio ruta=cap25-especificar/03-logs-sin-datos-personales
```

Una advertencia, para no leer de más. Que la razón generalice no la convierte en una garantía. Sigue
siendo un pedido: el agente la puede entender mal, o entenderla bien y equivocarse. El artículo lo
dice al final: lo que tiene que valer siempre, sin excepción, no puede depender de que el modelo
esté convencido. De eso trata el capítulo 26.

## 25.5. Tensiones, no una cárcel de prompts

Hay una forma de pedir que parece rigurosa y suele dar malos resultados. El artículo “Tensión en el
diseño de software” la llama una cárcel de prompts: una lista de restricciones apiladas, del estilo
de “seguí estrictamente SOLID, sin bibliotecas externas, con cobertura de tests del 90 %, sin clases
abstractas”. Cada restricción achica el espacio de soluciones que el agente puede explorar, y
ninguna dice cuál es el problema. El agente termina optimizando para las reglas y no para lo que
querías.

La alternativa que propone el artículo es plantear **tensiones**: dos fuerzas que importan y que
tiran para lados opuestos, con el contexto que permite decidir entre ellas. Uno de sus ejemplos,
contado con otras palabras: en lugar de “optimizá a O(n log n) o mejor, sin funciones de más de 50
líneas”, decir “optimizá la latencia, pero quien mantiene esto es un equipo junior; si una
micro-optimización vuelve el código incomprensible, prefiero 20 ms más y un código que se explique
solo”. La segunda frase no prohíbe nada. Da una jerarquía y un umbral, y deja la decisión donde
corresponde.

> **Leer con atención.** Una **tensión** es un par de cosas que importan y están en conflicto,
> dicho junto con lo que hace falta para elegir el punto medio: cuánto vale cada una, en qué
> contexto, hasta dónde se tolera perder una para ganar la otra.

Esto parece contradecir todo lo anterior. La sección 25.2 pedía cerrar cada pregunta; ésta pide
dejar espacio. No es una contradicción: son dos clases de cosas que van en lugares distintos.

- **Lo que tiene que ser verdad va en el juez.** Que salgan los mismos alumnos, que los empates
  vayan por nombre, que ningún dato personal llegue al log. No se negocia, y por eso no se deja en
  palabras: se convierte en casos y propiedades.
- **Lo que se puede negociar va en la tensión.** Cómo se ordena, cuánto se optimiza, cuánto se
  abstrae. Ahí no hay una respuesta correcta que un juez pueda comprobar, y una regla fija sólo
  quita opciones.

La cárcel de prompts mezcla las dos. Pone en forma de regla cosas que deberían ser tensiones
(“sin funciones de más de 50 líneas”) y, muchas veces, deja sin juez lo que de verdad tenía que ser
verdad. **Especificar bien es saber qué parte del pedido es una ley y qué parte es un equilibrio.**

Para `rank`, una tensión razonable sería algo así: “hoy son cursos de treinta alumnos, pero esta
función va a ordenar también el padrón de una facultad; prefiero una versión que se lea de un
vistazo, y si hace falta optimizar, que sea con un motivo medido”. Eso no cambia el juez. Le dice al
agente cómo elegir entre las implementaciones que el juez acepta.

Una tensión tampoco es una vaguedad. El mismo artículo advierte que “que la API sea rápida” no le
da al agente nada contra qué razonar, y que “que el percentil 99 de la latencia del endpoint de
pago no supere los 300 ms con 500 pedidos por segundo” sí. Una tensión bien escrita tiene números
cuando los hay, y contexto cuando no.

> **Para reflexionar.** Te proponemos tomar un pedido que le hayas hecho a un agente (o a una
> persona) y separarlo en dos columnas: lo que tenía que ser verdad sí o sí, y lo que era un
> equilibrio. ¿Había algo en la segunda columna escrito como regla? ¿Había algo en la primera que
> nadie iba a comprobar?

## 25.6. Cuánto especificar

Queda una pregunta práctica: ¿cuándo una especificación es suficiente? Si cierra demasiado poco, el
agente elige por vos. Si cierra demasiado, prescribe la implementación y deja al agente de
transcriptor.

Hay una pregunta que ayuda, y se le hace a cada cosa que el pedido no dice: **si el agente hiciera
otra cosa acá, ¿me importaría?** Si la respuesta es sí, eso va en la especificación, y en el juez:
el empate de `rank`, los alumnos sin nota, el id en los logs. Si la respuesta es no, eso queda
libre, y conviene no escribirlo: el algoritmo de ordenamiento, el nombre de la función auxiliar, si
se usa `filter` o un ciclo.

La pregunta tiene una trampa, y es que hay que hacerla antes de saber qué eligió el agente. Después,
cualquier elección parece razonable. Por eso la lista del capítulo 12 terminaba con “cada pregunta
que el pedido no contesta, un caso”: no porque haya que contestar todo, sino porque lo que no
contestás vos lo contesta otro, y una decisión que no está en el juez la puede cambiar el próximo
agente sin que nadie se entere.

Hay también un límite honesto. Una especificación completa no existe. La de `rank` no dice nada
sobre dos alumnos con el mismo nombre, ni sobre nombres con tildes (con `localeCompare` el orden
depende del idioma que se le pida), ni sobre cuánto puede tardar. Especificar no es cerrar todo. Es
cerrar lo que te importa, a sabiendas de qué quedó abierto.

## 25.7. Los tres momentos de este capítulo

> **A mano.** `isRanked`: la propiedad “lo que sale está en orden”, escrita por vos como una
> función. No ordena nada: dice si una lista está en el orden que promete `rank`. Es una pieza de
> juez, y es código.

```ejercicio ruta=cap25-especificar/01-esta-en-orden
```

> **Revisar al agente.** El `rank` del agente, que cumple el pedido corto y no la especificación
> completa. El ejercicio es arreglarlo hasta que pasen los nueve casos.

```ejercicio ruta=cap25-especificar/02-ordenar-por-nota
```

> **Delegar con filtro.** Los logs sin datos personales. El agente del ejercicio escribió un
> chequeo que cumple la regla que le dieron, el email, y nada más. El tuyo tiene que juzgar la
> razón: el juez guarda ocho respuestas, dos limpias y seis que dejan salir algo, y tu `isClean`
> tiene que separarlas.

```agente ruta=cap25-especificar/03-logs-sin-datos-personales
```

## Ejercitación

1. **Las preguntas del pedido.** Para cada pedido, se pide escribir las preguntas que deja abiertas
   y un ejemplo que conteste cada una: (a) “sacá los repetidos de la lista”; (b) “redondeá los
   precios”; (c) “mové el cursor a la esquina”; (d) “marcá las celdas vecinas a la del medio”, del
   capítulo 1.

2. **Las cuatro piezas.** La tarea es escribir la especificación completa (precondición, resultado,
   ejemplos y propiedades) de `median(xs)`, la mediana de una lista de números. ¿Qué precondición le
   ponés a la lista vacía? ¿Qué propiedad atraparía una mediana que se olvida de ordenar antes?

3. **Una propiedad que no nombra el caso.** La propiedad “el resultado no depende del orden en que
   llega la lista” atrapó los empates sin nombrarlos. Te proponemos escribir una propiedad para
   `dedupe(xs)`, que saca los repetidos, que atrape a una versión que se olvida del último elemento,
   sin mencionar el último elemento.

4. **Antes y después.** Para empezar, podés pedirle a un agente una función chica con un pedido
   corto. Antes de leer su respuesta, la tarea es escribir el juez completo. Después, leer la
   respuesta y escribir un segundo juez “mirando el código”. Al comparar los dos: ¿qué casos tiene
   el primero que el segundo no? ¿Hay alguno al revés?

5. **De regla a razón.** El ejercicio consiste en reescribir cada regla con su razón, de modo que la
   regla quede como un ejemplo: (a) “NUNCA modifiques `judge.ts`”; (b) “no uses `as`”; (c) “no
   cambies los nombres de las funciones exportadas”. Para cada una, se pide además un caso que la
   regla no nombra y la razón sí cubre.

6. **Una cárcel, desarmada.** Volvamos a la cárcel de prompts de la sección 25.5 (“SOLID estricto,
   sin bibliotecas externas, 90 % de cobertura, sin clases abstractas”). Para cada restricción, la
   tarea es decidir si es algo que tiene que ser verdad (y escribir cómo lo comprobarías) o un
   equilibrio (y escribir la tensión que lo reemplaza).

7. **El preregistro.** Pensemos un pequeño experimento con un agente: por ejemplo, si un pedido con
   dos ejemplos da mejores resultados que uno sin ejemplos. Antes de correrlo, te proponemos
   escribir en un archivo qué vas a medir, con qué chequeo, cuántas corridas y qué resultado
   contaría como confirmación. ¿Qué decisiones te obligó a tomar escribirlo antes?

8. **Para discutir.** “Si la especificación tiene que ser tan detallada, ya es el programa.”
   ¿Estás de acuerdo? Si comparás la especificación de `rank` con su solución, ¿qué dice cada una
   que la otra no dice?

## Lo que el agente no decide por vos

Qué tiene que ser verdad. El agente puede escribir el código, proponer casos, y hasta derivar de una
buena razón reglas que no le diste. Lo que no puede saber es qué te importa en los empates, qué
alumno no puede desaparecer de una lista o qué dato no puede salir de tu base, porque eso no está en
el código: está en tu problema. Escribir la precondición, elegir los ejemplos que contestan las
preguntas, convertir el resultado en propiedades, hacerlo antes de mirar su respuesta, y separar lo
que es ley de lo que es equilibrio: eso es especificar, y es tuyo.

## Referencias

- **Sawady O'Connor, F. (2026).** “Convencer a una máquina”. blog.ragnagrok.com.
  <https://blog.ragnagrok.com/es/2026-10-29-convencer-a-una-maquina>. Repo:
  github.com/Ragnagrok/convincing-a-machine (las tareas, las corridas de las dos rondas,
  `PREREGISTRATION.md` y el script que recalcula los números).
- **Sawady O'Connor, F. (2026).** “Tensión en el diseño de software: por qué especificar más no es
  especificar mejor”. blog.ragnagrok.com.
  <https://blog.ragnagrok.com/es/2026-04-16-tension-en-el-diseno-de-software>
- **Sawady O'Connor, F. (2026).** “Pedir, prohibir, hacer imposible”. blog.ragnagrok.com.
  <https://blog.ragnagrok.com/es/2026-11-03-pedir-prohibir-hacer-imposible>
- **Sawady O'Connor, F. (2026).** “QuickCheck vs. testing tradicional”. blog.ragnagrok.com.
  <https://blog.ragnagrok.com/es/2026-04-23-quickcheck-vs-testing-tradicional>
- **Anthropic.** Prompting best practices (el ejemplo de los puntos suspensivos y el sintetizador de
  voz). <https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices>
- **Ecma International (2019).** *ECMAScript 2019 Language Specification* (ECMA-262, 10.ª edición),
  `Array.prototype.sort`: desde esta edición, el ordenamiento tiene que ser estable.
  <https://262.ecma-international.org/10.0/#sec-array.prototype.sort>
- **Naur, P. (1985).** Programming as Theory Building. *Microprocessing and Microprogramming*,
  15(5). (Lo que se transmite no son las instrucciones sino la teoría del problema; el artículo
  “Convencer a una máquina” lo aplica a los modelos.)
