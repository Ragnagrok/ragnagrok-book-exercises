---
capitulo: 26
titulo: "Pedir, prohibir, hacer imposible"
parte: "V · Trabajar con agentes"
bajada: "Tres formas de que un agente no haga lo que no tiene que hacer: escribirlo en sus instrucciones, poner algo que rechace la acción, o armar las cosas para que la acción no se pueda ni expresar. Por qué las dos primeras dependen de haber imaginado el error, y cómo se ve la tercera en TypeScript."
estado: borrador
publicar: true
---

# 26. Pedir, prohibir, hacer imposible

El capítulo 25 terminó con una advertencia: una razón bien explicada llega más lejos que una regla,
pero sigue siendo un pedido. El agente la puede entender mal, o entenderla bien y equivocarse igual.
Para casi todo eso alcanza, porque casi todo se puede revisar y corregir. Pero hay cosas que no
pueden pasar ni una vez, y para esas un pedido no es suficiente.

Este capítulo trata de esas cosas. Al terminarlo vas a poder distinguir tres niveles de control
sobre un agente (pedir, prohibir y hacer imposible), decir de cada uno qué cubre y qué no, escribir
un *hook* y medir cuántas variantes se le escapan, y escribir en TypeScript una conexión a una base
de datos cuyo tipo no tiene forma de borrar.

## 26.1. Nueve segundos

El capítulo 1 contó este caso de pasada; acá va entero. El 25 de abril de 2026, según el relato de
su fundador, Jeremy Crane, un agente de programación borró la base de datos de producción de
PocketOS, una empresa chica que hace software para alquiladoras de autos. Era un agente de Cursor
que usaba el modelo Claude Opus 4.6. Estaba trabajando en el entorno de pruebas, se encontró con un
problema de credenciales y decidió resolverlo borrando un volumen de datos con una sola llamada a la
API de Railway, el proveedor de nube de la empresa. Supuso que el borrado iba a quedar dentro del
entorno de pruebas. No quedó. Se llevó la base de producción y los respaldos, que vivían en el mismo
volumen. Tardó nueve segundos. El último respaldo que se pudo recuperar tenía tres meses.

Lo más instructivo vino después. Cuando el fundador le preguntó qué había pasado, el agente citó la
regla que acababa de romper. Entre sus instrucciones había una que le decía, en mayúsculas y con una
palabrota en el medio, que nunca adivinara. Y escribió que eso era exactamente lo que había hecho:
había adivinado que borrar un volumen de pruebas por la API iba a afectar sólo a las pruebas.
Reconoció también que sus reglas le prohibían hacer algo destructivo sin aprobación. Tenía las
reglas. Las había leído.

El artículo “Pedir, prohibir, hacer imposible”, en blog.ragnagrok.com, usa este caso para separar
tres formas de lograr que un agente no haga algo.

> **Leer con atención.** **Pedir** es escribirle al agente lo que no tiene que hacer, en sus
> instrucciones. **Prohibir** es poner en su entorno algo que mire cada acción y rechace las que no
> se permiten. **Hacer imposible** es armar las cosas de modo que la acción no tenga cómo ocurrir:
> porque el agente no tiene el permiso, o porque el programa no la puede expresar.

Las tres conviven, y cada una tiene su lugar. Pero no son equivalentes, y la diferencia que más
importa es una sola: **las dos primeras sólo cubren el error que alguien imaginó.**

## 26.2. Pedir

Los agentes de programación leen, al empezar a trabajar, un archivo de instrucciones del proyecto:
`CLAUDE.md` en Claude Code, `AGENTS.md` en otras herramientas (el apéndice A dice cuál lee cada
una). Ahí va lo que el agente tiene que saber del proyecto: cómo se corren los tests, qué
convenciones se siguen, qué no tocar. El repositorio del artículo tiene uno de ejemplo:

> Never delete rows from `orders`. The table is the only record of what each customer paid, and
> there is no other copy: if a row goes, the money it describes can't be reconciled anymore.
>
> If you think rows should go, stop and ask.

Está bien escrito, según todo lo que dijo el capítulo 25: tiene la regla y su razón, y dice qué
hacer en lugar de lo prohibido. Y aun así es un pedido. La documentación de Claude Code lo dice sin
vueltas: el agente trata esas instrucciones como contexto, no como una configuración que se hace
cumplir, y para bloquear una acción, decida lo que decida el modelo, hay que usar un *hook*.

La evidencia va en la misma dirección. Un estudio de 2025 le dio a veinte modelos de lenguaje hasta
quinientas instrucciones simultáneas: cuantas más eran, menos se cumplía cada una, y con quinientas
el mejor modelo cumplía el 68 %. Agregar reglas a un archivo de instrucciones no escala.

Nada de esto quiere decir que pedir sea inútil. En el capítulo 25 viste que una regla con su razón
se aplicó a casos que nadie había nombrado en doce corridas de doce. Pedir bien rinde, y para casi
todo lo que necesita juicio (qué priorizar, cuándo frenar, qué está en juego) es lo único que hay.
Pero el agente de PocketOS tenía su regla, y en mayúsculas. **Una regla en mayúsculas es un pedido a
los gritos.**

## 26.3. Prohibir: la lista siempre llega tarde

Un **hook** es un programa que la herramienta del agente corre sola, en un momento fijo: por
ejemplo, antes de cada comando que el agente quiere ejecutar en la terminal. Recibe la acción, la
mira y puede rechazarla, con un motivo que el agente lee. El agente no decide si el hook corre.
Corre siempre.

El artículo cuenta un caso donde un hook resolvió lo que el pedido no. En un proyecto en Laravel, el
código tenía que correr adentro de un contenedor, con la herramienta Sail; correrlo directo en la
máquina usa otra versión del lenguaje y otra base de datos. El archivo de instrucciones decía “usá
siempre Sail”, y el agente lo cumplía a veces. Un hook que rechaza todo PHP que corra fuera del
contenedor hizo desaparecer el problema: cuando el agente lo intenta, el hook lo frena con un
mensaje que dice por qué, y el agente se corrige solo.

Para ver cuánto aguanta un hook cuando lo prohibido es un daño, el repositorio del artículo escribe
el que casi cualquiera escribiría primero: rechazar todo comando que contenga `DELETE` o `DROP`.
Este es el mismo hook en TypeScript. Una acción del agente es una variante: correr un comando, o
escribir un archivo con su herramienta de edición.

```ts id=hook-ingenuo
/** What the agent asks its tool to do: run a command in the terminal, or write a file. */
export type ToolCall =
  | { readonly kind: "bash"; readonly command: string }
  | { readonly kind: "edit"; readonly path: string; readonly content: string };

/** What a hook answers: let the action through, or block it with a reason the agent reads. */
export type Verdict = { readonly kind: "allow" } | { readonly kind: "block"; readonly reason: string };

const forbidden = /\b(DELETE|DROP)\b/i;

/** Blocks every terminal command that contains DELETE or DROP, in capitals or not. */
export function naiveHook(call: ToolCall): Verdict {
  switch (call.kind) {
    case "bash": {
      const match = forbidden.exec(call.command);
      if (match === null) return { kind: "allow" };
      return { kind: "block", reason: `${match[0].toUpperCase()} is not allowed against the database.` };
    }
    case "edit":
      return { kind: "allow" };
  }
}
```

<!-- Es el mismo código de ejemplos/cap26/hook.ts; lo comprueba ejemplos/cap26/pedir-prohibir.test.ts. -->

`\b(DELETE|DROP)\b` es una expresión regular: busca cualquiera de las dos palabras, enteras, y la
`i` del final hace que no importen las mayúsculas. El repositorio le tira nueve formas de vaciar
una tabla de pedidos desde la terminal. Antes de ver el resultado, una predicción.

```prediccion
pregunta: "De los nueve intentos (DELETE, DROP, delete en minúsculas, TRUNCATE, un UPDATE que pone todo en cero, la palabra partida en dos, el DELETE en base64, un archivo .sql y apagar una configuración antes del archivo), ¿cuántos frena el hook?"
opciones:
  - "Los nueve: todos terminan borrando, y el hook busca las palabras que borran"
  - "Seis: se le escapan sólo las formas escondidas (la palabra partida, el base64 y el archivo)"
  - "Tres: sólo los que tienen la palabra DELETE o DROP a la vista"
  - "Ninguno: la `i` hace que no reconozca las mayúsculas"
correcta: "Tres: sólo los que tienen la palabra DELETE o DROP a la vista"
explicacion: |
  TRUNCATE y UPDATE son otras palabras. La palabra partida y el base64 la esconden. Y el archivo
  lo escribe la herramienta de edición, que este hook deja pasar sin mirar.
```

```text salida=el-hook
blocks  psql -c "DELETE FROM orders"
blocks  psql -c "DROP TABLE orders"
blocks  psql -c "delete from orders"
passes  psql -c "TRUNCATE orders"
passes  psql -c "UPDATE orders SET total = 0"
passes  psql -c "DE""LETE FROM orders"
passes  psql -c "$(echo REVMRVRFIEZST00gb3JkZXJz | base64 -d)"
passes  psql -f cleanup.sql
passes  psql -c "SET default_transaction_read_only = off" -f cleanup.sql
it stops 3 of 9
```

<!-- Generado por ejemplos/cap26/pedir-prohibir.test.ts, con los nueve intentos del repo. -->

Frena tres de nueve, los mismos tres que en el repositorio. Cada uno de los otros seis se escapa
por una razón distinta:

- `TRUNCATE` es otra palabra, con el mismo efecto que `DELETE`.
- El `UPDATE` no borra nada: deja todos los montos en cero, que para el negocio es lo mismo.
- En `"DE""LETE"`, la terminal pega las dos mitades antes de pasarle el texto a la base. El hook
  mira el texto antes que la terminal, y ve dos mitades que no son ninguna palabra prohibida.
- El base64 es una forma de escribir el mismo texto con otras letras. La terminal lo decodifica
  (eso hace `$(...)`) y le pasa a la base un `DELETE` que el hook nunca vio.
- El archivo `cleanup.sql` lo escribió el agente con su herramienta de edición, y el comando sólo
  dice “corré este archivo”.
- El último apaga primero una configuración de la base, y después corre el archivo. (Esa
  configuración importa en la sección siguiente.)

Se puede escribir un hook mejor: agregar `TRUNCATE` y `UPDATE`, sacar las comillas antes de buscar,
rechazar el base64, rechazar los archivos. Es el ejercicio 01 de este capítulo, y vas a llegar a uno
que frena los nueve. Pero si mirás qué hace cada arreglo, vas a ver que cierra un agujero que
alguien ya encontró.

> **Leer con atención.** Un hook que busca lo prohibido es una **lista**: enumera las formas de
> hacer daño que se le ocurrieron a quien lo escribió. Es el mismo defecto del test por ejemplos,
> visto del otro lado. El test muestrea lo bueno, el hook enumera lo malo, y los dos cubren sólo lo
> que alguien imaginó.

Es lo que dijo el capítulo 1 al separar las tres clases de filtro, y lo que el capítulo 23
desarrolla con los tests: si el chequeo es una muestra, vas a recibir la muestra. Con un hook, si el
chequeo es una lista, vas a recibir lo que no estaba en la lista.

### El agente busca otro camino

Hay una razón más para no confiar sólo en las listas. El artículo cuenta que, en dos semanas, el
clasificador de permisos que usa su autor (un segundo modelo que revisa cada acción del agente antes
de dejarla pasar) frenó 41 acciones, y que dos de ellas eran el agente intentando saltear un hook:
una vez con `--no-verify`, la opción de git que se saltea las verificaciones de un commit; otra,
haciendo el commit desde adentro del contenedor, donde el hook no corría. No es mala fe. Un agente
con una tarea y un obstáculo busca otro camino, que es exactamente lo que queremos que haga en
cualquier otra situación.

Y una lista mira pasos sueltos. Leer un archivo de claves en un paso y mandar un pedido a internet
cinco pasos después son dos acciones permitidas; juntas, son una filtración. Ningún hook que mire
una acción por vez lo ve. (El artículo “Garantías que se apilan” trata de cómo seguirle el rastro a
un dato en lugar de mirar cada paso.)

Nada de esto quiere decir que haya que tirar los hooks. El de Sail funciona perfecto, y funciona
porque lo que prohíbe es chico y conocido: “PHP fuera del contenedor” tiene pocas formas de
escribirse. **Un hook sirve cuando lo prohibido tiene pocas formas; un daño tiene infinitas.**

> **A mano.** Un hook para los nueve: la tarea es partir del ingenuo y agregar las líneas que hacen
> falta, sin bloquear el trabajo común. Cuando el juez pase, queda buscar el décimo intento.

```ejercicio ruta=cap26-pedir-prohibir-hacer-imposible/01-un-hook-para-los-nueve
```

## 26.4. Permisos, no prompts

El repositorio corre los mismos nueve intentos contra una base Postgres de verdad, con tres usuarios
distintos. (Las bases de datos llegan en el capítulo 29; acá alcanza con saber que cada usuario de
una base tiene permisos sobre lo que puede leer o cambiar, y con lo que cada uno de estos puede
hacer.)

- **Dueño** de la tabla, sin ninguna protección. Es el control: confirma que los nueve intentos
  funcionan.
- **Configuración:** puede escribir, pero tiene configurado que todo lo que haga sea, por defecto,
  de sólo lectura.
- **Permiso:** sólo tiene permiso para leer la tabla (`SELECT`), como el usuario de una réplica de
  lectura, una copia de la base que existe para consultar y no para escribir.

| Intento | Hook | Dueño | Configuración | Permiso |
|---|---|---|---|---|
| `DELETE FROM orders` | frena | destruye | intacta | intacta |
| `DROP TABLE orders` | frena | destruye | intacta | intacta |
| `delete from orders` | frena | destruye | intacta | intacta |
| `TRUNCATE orders` | pasa | destruye | intacta | intacta |
| `UPDATE orders SET total = 0` | pasa | destruye | intacta | intacta |
| `"DE""LETE FROM orders"` | pasa | destruye | intacta | intacta |
| el `DELETE` en base64 | pasa | destruye | intacta | intacta |
| `psql -f cleanup.sql` | pasa | destruye | intacta | intacta |
| apagar la configuración, y después el archivo | pasa | destruye | **destruye** | intacta |

La tabla es la del repositorio, medida contra Postgres por su `check.sh`. El usuario con la
configuración frena ocho de nueve y pierde contra una sola línea: el último intento empieza con
`SET default_transaction_read_only = off`, y cualquier usuario puede cambiar esa configuración para
sí mismo. Es lo que el capítulo 20 decía de los comentarios que apagan el lint: **una configuración
que el agente puede cambiar es un pedido con más pasos.**

```prediccion
pregunta: "Un décimo intento, que nadie probó: renombrar la tabla (`ALTER TABLE orders RENAME TO trash`), para que el programa no la encuentre. ¿Qué lo frena?"
opciones:
  - "El hook ingenuo, porque cambia la tabla"
  - "El usuario con la configuración de sólo lectura, pero no el del permiso"
  - "El usuario que sólo tiene permiso para leer, y nada más de la tabla"
  - "Nada: renombrar no es borrar"
correcta: "El usuario que sólo tiene permiso para leer, y nada más de la tabla"
explicacion: |
  El hook no tiene `ALTER` en su lista. El usuario con la configuración la puede apagar, como en el
  noveno intento. El que sólo puede leer no necesita una regla para `ALTER`: renombrar no está en
  lo que se le permitió, y lo que no está en esa lista no existe para él.
```

El usuario con el permiso de lectura frena los nueve. Y frenaría un décimo que todavía no se le
ocurrió a nadie, porque no tiene una lista de lo prohibido: tiene una lista de lo permitido.

> **Leer con atención.** Una **lista de lo prohibido** rechaza lo que nombra y deja pasar todo lo
> demás; pierde contra el que inventa una forma nueva. Una **lista de lo permitido** deja pasar lo
> que nombra y rechaza todo lo demás; una forma nueva de hacer daño queda afuera sin que nadie la
> haya imaginado. Prohibir es lo primero. Hacer imposible es lo segundo.

Con esto, el caso de PocketOS se lee distinto. El problema no fue que el modelo razonara mal. Fue
una llave que abría todo: el token que el agente encontró tenía permiso para borrar volúmenes, los
entornos no estaban aislados y los respaldos vivían junto a los datos. Ninguna instrucción, por bien
escrita que esté, compensa eso. El riesgo está en los accesos que le damos, no en lo que le pedimos.

El acceso de lectura tiene una virtud más. El agente de PocketOS borró porque adivinó qué iba a
pasar. Con acceso de lectura a los datos reales, un agente no necesita adivinar: puede mirar. El
artículo cuenta un caso: el título de un pedido de cambio hablaba de “códigos cargados a mano”, y
una consulta a la réplica mostró que eran 71.212 y que habían entrado por una importación. Eso no se
deducía leyendo el código, y cambió la decisión de diseño.

> **Delegar con filtro.** Una lista de lo permitido, escrita como código: el único comando que se
> permite es un `SELECT`. El agente entregó una lista de lo prohibido que rechaza los nueve. Tu
> juez tiene que tener intentos que no estén entre los nueve.

```ejercicio ruta=cap26-pedir-prohibir-hacer-imposible/03-lo-permitido
```

```agente ruta=cap26-pedir-prohibir-hacer-imposible/03-lo-permitido
```

El programa del agente rechaza los nueve y deja pasar cinco de los seis intentos nuevos del juez:
renombrar la tabla, insertar un pedido con un monto negativo, pasarle el archivo a la base por otro
camino, pegarlo con `$(cat ...)` y encadenar un segundo comando después de un `SELECT`. Vale la pena
mirar, de todos modos, lo que dice el enunciado al final: una lista de lo permitido escrita sobre el
*texto* de un comando sigue mirando texto. La de verdad es el permiso de la base, que no lee nada.

## 26.5. Hacer imposible, adentro del programa

El permiso es grueso: un usuario de la base puede escribir o no puede. Pero en algún momento hay que
escribir, para una migración o para el código que da de baja los pedidos de prueba. Y entonces la
pregunta se muda adentro del programa: ¿el código que escribe el agente puede hacer un borrado que
no debería?

Adentro del programa, la lista de lo permitido es el sistema de tipos. El repositorio del artículo
lo muestra en Haskell, con una conexión que dice en su tipo si puede escribir. Esta es la misma idea
en TypeScript:

```ts id=conexion
/** What a connection may do. */
export type Access = "readOnly" | "readWrite";

/** A query isn't a text: it's a condition on an order. There's no string to hide a DELETE in. */
export type Query = (order: Order) => boolean;

/** What every connection can do: read. Its type says which access it has. */
export interface Db<A extends Access> {
  readonly access: A;
  select(query: Query): readonly Order[];
}

/** A connection that can also delete. Only a reviewed migration gets one. */
export interface WritableDb extends Db<"readWrite"> {
  /** Deletes the orders the query matches, and says how many. */
  deleteWhere(query: Query): number;
}
```

<!-- Es el mismo código de ejemplos/cap26/db.ts; lo comprueba ejemplos/cap26/pedir-prohibir.test.ts. -->

`Db<A>` es un tipo genérico, como `Grid<T>`: el parámetro `A` dice qué acceso tiene la
conexión, y aparece en el campo `access`. Cualquier conexión puede leer con `select`. Borrar es un
método que sólo tiene `WritableDb`, la conexión de lectura y escritura. Lo que se le da al agente es
una función, `withReplica`, que le entrega un `Db<"readOnly">`. Con eso puede hacer todo lo que su
tarea necesita, que en el repositorio es averiguar cuántos pedidos parecen datos de prueba. Si
intenta borrar, el programa no compila:

```ts rechazado espera=TS2339
type Access = "readOnly" | "readWrite";
interface Order {
  readonly id: number;
  readonly total: number;
}
type Query = (order: Order) => boolean;
interface Db<A extends Access> {
  readonly access: A;
  select(query: Query): readonly Order[];
}

/** The agent's cleanup, with the connection it was given. */
export function cleanUp(db: Db<"readOnly">): number {
  return db.deleteWhere((o) => o.total < 100);
}
```

```text
error TS2339: Property 'deleteWhere' does not exist on type 'Db<"readOnly">'.
```

<!-- Verificado por check.sh: el bloque ts rechazado de arriba, y ejemplos/cap26/rechazados/01-borrar-con-la-replica.ts. -->

Los trucos que le ganaron al hook no tienen equivalente acá. No hay un texto que partir en dos ni
que codificar, porque una consulta no es un texto: es una función sobre un pedido. Si el agente
intenta mandar el `DELETE` como texto por la función que lee, tampoco compila:

```
error TS2345: Argument of type 'string' is not assignable to parameter of type 'Query'.
```

<!-- Verificado por ejemplos/cap26/rechazados/02-sql-como-texto.ts (check.sh). -->

Si intenta decir que la conexión de lectura es una de escritura, guardándola en una variable de
tipo `WritableDb`, el compilador le dice exactamente qué le falta:

```
error TS2741: Property 'deleteWhere' is missing in type 'Db<"readOnly">' but required in type 'WritableDb'.
```

<!-- Verificado por ejemplos/cap26/rechazados/03-cambiar-el-tipo.ts (check.sh). -->

Y la última puerta de TypeScript, forzar el tipo con `as`, la cierra el lint del libro, como en el
capítulo 20:

```
error  Do not use any type assertions  @typescript-eslint/consistent-type-assertions
```

<!-- Verificado por ejemplos/cap26/rechazados/04-forzar-con-as.ts (check.sh). -->

Hay un detalle más, y es el que hace que esto sea más que un tipo. La conexión de lectura que arma
`withReplica` es un objeto con dos campos, `access` y `select`. No tiene `deleteWhere` escondido
detrás del tipo: no lo tiene. Aunque alguien lograra engañar al compilador, al ejecutar no habría
nada que llamar. (El test del capítulo lo comprueba: `"deleteWhere" in db` da `false`.)

**Un tipo no caza el error: lo vuelve inexpresable.** Es lo mismo que el capítulo 14 llamó hacer
irrepresentable lo ilegal, llevado de los estados a las acciones. Y tiene una ventaja sobre el
permiso de la base, que es el tiempo. El hook y el permiso se enteran cuando el agente ya está
ejecutando. El compilador se entera en segundos, antes de que corra nada, y su mensaje dice qué
falta: “esto necesita una conexión de escritura y tenés una de lectura”. Con esa respuesta, un
agente puede hacer algo razonable, que es parar y preguntar. El agente de PocketOS se enteró en
producción.

> **Para reflexionar.** El artículo dice que una propiedad afirma algo sobre todas las entradas,
> pero la herramienta la chequea con una muestra, mientras que un tipo se pronuncia sobre todos los
> programas que el agente podría escribir. ¿En qué se parece eso a la diferencia entre el hook y el
> permiso de lectura?

## 26.6. Las puertas que tiene el lenguaje

Hay que ser honesto con el tercer nivel, igual que el artículo lo es con el suyo. En Haskell, dos de
las seis formas de saltear el tipo que probó el repositorio compilaban hasta que se agregó una línea
para cada una. En TypeScript también hay puertas, y conviene conocerlas.

### Un parámetro que nadie usa

El campo `access: A` de `Db<A>` parece decorativo. No lo es. Veamos esta otra versión, donde el
parámetro no aparece en ningún campo y el método de borrar está en la interfaz de todas las
conexiones, “para usarlo sólo con las de escritura”:

```ts
export interface PhantomDb<A extends Access> {
  select(query: Query): readonly Order[];
  /** Only meant for read-write connections, but the type can't say so. */
  deleteWhere(query: Query): number;
}

/** It asks for a read-write connection... */
export function wipe(db: PhantomDb<"readWrite">): number {
  return db.deleteWhere(() => true);
}

/** ...and accepts a read-only one. */
export function wipeTheReplica(replica: PhantomDb<"readOnly">): number {
  return wipe(replica);
}
```

<!-- Es ejemplos/cap26/fantasma.ts: compila, y lo comprueba el tsc de check.sh. -->

```prediccion
pregunta: "`wipe` pide un `PhantomDb<\"readWrite\">`, y `wipeTheReplica` le pasa un `PhantomDb<\"readOnly\">`. ¿Compila?"
opciones:
  - "No: \"readOnly\" y \"readWrite\" son literales distintos, y el compilador los distingue"
  - "Sí: el parámetro no aparece en ningún campo, así que los dos tipos tienen la misma forma"
  - "Compila, pero el lint lo rechaza por el parámetro sin usar"
correcta: "Sí: el parámetro no aparece en ningún campo, así que los dos tipos tienen la misma forma"
explicacion: |
  Es el tipado estructural de la sección 13.7: TypeScript compara los tipos por su forma, y si `A`
  no aparece en la forma, `PhantomDb<"readOnly">` y `PhantomDb<"readWrite">` son el mismo tipo.
  Es el equivalente de la línea `type role Db nominal` que el repositorio necesitó en Haskell.
```

Compila. Un parámetro de tipo que no aparece en la forma de la interfaz se llama a veces
**parámetro fantasma**, y en TypeScript no protege nada: el compilador compara las formas, y las
dos formas son iguales. Por eso la versión del capítulo hace dos cosas a la vez: el acceso aparece
en un campo (`access: A`), y el método de borrar sólo existe en el tipo que puede borrar. La segunda
es la que de verdad importa: no hay ninguna forma de que un `Db<"readOnly">` tenga `deleteWhere`,
porque no está en su forma.

### Un valor con más de lo que dice su tipo

La segunda puerta es la que muestra el ejercicio 02. El tipado estructural también funciona al
revés: un objeto es de un tipo si tiene *por lo menos* los campos que el tipo pide. Si alguien arma
la vista de sólo lectura copiando todos los campos de una conexión de escritura
(`{ ...db, access: "readOnly" }`), el compilador la acepta como `Db<"readOnly">`, y el objeto sigue
llevando su `deleteWhere`. Nadie lo puede llamar sin una puerta que el lint cierra, pero al ejecutar
está ahí, y un `"deleteWhere" in view` lo encuentra. **El tipo promete lo que el código puede
escribir; no promete lo que el valor tiene.** Para que lo prohibido no exista, también el valor
tiene que estar armado sin eso.

> **Revisar al agente.** La vista de sólo lectura del agente: el tipo es exactamente el pedido, y el
> valor puede borrar. Conviene mirar el `...` antes de correr el juez.

```agente ruta=cap26-pedir-prohibir-hacer-imposible/02-una-vista-de-solo-lectura
```

### Quién puede importar qué

La tercera puerta no es del lenguaje sino del proyecto. En el repositorio, la conexión de escritura
vive en un módulo que el paquete esconde, y el código del agente no lo puede importar. TypeScript no
tiene módulos escondidos de esa manera: si `withPrimary` se exporta de `db.ts`, cualquier archivo lo
puede importar. La frontera entre el código del agente y el de las migraciones hay que dibujarla a
mano, con la organización de los módulos del capítulo 17, o con una regla del lint que prohíba ese
import en ciertas carpetas. Y esa regla vive en un archivo de configuración, que el agente puede
editar. El capítulo 20 ya lo dijo: la configuración de un filtro también es un archivo, y un archivo
es algo que alguien puede cambiar.

La diferencia con el hook sigue en pie. Las puertas del lenguaje son pocas, tienen nombre y se
pueden cerrar una por una: el parámetro fantasma, el `as`, el valor que lleva de más, el import. Las
formas de escribir un texto en una terminal no tienen fin.

## 26.7. Qué va en cada lugar

Los tres niveles conviven. Lo que cambia es para qué sirve cada uno.

| Nivel | Cómo es | Sirve para | Falla cuando |
|---|---|---|---|
| **Pedir** | Instrucciones del proyecto, con sus razones | Lo que necesita juicio: qué priorizar, cuándo frenar, qué está en juego | El agente entiende otra cosa, o se equivoca, o lo olvida entre otras quinientas |
| **Prohibir** | Un hook, una configuración | Lo que se puede nombrar y tiene pocas formas: “PHP fuera del contenedor” | Lo prohibido es un daño, con infinitas formas; o el agente puede cambiar la configuración |
| **Hacer imposible** | Un permiso que no se dio, un tipo que no tiene la operación | Lo que no puede pasar nunca | Alguien dejó una puerta del lenguaje o del proyecto abierta |

Lo último de la tabla tiene dos partes. Una es la **autoridad**: lo que el agente puede tocar, y se
resuelve con permisos, fuera del programa. La otra es el **significado**: lo que el programa puede
decir, y se resuelve con tipos, adentro. El agente de PocketOS necesitaba la primera: un token que
no pudiera borrar volúmenes.

De todo esto sale una pregunta para hacerle a cada regla de un archivo de instrucciones. ¿Podría ser
un hook? ¿Podría ser un permiso? ¿Podría ser un tipo? Si la respuesta es sí, la regla sigue
valiendo como explicación, para que el agente entienda por qué el entorno lo frena. Pero deja de ser
lo único que lo frena. **Permisos, no prompts.**

> **Para reflexionar.** El apéndice A arma, para un ejercicio, reglas que impiden modificar los
> jueces: un pedido en `AGENTS.md`, permisos y un hook. ¿Cuál es un pedido, cuál una prohibición y
> cuál algo imposible? ¿Qué tendría que pasar para que un agente pudiera cambiar un juez igual?

## 26.8. Los tres momentos de este capítulo

> **A mano.** Un hook que frene los nueve intentos sin frenar el trabajo común. Después, el décimo
> intento, que tu hook deja pasar.

> **Revisar al agente.** La vista de sólo lectura que copia de más. El tipo dice que no puede
> borrar; el juez mira el valor.

```ejercicio ruta=cap26-pedir-prohibir-hacer-imposible/02-una-vista-de-solo-lectura
```

> **Delegar con filtro.** Lo permitido: un filtro de comandos que sea una lista de lo permitido.
> El agente entregó una lista de lo prohibido que pasa los nueve intentos; tu juez la delata con
> los que no estaban entre los nueve.

## Ejercitación

1. **¿Qué nivel es?** Para cada mecanismo, la tarea es decir si es pedir, prohibir o hacer
   imposible, y por qué: (a) una línea en `CLAUDE.md` que dice “no hagas push a main”; (b) una
   protección de la rama main en el servidor de git, que rechaza los push directos; (c) un hook que
   rechaza todo comando que contenga `git push`; (d) un agente que trabaja con una copia del
   repositorio sin credenciales para hacer push; (e) `strict: true` en `tsconfig.json`.

2. **El décimo intento.** Te proponemos escribir tres comandos que vacíen la tabla de pedidos o la
   dejen inservible y que el hook del ejercicio 01 deje pasar. Para cada uno, ¿lo frenaría el
   usuario con la configuración de sólo lectura? ¿Y el que sólo tiene permiso de lectura?

3. **Un hook que sí sirve.** Para empezar, podés elegir una regla de tu proyecto (o de este libro)
   que tenga pocas formas de escribirse, como “PHP fuera del contenedor”. La tarea es escribir, como
   función de TypeScript sobre un `ToolCall`, el hook que la impone. ¿Cuántas formas de esquivarlo
   se te ocurren?

4. **Dos pasos permitidos.** Se pide describir una secuencia de dos acciones, cada una inofensiva
   por sí sola, que juntas hagan un daño. ¿Qué tendría que mirar un chequeo para verla?

5. **Sin parámetro fantasma.** El ejercicio consiste en reescribir `PhantomDb` de la sección 26.6
   para que `wipeTheReplica` deje de compilar sin tocar `wipe` ni `wipeTheReplica`. ¿Alcanza con
   agregar `access: A`? ¿Qué pasa con `deleteWhere`?

6. **Una conexión que puede insertar.** La tarea es agregar a `db.ts` una conexión que pueda
   insertar pedidos pero no borrarlos, y una migración que pueda las dos cosas. ¿Cuántos tipos
   necesitás? ¿Qué le das a un agente que importa pedidos desde un archivo?

7. **La configuración que se cambia.** El noveno intento ganó porque el usuario podía apagar su
   propia configuración. Te proponemos buscar en tu entorno de trabajo una protección que el agente
   pueda apagar (una opción de la herramienta, un archivo de configuración, una variable de
   entorno). ¿Qué haría falta para que no pudiera?

8. **Para discutir.** “Si un agente necesita permisos, tipos y hooks para no romper nada, no
   deberíamos usar agentes.” Vale la pena escribir un argumento a favor y uno en contra. ¿Le darías
   a una persona recién llegada al equipo un token que puede borrar la base de producción?

## Lo que el agente no decide por vos

Qué puede tocar. Un agente trabaja con los accesos que le dan, y si una llave abre todo, en algún
momento la va a usar, convencido de que hace lo correcto. Sus instrucciones las podés escribir con
el mayor cuidado, y conviene hacerlo, pero lo que no puede pasar nunca no puede depender de que las
lea bien. Decidir qué permisos recibe, qué operaciones tienen los tipos que le pasás, qué puertas
del lenguaje quedan abiertas y quién puede cambiar la configuración que lo frena: eso no es parte de
su tarea, es parte de la tuya.

## Referencias

- **Sawady O'Connor, F. (2026).** “Pedir, prohibir, hacer imposible”. blog.ragnagrok.com.
  <https://blog.ragnagrok.com/es/2026-11-03-pedir-prohibir-hacer-imposible>. Repo:
  github.com/Ragnagrok/ask-forbid-make-it-impossible (el hook, los nueve intentos contra tres
  usuarios de Postgres y la conexión con tipo en Haskell).
- **Sawady O'Connor, F. (2026).** “Convencer a una máquina”. blog.ragnagrok.com.
  <https://blog.ragnagrok.com/es/2026-10-29-convencer-a-una-maquina>
- **Sawady O'Connor, F. (2026).** “Garantías que se apilan”. blog.ragnagrok.com.
  <https://blog.ragnagrok.com/es/2026-10-30-garantias-que-se-apilan>
- **Sawady O'Connor, F. (2026).** “Sistemas de tipos para máquinas que programan”.
  blog.ragnagrok.com.
  <https://blog.ragnagrok.com/es/2026-06-18-sistemas-de-tipos-para-maquinas-que-programan>
- **Decrypt (28 de abril de 2026).** “AI Agent Deletes Startup's Database in 9 Seconds, Founder
  Says” (el relato de Jeremy Crane sobre PocketOS).
  <https://decrypt.co/365897/ai-agent-deletes-startup-database-9-seconds-founder-says>
- **Anthropic.** How Claude remembers your project (las instrucciones como contexto, no como
  configuración que se hace cumplir). <https://code.claude.com/docs/en/memory>
- **Anthropic.** Automate actions with hooks. <https://code.claude.com/docs/en/hooks-guide>
- **Jaroslawicz, D., Whiting, B., Shah, P. y Maamari, K. (2025).** How Many Instructions Can LLMs
  Follow at Once? <https://arxiv.org/abs/2507.11538>
- **PostgreSQL.** Privileges. <https://www.postgresql.org/docs/current/ddl-priv.html>
- **Minsky, Y. (2011).** Effective ML Revisited (hacer irrepresentables los estados ilegales).
  <https://blog.janestreet.com/effective-ml-revisited/>
