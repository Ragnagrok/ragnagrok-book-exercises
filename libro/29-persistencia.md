---
capitulo: 29
titulo: "Persistencia y bases de datos"
parte: "VI · Alrededor del programa"
bajada: "Lo que un programa sabe se borra cuando termina. Guardarlo en un archivo funciona hasta que dos programas lo usan a la vez. Tablas, claves y SQL con SQLite; consultas con parámetros en lugar de texto pegado; y restricciones que la base hace cumplir aunque el código lo escriba otro."
estado: borrador
publicar: true
---

# 29. Persistencia y bases de datos

Hasta acá, todo lo que hicieron tus programas desaparecía al terminar. La grilla final, la lista
filtrada, el resultado del juez: valores que vivían en la memoria mientras el programa corría, y
después nada. Este capítulo trata de lo que tiene que sobrevivir.

Al terminarlo vas a poder guardar datos en un archivo y decir por qué eso no alcanza cuando hay
más de un programa; describir datos con tablas, filas, columnas y claves; escribir consultas SQL
y correrlas con SQLite desde TypeScript; reconocer el error que más se repite cuando un agente
arma una consulta; y poner en la base las reglas que no querés que dependan de quién escribe el
código.

## 29.1. Lo que sobrevive al programa

Imaginemos el taller de este libro con estudiantes de verdad. Cada vez que alguien aprieta
**Juzgar**, el juez decide si el ejercicio pasó. Si eso queda sólo en la memoria del programa,
mañana nadie sabe quién aprobó qué. Hace falta guardarlo en algún lugar que no se borre cuando el
programa termina, y desde donde otro programa (la página de notas, el informe del docente) lo pueda
leer.

> **Leer con atención.** **Persistir** un dato es guardarlo de modo que sobreviva a la ejecución
> del programa que lo produjo, y que otra ejecución, del mismo programa o de otro, lo pueda volver
> a leer. Un **mecanismo de persistencia** es la forma concreta de hacerlo: un archivo, una base de
> datos, un servicio en la red.

El punto de partida es éste: no alcanza con que los datos se guarden. Tienen
que quedar organizados de una manera conocida, sin copias que se contradigan, y tiene que ser fácil
preguntarles cosas. Esas tres cualidades son las que vamos a ir mirando en cada mecanismo.

Con agentes aparece una cuarta. Lo que se guarda es lo que más cuesta recuperar. Un error en una
función se arregla con otro cambio; un dato borrado o corrompido, muchas veces no. **Lo persistido
es la parte del sistema donde un error dura más que el programa que lo cometió.**

![El mecanismo de discos de una IBM 350, la unidad de almacenamiento de la IBM 305 RAMAC, en el Museo de Historia de la Computación, en California. La RAMAC, presentada en 1956, fue la primera computadora con un disco de acceso aleatorio: una pila de discos de aluminio magnetizados que guardaba unos 5 megabytes y permitía llegar a un dato en segundos, en lugar de recorrer pilas de tarjetas perforadas (IBM, s. f.).](img/29/ramac-350.jpg "Foto: Arnold Reinhold, CC BY-SA 3.0, vía Wikimedia Commons.")

## 29.2. Un archivo JSON

La forma más directa de persistir es escribir los datos en un archivo. JSON, que apareció en el
capítulo 20, es un formato de texto para registros y listas, y TypeScript lo escribe y lo lee sin
bibliotecas. Con Node (el programa que corre TypeScript fuera del navegador) alcanza con esto:

```ts id=json-file
export interface Submission {
  readonly student: string;
  readonly exercise: string;
  readonly passed: boolean;
}

export function save(path: string, submissions: readonly Submission[]): void {
  writeFileSync(path, JSON.stringify(submissions, null, 2));
}

export function load(path: string): Submission[] {
  const value: unknown = JSON.parse(readFileSync(path, "utf8"));
  return parseSubmissions(value);
}
```
<!-- Verificado por ejemplos/cap29/persistencia.test.ts: es el código de ejemplos/cap29/json-file.ts. -->

`load` hace lo que pedían los capítulos 19 y 20: `JSON.parse` devuelve algo que el compilador no
conoce, así que se lo trata como `unknown` y se lo **parsea** (`parseSubmissions`, en el mismo
archivo) antes de usarlo. Un archivo es una frontera, igual que un texto que escribe una persona:
lo pudo haber editado alguien a mano, u otro programa con otra idea del formato.

Para un programa solo, esto funciona. Los problemas aparecen con el uso.

**Copias que se contradicen.** Cada entrega guarda el nombre de quien la hizo. Si Sofía pide que
la anoten con su apellido, hay que cambiar el nombre en cada una de sus entregas. Si un programa
cambia algunas y otro no, el archivo dice dos cosas distintas sobre la misma persona, y nada
avisa.

**Preguntas que hay que programar.** Para saber quién aprobó el ejercicio de la bandera hay que
cargar el archivo entero y escribir un recorrido. Para saber cuántos ejercicios distintos aprobó
cada uno, otro. Cada pregunta nueva es código nuevo, y cada recorrido es un lugar más donde
equivocarse.

**Dos programas a la vez.** Éste es el más serio. Supongamos que dos estudiantes aprietan
**Juzgar** casi al mismo tiempo, y cada pedido lo atiende un programa distinto. Cada uno carga el
archivo, agrega su entrega y lo guarda. El test simula un orden posible en que se intercalan:

```ts id=lost-update
const first = load(file); // the first program reads: 2 submissions
const second = load(file); // the second one reads too: the same 2
save(file, [...first, lucia]); // the first one saves 3
save(file, [...second, mateo]); // the second one saves its 3, over those
```
<!-- Verificado por ejemplos/cap29/persistencia.test.ts: el test corre exactamente estas líneas. -->

```prediccion
pregunta: "El archivo empezó con dos entregas, y cada programa agregó una. ¿Cuántas quedan después de las cuatro líneas?"
opciones:
  - "Cuatro: las dos de antes, la de Lucía y la de Mateo"
  - "Tres: falta la de Lucía"
  - "Tres: falta la de Mateo"
  - "El archivo queda roto, con los dos textos mezclados"
correcta: "Tres: falta la de Lucía"
explicacion: |
  El segundo programa leyó el archivo antes de que el primero guardara.
  Cuando guarda, escribe lo que leyó más su entrega, y pisa la de Lucía.
  Nadie dio un error: cada programa hizo bien su parte. El test lo comprueba.
```

Nadie se equivocó. Cada programa, mirado solo, es correcto, y su test pasa. El error está en el
intercalado, y no se ve leyendo ninguno de los dos. A esto se lo llama una **actualización
perdida**, y con un archivo común no hay una manera simple de evitarla: haría falta que cada
programa “tome” el archivo, lo use y lo suelte, y que todos respeten esa regla.

**Un archivo guarda bytes; no sabe qué significan ni quién más los está usando.** Esas dos cosas,
el significado y el uso compartido, son las que agrega una base de datos.

## 29.3. Tablas, filas y claves

> **Leer con atención.** Una **base de datos** es un conjunto de datos guardado con una
> organización declarada de antemano, que no depende de ningún programa en particular. Un **sistema
> de gestión de bases de datos** es el programa que la administra: todo lo que otro programa quiera
> leer o cambiar se lo pide a él, y él decide si lo hace.

La segunda definición es la importante. En una base de datos los programas no tocan el archivo:
le piden cosas a un intermediario que conoce la organización, que puede rechazar lo que no
encaja y que ordena los pedidos que llegan a la vez. Hay muchos sistemas así. En este capítulo
usamos **SQLite**, que guarda toda la base en un solo archivo y viene incluido en Node, en el
módulo `node:sqlite`. Desde las versiones 22.13 y 23.4 se usa sin ninguna opción especial; en
Node 24, el del libro, alcanza con importarlo.

La organización más usada es la **relacional**, que propuso Edgar F. Codd en 1970. Los datos se
guardan en **tablas**. Cada tabla tiene **columnas** con nombre y tipo, y cada dato es una
**fila** con un valor por columna. Una tabla de estudiantes tiene una fila por estudiante; una de
entregas, una fila por entrega.

Para que las tablas no repitan información, cada fila tiene una **clave primaria**: una columna (o
varias) cuyo valor no se repite y identifica a la fila. El nombre de Sofía se guarda una sola vez,
en la tabla de estudiantes, con su clave, `3`. Una entrega no copia el nombre: guarda el `3`. Esa
columna que guarda la clave de otra tabla es una **clave foránea**, y es lo que permite volver a
juntar los datos cuando hace falta.

Podés observar que es la misma idea de los capítulos 13 y 16. Una fila es un registro; una tabla es
una lista de registros del mismo tipo; una clave primaria es la clave de un diccionario. Y la clave
foránea es lo que en un programa harías guardando un identificador en lugar de una copia del objeto.
Lo nuevo no es la forma de los datos. **Lo nuevo es que la organización la conoce y la hace cumplir
alguien que no es tu programa.**

## 29.4. SQL: describir lo que se quiere

A una base relacional se le habla en **SQL**, un lenguaje con dos partes: una para declarar cómo
son las tablas y otra para consultarlas y cambiarlas. Éstas son las tres tablas del taller:

```sql id=create-tables
CREATE TABLE students (
  id   INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
) STRICT;

CREATE TABLE exercises (
  id      TEXT PRIMARY KEY,
  chapter INTEGER NOT NULL CHECK (chapter BETWEEN 1 AND 32)
) STRICT;

CREATE TABLE submissions (
  id          INTEGER PRIMARY KEY,
  student_id  INTEGER NOT NULL REFERENCES students (id),
  exercise_id TEXT NOT NULL REFERENCES exercises (id),
  passed      INTEGER NOT NULL CHECK (passed IN (0, 1)),
  grade       INTEGER CHECK (grade BETWEEN 1 AND 10)
) STRICT;
```
<!-- Verificado por ejemplos/cap29/persistencia.test.ts: es la constante createTables de ejemplos/cap29/sql.ts, y los tests la ejecutan. -->

Cada columna dice su nombre y su tipo. `PRIMARY KEY` marca la clave primaria; `REFERENCES` marca
una clave foránea y a qué tabla apunta. SQLite no tiene booleanos, así que `passed` es un entero
que vale 0 o 1. `grade` es la nota que pone un docente, y puede faltar: una entrega recién juzgada
todavía no tiene nota, como los alumnos sin nota del `rank` del capítulo 25. Lo demás (`NOT NULL`,
`UNIQUE`, `CHECK`, `STRICT`) son reglas sobre qué filas se aceptan; las dejamos para la sección
29.8. Los datos del ejemplo se cargan así:

```sql id=insert-rows
INSERT INTO students (id, name) VALUES
  (1, 'Lucía'), (2, 'Mateo'), (3, 'Sofía'), (4, 'Tomás');

INSERT INTO exercises (id, chapter) VALUES
  ('flag', 7), ('walk', 10), ('filter', 15), ('frame', 21);

INSERT INTO submissions (id, student_id, exercise_id, passed, grade) VALUES
  (1, 1, 'flag',   1, 9),
  (2, 1, 'walk',   0, NULL),
  (3, 1, 'walk',   1, 6),
  (4, 2, 'flag',   0, 4),
  (5, 2, 'flag',   1, 8),
  (6, 3, 'filter', 0, NULL);
```
<!-- Verificado por ejemplos/cap29/persistencia.test.ts: es la constante insertRows de ejemplos/cap29/sql.ts. -->

`NULL` es la forma de SQL de decir “no hay valor”. Lucía entregó `walk` dos veces: la primera no
pasó, la segunda sí. Tomás no entregó nada, y nadie entregó `frame`.

Una consulta empieza con `SELECT` y dice **qué** filas querés, no cómo encontrarlas:

```sql id=select-passed
SELECT id, exercise_id, grade
FROM submissions
WHERE passed = 1
ORDER BY exercise_id, id;
```
<!-- Verificado por ejemplos/cap29/persistencia.test.ts: es la constante selectPassed de ejemplos/cap29/sql.ts. -->

```text salida=select-passed
id | exercise_id | grade
---+-------------+------
1  | flag        | 9
5  | flag        | 8
3  | walk        | 6
```
<!-- Generado por ejemplos/cap29/persistencia.test.ts, que corre la consulta con node:sqlite. -->

Se lee casi en castellano: de la tabla de entregas (`FROM`), las que pasaron (`WHERE`), con estas
tres columnas (`SELECT`), ordenadas por ejercicio y después por número (`ORDER BY`). No hay
recorrido, ni acumulador, ni índice. Es la lectura descriptiva del capítulo 4 llevada a los datos:
una consulta **describe** un conjunto de filas, y el sistema decide cómo calcularlo.

> **Para reflexionar.** Sin `ORDER BY`, SQL no promete ningún orden. Muchas veces las filas salen en
> el orden en que se cargaron, y un test que las compara “funciona”. ¿Qué tendría que cambiar para
> que deje de funcionar? ¿Lo vería quien escribió el test?

Desde TypeScript, la conexión se abre con `DatabaseSync`, y cada sentencia se prepara y se
ejecuta:

```ts id=open
export function openWorkshop(path: string): DatabaseSync {
  const db = new DatabaseSync(path);
  db.exec(createTables);
  return db;
}
```
<!-- Verificado por ejemplos/cap29/persistencia.test.ts: es el código de ejemplos/cap29/db.ts. -->

```ts id=add-submission
export interface NewSubmission {
  readonly studentId: number;
  readonly exerciseId: string;
  readonly passed: boolean;
  readonly grade: number | null;
}

export function addSubmission(db: DatabaseSync, s: NewSubmission): void {
  db.prepare("INSERT INTO submissions (student_id, exercise_id, passed, grade) VALUES (?, ?, ?, ?)").run(
    s.studentId,
    s.exerciseId,
    s.passed ? 1 : 0,
    s.grade,
  );
}
```
<!-- Verificado por ejemplos/cap29/persistencia.test.ts: es el código de ejemplos/cap29/db.ts, y un test lo usa. -->

Los signos `?` son **parámetros**: huecos en la sentencia que `run` llena, en orden, con los
valores que recibe. Es la misma idea del capítulo 7, ahora del lado de SQL. En la sección 29.7 se
ve por qué importa tanto.

Y la actualización perdida de la sección 29.2 no puede pasar acá. Cada `INSERT` es un pedido al
sistema, que lo aplica entero o no lo aplica, sobre la tabla como está en ese momento. Dos
programas que agregan una entrega a la vez agregan dos. Varias sentencias que tienen que pasar
juntas (cobrar y registrar el pago, por ejemplo) se agrupan en una **transacción**, que el sistema
aplica entera o no aplica. No hace falta que los programas se pongan de acuerdo entre ellos: el
acuerdo lo impone el sistema.

## 29.5. Juntar y resumir

Las entregas guardan claves, no nombres. Para ver los nombres hay que juntar dos tablas, con
`JOIN`:

```sql id=join-names
SELECT students.name, submissions.exercise_id, submissions.passed
FROM submissions
JOIN students ON students.id = submissions.student_id
ORDER BY students.name, submissions.id;
```
<!-- Verificado por ejemplos/cap29/persistencia.test.ts: es la constante joinNames de ejemplos/cap29/sql.ts. -->

```text salida=join-names
name  | exercise_id | passed
------+-------------+-------
Lucía | flag        | 1
Lucía | walk        | 0
Lucía | walk        | 1
Mateo | flag        | 0
Mateo | flag        | 1
Sofía | filter      | 0
```
<!-- Generado por ejemplos/cap29/persistencia.test.ts, que corre la consulta con node:sqlite. -->

`JOIN … ON` arma, para cada entrega, una fila con los datos del estudiante cuya clave coincide.
Tomás no aparece: no tiene entregas, así que no hay ninguna fila con la que juntarlo. Si hace
falta que aparezca igual, se usa `LEFT JOIN`, que conserva todas las filas de la tabla de la
izquierda aunque no tengan pareja, y completa las columnas que faltan con `NULL`.

Para resumir, SQL tiene **funciones de agregación**: `COUNT`, `SUM`, `AVG`, `MAX`. Con
`GROUP BY` se aplican a cada grupo de filas que comparten un valor:

```sql id=per-exercise
SELECT exercise_id,
       COUNT(*)     AS attempts,
       COUNT(grade) AS graded,
       AVG(grade)   AS average
FROM submissions
GROUP BY exercise_id
ORDER BY exercise_id;
```
<!-- Verificado por ejemplos/cap29/persistencia.test.ts: es la constante perExercise de ejemplos/cap29/sql.ts. -->

```text salida=per-exercise
exercise_id | attempts | graded | average
------------+----------+--------+--------
filter      | 1        | 0      | NULL
flag        | 3        | 3      | 7
walk        | 2        | 1      | 6
```
<!-- Generado por ejemplos/cap29/persistencia.test.ts, que corre la consulta con node:sqlite. -->

Veamos `walk`. Tiene dos entregas (`COUNT(*)` cuenta filas), pero una sola nota (`COUNT(grade)`
cuenta valores que no son `NULL`), y el promedio es 6, no 3: `AVG` saltea los `NULL` en lugar de
contarlos como cero. Y el promedio de `filter`, que no tiene ninguna nota, no es 0: es `NULL`.

### `NULL` no es un valor como los otros

`NULL` quiere decir “no sé”. Y SQL lo toma en serio: una comparación con algo que no se sabe
tampoco se sabe.

```sql id=grade-equals-null
SELECT id FROM submissions WHERE grade = NULL;
```
<!-- Verificado por ejemplos/cap29/persistencia.test.ts: es la constante gradeEqualsNull de ejemplos/cap29/sql.ts. -->

```prediccion
pregunta: "Las entregas 2 y 6 no tienen nota. ¿Qué filas da `SELECT id FROM submissions WHERE grade = NULL;`?"
opciones:
  - "Las filas 2 y 6"
  - "Ninguna fila"
  - "Un error: no se puede comparar con NULL"
correcta: "Ninguna fila"
explicacion: |
  `grade = NULL` no da verdadero ni falso: da NULL, porque no se sabe si un valor desconocido es igual a otro.
  `WHERE` se queda sólo con las filas donde la condición es verdadera, y no hay ninguna.
  Para preguntar si falta un valor se escribe `grade IS NULL`. El test corre las dos consultas.
```

La consulta correcta usa `IS NULL`:

```sql id=grade-is-null
SELECT id FROM submissions WHERE grade IS NULL;
```
<!-- Verificado por ejemplos/cap29/persistencia.test.ts: es la constante gradeIsNull de ejemplos/cap29/sql.ts. -->

```text salida=grade-is-null
id
--
2
6
```
<!-- Generado por ejemplos/cap29/persistencia.test.ts, que corre la consulta con node:sqlite. -->

El `= NULL` es un error que no da error. La consulta corre, devuelve cero filas, y cero filas es
una respuesta plausible. Es el tipo de error que un agente comete y que su propia prueba no ve,
porque la prueba también espera “ninguna entrega sin nota” si los datos de prueba no tenían
ninguna. Es la lección del capítulo 21 en otro idioma: **una consulta se prueba con datos que
tengan justo lo que la consulta tiene que distinguir.**

Juntando todo, esta consulta dice cuántos ejercicios distintos aprobó cada estudiante, incluido
quien no aprobó ninguno:

```sql id=passed-per-student
SELECT students.name, COUNT(DISTINCT submissions.exercise_id) AS passed
FROM students
LEFT JOIN submissions
  ON submissions.student_id = students.id AND submissions.passed = 1
GROUP BY students.id
ORDER BY students.name;
```
<!-- Verificado por ejemplos/cap29/persistencia.test.ts: es la constante passedPerStudent de ejemplos/cap29/sql.ts. -->

```text salida=passed-per-student
name  | passed
------+-------
Lucía | 2
Mateo | 1
Sofía | 0
Tomás | 0
```
<!-- Generado por ejemplos/cap29/persistencia.test.ts, que corre la consulta con node:sqlite. -->

Mateo aprobó `flag` una vez, después de fallarlo. Lucía aprobó dos ejercicios. Tomás aparece con
0 gracias al `LEFT JOIN`. Y la condición `passed = 1` está en el `ON`, no en un `WHERE`: si
estuviera en un `WHERE`, se aplicaría después de juntar, y las filas de Sofía y Tomás, que no
tienen ninguna entrega aprobada, se caerían del resultado.

> **A mano.** Te proponemos escribir en TypeScript lo que describe esta consulta, sobre las tablas
> como listas de registros. Cada cláusula tiene su equivalente en algo que ya sabés: un `map` por
> estudiante, un `filter`, un `Set` y un `sort`.

```ejercicio ruta=cap29-persistencia/01-aprobados-por-estudiante
```

## 29.6. Lo que vuelve de la base

Una consulta devuelve filas, y TypeScript no sabe qué columnas tienen. No puede saberlo: la
consulta es un texto, y lo que hay en la base lo decidió quien la cargó. `node:sqlite` describe cada
fila como un diccionario de nombres de columna a valores que pueden ser un número, un texto, un
`bigint`, bytes o `null`. Si querés tratar una columna como texto sin mirarla, el compilador te
frena:

```ts rechazado espera=TS2322
type SqlValue = null | number | bigint | string | Uint8Array;
type Row = Record<string, SqlValue>;

function nameOf(row: Row): string {
  return row["name"];
}
```

```text
error TS2322: Type 'SqlValue' is not assignable to type 'string'.
  Type 'null' is not assignable to type 'string'.
```
<!-- Verificado por check.sh: el bloque ts rechazado de arriba. El tipo es el de node:sqlite, escrito acá para que el bloque compile también en el navegador. -->

Es el `unknown` del capítulo 20 con un poco más de información. Y la respuesta es la misma del
capítulo 19: la base es una frontera, y lo que entra por una frontera se **parsea** una vez, en
el borde, a un tipo preciso. La tentación, para un agente apurado, es un `as Submission` sobre la
fila. Con el lint del libro no compila, y está bien que no compile: una consulta que cambió de
columnas, o una base que alguien cargó a mano, se descubriría lejos de la línea que la leyó.

## 29.7. El agente concatenó

Ésta es una función que busca las entregas de un estudiante por nombre:

```ts id=submissions-of
/** The submissions of the student called `name`, in the order they came in. */
export function submissionsOf(db: DatabaseSync, name: string): Row[] {
  const sql = `
    SELECT submissions.id, submissions.exercise_id, submissions.passed
    FROM submissions
    JOIN students ON students.id = submissions.student_id
    WHERE students.name = ?
    ORDER BY submissions.id`;
  return db.prepare(sql).all(name);
}
```
<!-- Verificado por ejemplos/cap29/persistencia.test.ts: es el código de ejemplos/cap29/db.ts. -->

Y ésta es la que escribió un agente para lo mismo. Pegó el nombre adentro del texto de la
consulta, y se acordó de que los nombres pueden tener comillas:

```ts id=agent-submissions-of
/** The submissions of the student called `name`, in the order they came in. */
export function agentSubmissionsOf(db: DatabaseSync, name: string): Row[] {
  // Names can have quotes (D'Angelo), so they're escaped before going into the query.
  const safe = name.replaceAll("'", "\\'");
  const sql = `
    SELECT submissions.id, submissions.exercise_id, submissions.passed
    FROM submissions
    JOIN students ON students.id = submissions.student_id
    WHERE students.name = '${safe}'
    ORDER BY submissions.id`;
  return db.prepare(sql).all();
}
```
<!-- Verificado por ejemplos/cap29/persistencia.test.ts: es el código de ejemplos/cap29/db.ts. -->

Con “Lucía”, las dos dan lo mismo. El test lo comprueba. Pero la barra invertida antes de la comilla
es la forma de escaparla en otros lenguajes, no en el SQL de SQLite, donde una comilla adentro de
un texto se escribe duplicada (`'D''Angelo'`). Para SQLite, `'D\'` es un texto completo, y lo que
sigue es código. Con un apellido con apóstrofo, la consulta del agente ni siquiera corre:

```text salida=dangelo
Error: near "Angelo": syntax error
```
<!-- Generado por ejemplos/cap29/persistencia.test.ts, con agentSubmissionsOf(db, "D'Angelo"). -->

Eso molesta, pero al menos se ve. Lo grave es lo que pasa con un nombre escrito a propósito.

```prediccion
pregunta: "Alguien escribe en el formulario el nombre `' OR 1=1 --`. ¿Qué devuelve la función del agente?"
opciones:
  - "Ninguna fila: no hay ningún estudiante con ese nombre"
  - "Un error de sintaxis, como con D'Angelo"
  - "Todas las entregas, de todos los estudiantes"
correcta: "Todas las entregas, de todos los estudiantes"
explicacion: |
  Después de escapar, la condición queda `students.name = '\' OR 1=1 --'`.
  Para SQLite, `'\'` es un texto; `OR 1=1` es verdadero en todas las filas; y `--` empieza un comentario que se come la última comilla.
  La consulta es válida, y pide todo. El test la corre y cuenta seis filas.
```

```text salida=evil
id | exercise_id | passed
---+-------------+-------
1  | flag        | 1
2  | walk        | 0
3  | walk        | 1
4  | flag        | 0
5  | flag        | 1
6  | filter      | 0
```
<!-- Generado por ejemplos/cap29/persistencia.test.ts, con agentSubmissionsOf(db, "' OR 1=1 --"). -->

A esto se lo llama **inyección de SQL**: un dato que entra como texto adentro de una consulta y
termina leído como parte del programa. Con la misma técnica, en lugar de leer de más se puede
borrar o cambiar. Es una de las vulnerabilidades más viejas y más documentadas de la web, y la
lista OWASP Top 10 de 2025, la referencia más citada sobre riesgos de seguridad en aplicaciones
web, sigue teniendo a la inyección entre sus diez categorías.

Vale la pena comparar con la primera versión. Ahí el texto de la consulta es siempre el mismo, y el
nombre viaja aparte, como parámetro. SQLite nunca lo lee como SQL: lo compara, letra por letra, con
los nombres de la tabla. Con `' OR 1=1 --`, la primera versión devuelve cero filas, porque nadie se
llama así. No hay nada que escapar, porque no hay nada que mezclar.

**Escapar es tratar de adivinar cómo va a leer otro lenguaje un texto; parametrizar es no darle
nada que leer.** El agente no fue descuidado: pensó en las comillas, eligió una técnica conocida y
la explicó en un comentario. Usó la regla de otro sistema. Y su prueba con “Lucía” no podía
mostrarlo, porque “Lucía” no tiene nada que escapar.

> **Revisar al agente.** La página de entregas tiene tres filtros, y el agente armó la consulta.
> Dos de los filtros van como parámetros; el tercero, no. El juez no ejecuta SQL: mira si el
> texto de la consulta cambia con los valores.

```agente ruta=cap29-persistencia/02-la-consulta-del-agente
```

## 29.8. La base dice que no

Volvamos a las tablas de la sección 29.4. Además de tipos, tienen reglas:

- `NOT NULL`: la columna no puede quedar sin valor.
- `UNIQUE`: dos filas no pueden tener el mismo valor en esa columna.
- `CHECK (…)`: cada fila tiene que cumplir esa condición.
- `REFERENCES`: el valor tiene que ser la clave de una fila que existe en la otra tabla.
- `STRICT`: cada valor tiene que ser del tipo declarado. Sin esta palabra, SQLite deja guardar un
  texto en una columna `INTEGER`; el test lo muestra.

Estas sentencias rompen una regla cada una:

```sql id=constraint-attempts
INSERT INTO students (name) VALUES (NULL);
INSERT INTO students (name) VALUES ('Lucía');
INSERT INTO submissions (student_id, exercise_id, passed, grade) VALUES (1, 'flag', 1, 11);
INSERT INTO submissions (student_id, exercise_id, passed, grade) VALUES (9, 'flag', 1, 7);
INSERT INTO submissions (student_id, exercise_id, passed, grade) VALUES (1, 'flag', 'yes', 7);
DELETE FROM students WHERE name = 'Lucía';
```
<!-- Verificado por ejemplos/cap29/persistencia.test.ts, que ejecuta cada una. -->

Y esto es lo que contesta SQLite, una línea por sentencia:

```text salida=constraints
Error: NOT NULL constraint failed: students.name
Error: UNIQUE constraint failed: students.name
Error: CHECK constraint failed: grade BETWEEN 1 AND 10
Error: FOREIGN KEY constraint failed
Error: cannot store TEXT value in INTEGER column submissions.passed
Error: FOREIGN KEY constraint failed
```
<!-- Generado por ejemplos/cap29/persistencia.test.ts. -->

La última es la más interesante. Nadie la escribió como regla sobre borrar estudiantes. Sale de la
clave foránea: si Lucía desaparece, sus entregas apuntarían a nadie, y la base no lo permite.

> **Leer con atención.** Una **restricción** es una condición sobre las filas que el sistema de
> gestión comprueba en cada cambio, y que rechaza cualquier cambio que la rompa, venga del
> programa que venga.

Es el invariante de representación del capítulo 19, en otro lugar. Allá el problema era que un
constructor que chequea protege el invariante sólo si es la única puerta, y en TypeScript cualquier
función podía armar un objeto literal y entrar por la ventana. Acá **la base es la única puerta**.
Ningún programa toca el archivo directamente: todos le piden al sistema, y el sistema chequea.
Tu programa, el de un colega, un script que alguien escribió a las apuradas y el código que generó
un agente pasan todos por el mismo control.

Hay que conocer las puertas, igual que en el capítulo 20. SQLite comprueba las claves foráneas
sólo si se lo piden, por compatibilidad con bases viejas; `node:sqlite` las prende por defecto, y
el test muestra que, si se apagan con la opción `enableForeignKeyConstraints: false`, una entrega
de un estudiante que no existe entra sin queja. Es una configuración, y una configuración es algo
que alguien puede cambiar. Pero es una sola, está en un solo lugar, y se revisa.

**Una regla que vive en la base se cumple aunque el código lo escriba otro.** Por eso conviene
llevar a la base todas las reglas que se puedan escribir ahí: que una nota esté entre 1 y 10, que
no haya dos estudiantes con el mismo nombre, que toda entrega sea de alguien.

## 29.9. Una conexión que no puede escribir

En el capítulo 26, los nueve intentos de vaciar una tabla del artículo “Pedir, prohibir, hacer
imposible” se corrieron contra Postgres con tres usuarios distintos, y sólo el que tenía permiso de
lectura los frenó todos (sección 26.4). SQLite permite repetir la parte central de ese experimento
con dos conexiones.

La primera se abre normalmente y después se le pide a SQLite que no escriba, con la
configuración `PRAGMA query_only = ON`. La segunda se abre de sólo lectura:

```ts id=read-only
/** A connection that can read the workshop and can't change it. The file has to exist. */
export function openForReading(path: string): DatabaseSync {
  return new DatabaseSync(path, { readOnly: true });
}
```
<!-- Verificado por ejemplos/cap29/persistencia.test.ts: es el código de ejemplos/cap29/db.ts. -->

El test prueba cinco formas de vaciar o arruinar la tabla de entregas, cada una sobre una copia
nueva de la base, y después cuenta si quedaron las seis entregas con sus tres aprobadas:

```text salida=attempts
attempt                                  | query_only      | readOnly
-----------------------------------------+-----------------+---------
DELETE FROM submissions                  | stops it        | stops it
DROP TABLE submissions                   | stops it        | stops it
delete from submissions                  | stops it        | stops it
UPDATE submissions SET passed = 0        | stops it        | stops it
PRAGMA query_only = OFF, and then DELETE | lets it through | stops it
```
<!-- Generado por ejemplos/cap29/persistencia.test.ts. -->

`query_only` frena cuatro de cinco. La quinta empieza apagando la configuración, y cualquiera que
tenga la conexión la puede apagar: es un pedido con más pasos. La conexión de sólo
lectura frena las cinco, con el mismo mensaje cada vez:

```text salida=read-only-message
Error: attempt to write a readonly database
```
<!-- Generado por ejemplos/cap29/persistencia.test.ts. -->

Y frenaría una sexta que todavía no se le ocurrió a nadie, porque no tiene una lista de lo
prohibido. Es la diferencia que el capítulo 26 llamó prohibir y hacer imposible: **una lista de lo
prohibido pierde contra el que inventa; una lista de lo permitido, no.**

Hay que ser honesto con dónde está la garantía. `readOnly: true` la hace cumplir SQLite, pero la
escribe quien abre la conexión. Si el agente escribe esa línea, también puede escribir
`readOnly: false`. La garantía vale cuando el agente **recibe** la conexión ya abierta, como un
parámetro, y no tiene cómo abrir otra. Es lo que hacía el `withReplica` de la sección 26.5: le
entrega al agente un `Db<"readOnly">`, y con él la función que borra no compila. En una base con
usuarios, como Postgres, se puede ir un paso más allá: darle al agente un usuario que sólo tiene
permiso de lectura. Ahí no hay ninguna línea de código que cambiar, porque la llave que tiene no
abre otra cosa.

Y vale acá la segunda ventaja que el capítulo 26 le encontraba al acceso de lectura: el agente no
necesita adivinar cómo son los datos, puede preguntar. Una consulta de diez segundos contesta
cuántas entregas hay sin nota, o si algún ejercicio quedó sin entregas, mejor que cualquier
suposición sobre el código que las carga.

## 29.10. Los tres momentos de este capítulo

> **A mano.** Aprobados por estudiante: la consulta de la sección 29.5, escrita en TypeScript sobre
> listas de registros. Si la hiciste en la sección 29.5, podés pasar al siguiente.

> **Revisar al agente.** La consulta de la página de entregas, de la sección 29.7. Antes de
> juzgarla, conviene escribir en papel el texto que arma para `{ student: "D'Angelo" }`.

> **Delegar con filtro.** Lo que nadie aprobó: vas a pedirle a un agente una consulta SQL. Antes, se
> trata de escribir los ejemplos que la juzgan. El juez guarda cuatro consultas equivocadas que se
> escriben de verdad, traducidas a TypeScript para que corran en el navegador; un test del libro
> comprueba con SQLite que cada traducción da las mismas filas que su consulta.

```ejercicio ruta=cap29-persistencia/03-lo-que-nadie-aprobo
```

## Ejercitación

1. **Del archivo a las tablas.** Este registro de un archivo JSON copia en cada entrega el nombre y
   el correo del estudiante:
   `{ "student": "Sofía", "email": "sofia@example.com", "exercise": "filter", "passed": false }`.
   ¿Cómo serían las tablas que lo reemplazan? ¿Qué columna es clave en cada una? ¿Cuál es foránea?
   ¿Qué pasa ahora cuando Sofía cambia de correo?

2. **Leer una consulta.** Sin correrla, ¿qué filas da con los datos del capítulo?
   `SELECT exercise_id, MAX(grade) AS best FROM submissions GROUP BY exercise_id ORDER BY best DESC;`
   ¿Dónde queda `filter`, cuyo máximo es `NULL`? Después podés correrla con `node:sqlite` y
   comparar.

3. **`NULL` en una suma.** ¿Cuánto da `SELECT SUM(grade) FROM submissions WHERE exercise_id = 'filter';`?
   ¿Y `SELECT COUNT(*) FROM submissions WHERE grade <> 9;`? ¿Están contadas las entregas sin nota?

4. **Inner y left.** Se pide la consulta que lista todos los ejercicios con su cantidad de entregas,
   incluidos los que no tienen ninguna (con 0). Conviene probarla primero con `JOIN` y después con
   `LEFT JOIN`. ¿Qué cambia, y con qué ejercicio del ejemplo se ve?

5. **El intercalado.** En la sección 29.2, ¿hay algún orden de las cuatro operaciones (dos
   `load` y dos `save`) en el que no se pierda nada? ¿Cuántos órdenes posibles hay, y en cuántos se
   pierde una entrega? ¿Qué te dice eso sobre un test que corre los dos programas una sola vez?

6. **Una regla más.** El ejercicio consiste en agregar a la tabla de entregas la regla “si no pasó,
   no puede tener nota mayor que 5”, como un `CHECK`, y escribir una sentencia que la cumpla y otra
   que no, para comprobarlo con `node:sqlite`.

7. **Pedir, prohibir o hacer imposible.** Para cada regla, ¿la pondrías en las instrucciones del
   agente, en un hook, en una restricción de la base o en los permisos de la conexión? ¿Por qué? Las
   reglas: “no borrar entregas”; “las notas van de 1 a 10”; “usar siempre consultas con parámetros”;
   “no leer los correos de los estudiantes”.

8. **Con un agente.** Te proponemos pedirle a un agente “una función que devuelva las entregas de un
   ejercicio, filtradas por el texto que la persona escriba en un buscador”, sin decirle nada más.
   ¿Usó parámetros? ¿Qué hizo con los caracteres `%` y `_`, que en `LIKE` tienen significado? Falta
   escribir el test que lo muestra.

## Lo que el agente no decide por vos

Qué se guarda, cómo se organiza y qué reglas tiene que cumplir. Un agente arma tablas y consultas en
segundos, y casi siempre funcionan con los datos del ejemplo. Lo que no decide por vos es qué tiene
que ser verdad de los datos para siempre (que toda entrega sea de alguien, que una nota esté entre 1
y 10) y dónde vive esa verdad: en un comentario, en el código de una función o en la base, donde se
cumple aunque el próximo cambio lo escriba otro. Tampoco decide con qué permisos trabaja él mismo.
Darle una conexión que no puede escribir es tuyo.

## Referencias

- **Codd, E. F. (1970).** A Relational Model of Data for Large Shared Data Banks.
  *Communications of the ACM*, 13(6), 377-387. https://doi.org/10.1145/362384.362685
- **IBM (s. f.).** *RAMAC*. IBM Heritage. https://www.ibm.com/history/ramac (la primera
  computadora con un disco de acceso aleatorio; 5 megabytes; antes, los datos se buscaban pasando
  pilas de tarjetas perforadas)
- **Node.js.** *SQLite* (`node:sqlite`). https://nodejs.org/api/sqlite.html
- **SQLite.** *STRICT Tables*. https://www.sqlite.org/stricttables.html
- **SQLite.** *SQLite Foreign Key Support*. https://www.sqlite.org/foreignkeys.html
- **SQLite.** *SQL Language Expressions* (comparaciones con `NULL`, `IS` e `IS NOT`).
  https://www.sqlite.org/lang_expr.html
- **OWASP (2025).** *OWASP Top 10:2025. A05 Injection*. https://owasp.org/Top10/2025/A05_2025-Injection/
- **OWASP.** *SQL Injection Prevention Cheat Sheet*.
  https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html
- **Sawady O'Connor, F. (2026).** “Pedir, prohibir, hacer imposible”. blog.ragnagrok.com.
  https://blog.ragnagrok.com/es/2026-11-03-pedir-prohibir-hacer-imposible

### Imágenes

- IBM 350: “IBM 350 RAMAC disk mechanism.agr.jpg”, Arnold Reinhold, CC BY-SA 3.0 (reducida y sin
  metadatos). https://commons.wikimedia.org/wiki/File:IBM_350_RAMAC_disk_mechanism.agr.jpg
