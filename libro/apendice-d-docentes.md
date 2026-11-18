---
capitulo: 104
titulo: "Apéndice D. Para docentes"
parte: "Apéndices"
bajada: "Cómo usar el libro en una materia: dos planificaciones, los tres momentos en el aula, qué agente y cuándo, cómo evaluar sin perseguir a la IA, cómo escribir ejercicios nuevos con su agente y su juez, y cómo devolver un trabajo cuando parte del código lo escribió otro."
estado: borrador
publicar: true
---

# Apéndice D. Para docentes

Este apéndice es para quien usa el libro como texto de una materia o de un taller. No repite lo que
dicen los capítulos: dice cómo ordenarlos en el tiempo, qué hacer en clase con cada momento, cómo
evaluar y cómo escribir ejercicios nuevos con el mismo formato. Al terminar vas a tener una
planificación posible para un cuatrimestre y otra para un curso corto, una política de uso de IA
que podés explicarle a tu curso el primer día, y ejemplos de consignas y rúbricas para adaptar.

<!-- Pendiente: coordinar este apéndice con la versión para docentes del libro hermano de Fidel
(ver PLAN.md, "Relación con otros proyectos"). El texto no lo nombra. -->

## D.1. Qué supone este apéndice

El libro se puede leer solo, sin cursada. Pero también nació de años de dar clases de introducción
a la programación. Muchas decisiones de este apéndice vienen de ahí: los esqueletos que no se tocan, la evaluación a libro abierto, las
reentregas, y una lista de errores que aparecían cohorte tras cohorte. Lo que cambió es el contexto.
Hoy cualquier estudiante tiene en el bolsillo un agente que resuelve los ejercicios de la Parte II
en segundos.

**La pregunta del docente ya no es cómo evitar que el estudiante use un agente, sino qué tiene que
saber hacer para que usarlo no le haga daño.** La respuesta del libro está en el capítulo 1: para
juzgar hay que haber escrito. Todo lo que sigue es una forma de organizar una materia alrededor de
esa idea.

Se supone que leíste el capítulo 1 (sobre todo la sección 1.5, “Cómo está hecho este libro”), el
capítulo 3 (el taller y el primer contacto con un agente) y el capítulo 12, que es el modelo de lo
que el libro llama revisar un programa ajeno. Si no tenés tiempo para más, conviene leer esos tres
antes de planificar.

## D.2. El libro en un cuatrimestre

La planificación que sigue es para dieciséis semanas, con dos encuentros semanales: uno para
discutir la teoría con predicciones y otro de práctica. Cubre el libro entero, pero no con la misma
profundidad. La Parte II se hace completa y despacio, porque ahí se forma el juicio que el resto del
libro da por sabido. Las Partes VI y VII se recortan si el curso viene lento.

| Semana | Capítulos | Ejercicios | Momento dominante |
|---|---|---|---|
| 1 | 1, 2 (lectura en casa) y 3 | La ejercitación del 3: dejar el taller funcionando y hacer el primer commit | Taller |
| 2 | 4 y 5 | `cap04-valores/*`, `cap05-comandos/*` | A mano |
| 3 | 6 y 7 | `cap06-subtareas/*`, `cap07-parametros/*` | A mano, revisar |
| 4 | 8 y 9 | `cap08-repeticion/*`, `cap09-alternativas/*` | A mano, revisar |
| 5 | 10 y 11 | `cap10-recorridos/*`, `cap11-variables/*` | A mano, revisar |
| 6 | 12 | `cap12-puesta-en-comun/*`, en clase y en grupo | Revisar |
| 7 | Primera evaluación (Parte II) y 13 | `cap13-registros/*` | Evaluación |
| 8 | 14 y 15 | `cap14-variantes/*`, `cap15-listas/*` | Revisar, delegar en papel |
| 9 | 16 y 17 | `cap16-diccionarios/*`, `cap17-modulos/*` | Revisar, delegar en papel |
| 10 | 18 y 19 | `cap18-objetos/*`, `cap19-invariantes/*` | Revisar, delegar en papel |
| 11 | 20 y 21 | `cap20-compilador-como-filtro/*`, `cap21-tests-por-ejemplos/*` | Delegar con agente real |
| 12 | 22 y 23 | `cap22-propiedades/*` y los del 23 | Delegar |
| 13 | Segunda evaluación (Partes III y IV) y 24 | Los del 24 | Evaluación |
| 14 | 25, 26 y comienzo del trabajo integrador (31) | Los del 25 y el 26 | Delegar |
| 15 | 27, 28 y uno de 29 o 30 | Los del 27 y el 28; integrador | Delegar, revisar cambios |
| 16 | 32 y defensas del integrador | — | Defensa oral |

Tres criterios sostienen esa tabla. Primero, **ningún capítulo nuevo la semana de una
evaluación**, salvo uno corto que no se evalúa. Segundo, el capítulo 12 tiene una semana entera
para él solo: es el ensayo general de todo lo que viene, y conviene hacerlo en clase, en grupos,
con el docente circulando. Tercero, el trabajo integrador (el Sokoban del capítulo 31) arranca en la
semana 14 y corre en paralelo con los últimos capítulos de la Parte V, porque es donde esos
capítulos se aplican: el estudiante escribe el núcleo y sus propiedades, el agente escribe la
cáscara, y la revisión del cambio (capítulo 28) se hace sobre lo que el agente entregó.

Si el curso viene lento, lo primero que se recorta es la Parte VI: los capítulos 29 y 30 se pueden
dar como lectura con una sola actividad cada uno. Lo segundo es el capítulo 18, que se puede
reducir a la comparación entre una jerarquía de clases y una unión discriminada. Lo que no conviene
recortar es la Parte II. Un curso que llega a los agentes reales sin haber escrito recorridos a mano
llega a juzgar sin herramientas para hacerlo.

## D.3. Una versión de ocho semanas

Para un taller corto, un curso de extensión o una materia que dedica medio cuatrimestre a
programar, la versión de ocho semanas se queda con el núcleo: la Parte II entera, un vistazo a los
tipos y los tests, y una sola experiencia de delegar con un agente real.

| Semana | Capítulos | Ejercicios |
|---|---|---|
| 1 | 1 y 3 (el 2 como lectura optativa) | Taller funcionando |
| 2 | 4, 5 y 6 | Los `01` de cada capítulo (a mano) y `cap06-subtareas/02-bandera` |
| 3 | 7 y 8 | `cap07-parametros/*`, `cap08-repeticion/01` y `04` |
| 4 | 9 y 10 | `cap09-alternativas/*`, `cap10-recorridos/*` |
| 5 | 11 y 12 | `cap11-variables/01` y `03`, `cap12-puesta-en-comun/*` |
| 6 | Evaluación en papel y 14 | `cap14-variantes/01` y `03` |
| 7 | 20 y 21 | `cap20-compilador-como-filtro/03`, `cap21-tests-por-ejemplos/*` |
| 8 | 23 y defensa de un ejercicio de delegar | Un ejercicio de delegar del 21, hecho con un agente real |

En esta versión se pierden los registros, las listas y las propiedades. Es una pérdida real: sin
ellos, el estudiante conoce los tests pero no sabe todavía qué hacer cuando un test no alcanza. Por
eso la semana 8 cierra con el capítulo 23, que muestra exactamente ese límite. Mejor terminar el
curso sabiendo dónde está la pared que creyendo que no hay ninguna.

Desde la Parte III, los ejercicios de casi todos los capítulos siguen el mismo orden: el `01` es a
mano, el `02` es revisar al agente y el `03` es delegar con filtro. En la Parte II el orden varía:
hay capítulos con dos ejercicios a mano, el 8 tiene cuatro y el 7 empieza en el `02`. El recuadro
que presenta cada ejercicio en el capítulo dice de qué momento es. Si tenés que elegir uno solo por
capítulo, conviene elegir el primero a mano en la Parte II y el `03` desde la Parte IV.

## D.4. Los tres momentos en el aula

El libro le pide al lector que pase cada concepto por tres momentos: escribir a mano, revisar
código presentado como salida de un agente, y delegar en un agente con un filtro escrito antes. En
clase, cada momento pide una dinámica distinta.

### A mano: escalas, no conciertos

Los ejercicios a mano son cortos a propósito. Son como las escalas en un instrumento: nadie las toca
en un concierto, pero sin ellas no hay concierto. En clase conviene hacerlos **en papel primero**,
en silencio y con tiempo medido, y recién después en la computadora, con el juez. El papel obliga a
predecir. La computadora, sola, invita a probar hasta que pase.

Una dinámica que funciona: dos o tres minutos para escribir la solución en papel, otros dos para
comparar con quien está al lado, y recién entonces se corre el juez. Cuando el juez rechaza algo,
la pregunta del docente no es “¿qué te dio?” sino “¿qué predijiste, y en qué te equivocaste?”.

### Revisar al agente: predecir antes de mirar

Los ejercicios de revisar traen un `agent.ts` con un error plausible, puesto a propósito. El valor
del ejercicio está en el orden: **primero se predice, después se corre**. Si el estudiante corre el
juez antes de leer, el ejercicio se convierte en buscar la línea roja, y eso lo hace mejor el
compilador que una persona.

Para el aula, los bloques de predicción de cada capítulo se prestan a la instrucción entre pares:
se proyecta la pregunta, cada uno vota sin hablar, se discute de a dos y se vuelve a votar. En
cursos de computación, esa dinámica bajó de forma consistente la cantidad de estudiantes que
reprueban, comparada con la clase expositiva, en un estudio que cubrió cuatro materias durante diez
años (Porter, Bailey Lee y Simon, 2013). Los distractores de las predicciones del libro salen de
errores reales, así que la votación muestra cuál de esos errores domina en tu curso ese día.

Hay una razón más para este momento. Corregir soluciones ajenas con errores tiene su propia línea de
investigación, la de los ejemplos erróneos, y sus resultados dicen que sirve con condiciones: ayuda
sobre todo cuando ya hay una base, y su efecto aparece más en la evaluación diferida que en la
inmediata (Große y Renkl, 2007; Adams et al., 2014). Las dos condiciones se respetan en el libro: la
Parte II arranca a mano antes de revisar, y los errores sembrados salen de concepciones erróneas
frecuentes, no de descuidos al azar. A los estudiantes este formato a veces les gusta menos que
escribir desde cero. Eso no es una señal de que no funciona.

### Delegar con filtro: el juez va primero

En el tercer momento el estudiante escribe la especificación o el juez, y un agente escribe el
programa. Lo que hay que cuidar en clase es la secuencia. **El juez se escribe y se entrega antes
de ver cualquier programa.** Si el estudiante lee primero el código del agente, escribe casos que
confirman lo que leyó, no casos que lo ponen a prueba.

Hasta la Parte III, el “agente” de los ejercicios de delegar es el `agent.ts` guardado: el
estudiante escribe sus casos en papel y después los corre contra esa implementación. Desde la
Parte IV, el mismo ejercicio se puede hacer con un agente real. Las dos versiones tienen el mismo
juez del libro para comparar, y la primera no le cuesta nada a nadie. Todo ejercicio de delegar
tiene que poder hacerse sin pagar un agente; si un estudiante no tiene acceso a uno, hace la versión
guardada y no pierde nada de lo que se evalúa.

Una dinámica útil para la puesta en común: cada grupo lee en voz alta un caso de su juez que el
juez del libro no tiene, y explica qué error de un agente atraparía. Si no encuentra ninguno, el
caso sobraba. Si encuentra uno que el juez del libro no atrapa, ese caso es mejor que el del libro,
y conviene anotarlo.

## D.5. Qué agente, y cuándo

La política de uso de IA del libro se resume en una frase: **el estudiante empieza juzgando, no
manejando.** La experiencia de trabajar con agentes está desde el primer capítulo, pero durante las
primeras partes el agente es un texto que diseñó el libro, con errores elegidos. Los agentes reales
llegan cuando el estudiante ya puede juzgar lo que hacen.

La evidencia para ese orden es concreta. En un experimento de campo con casi mil estudiantes de
matemática de una escuela secundaria, Bastani y otros compararon tres grupos: uno practicaba con un
asistente basado en GPT-4 sin restricciones, otro con una versión diseñada para no dar las
soluciones, y otro sin asistente. Mientras practicaban, los dos grupos con asistente rindieron
mucho mejor. Cuando se les retiró el acceso, el grupo que había usado la versión sin restricciones
rindió un 17 % menos que el grupo que nunca lo había tenido; la versión con guardas evitó casi todo
ese daño (Bastani et al., 2025). Los autores lo describen como usar la herramienta de muleta. El
estudio es de una sola escuela y una sola materia, y no es de programación. Pero la forma del
resultado es exactamente el riesgo de una materia introductoria: practicar con un agente que
resuelve puede mejorar la práctica y empeorar lo que queda.

El mismo cuerpo de evidencia tiene otra cara. Un tutor de IA diseñado con criterios pedagógicos,
que guía sin resolver, produjo en un curso de física universitaria más aprendizaje que una clase
activa de buena calidad (Kestin et al., 2025). **La diferencia no está en usar IA o no, sino en si
la herramienta hace el trabajo que el estudiante tenía que hacer.**

Con eso, la política por etapa queda así:

| Etapa | Capítulos | Quién escribe el código | Qué hace el estudiante | IA generativa |
|---|---|---|---|---|
| 1. Formar el juicio | 1 a 12 | El estudiante, a mano; el libro, como si fuera un agente | Escribe desde cero la mitad del tiempo; predice, encuentra el error y escribe el caso que lo revela | No, para resolver ejercicios. Sí, como objeto de observación guiada (sección 3.7) |
| 2. Modelar | 13 a 19 | Igual que la etapa 1 | Suma juicios sobre tipos y representación; escribe jueces en papel | No, para resolver. Opcional como tutor que no da soluciones |
| 3. Filtrar | 20 a 24 | Un agente real, sobre ejercicios con juez escrito antes | Escribe el juez o la propiedad, delega, corre el juez, lee el diff | Sí, en los ejercicios de delegar, con registro |
| 4. Trabajar con agentes | 25 a 32 | Agentes reales, en tareas más largas | Especifica, descompone, revisa el cambio y decide qué entra | Sí, como práctica principal |

Tres aclaraciones sobre esa tabla. La primera: “no, para resolver” no es una prohibición que se
pueda controlar en la casa, y no conviene fingir que lo es. Es una recomendación con su razón, que se
explica el primer día, y una forma de evaluar que la vuelve irrelevante (sección D.7). La segunda:
la etapa 3 empieza con agentes reales sobre ejercicios chicos, en los que el juez del libro existe y
el estudiante puede comparar el suyo. No empieza con un proyecto. La tercera: en las etapas 3 y 4,
usar un agente se registra. Se entrega el pedido, el juez escrito antes, y la decisión final con su
razón. Lo que se evalúa es eso, no el código que escribió el agente.

> **Para reflexionar.** Si un estudiante de la etapa 1 resuelve todos los ejercicios con un agente y
> aprueba la evaluación en papel, ¿la política falló? ¿Qué te diría eso de la evaluación?

## D.6. Evaluar: en papel, a libro abierto y en voz alta

La evaluación que propone el libro tiene tres piezas: **evaluaciones en papel**, **a libro
abierto**, y **defensas orales cortas** de los trabajos. Ninguna es nueva. Lo nuevo es la razón para
elegirlas.

### En papel

El papel no es nostalgia. Es el único lugar donde, hoy, el estudiante no tiene un agente al lado. Y
lo que se evalúa en papel es justamente lo que el agente no hace por él: predecir, encontrar el
error, escribir el caso que lo revela, decir qué contrato cumple una subtarea. Un ítem de
evaluación en papel típico tiene esta forma:

> Un agente escribió este procedimiento para el pedido de abajo, y dice que lo probó con el ejemplo
> del pedido. (a) Para la grilla dada, ¿cuál es la grilla final? (b) ¿Cumple el pedido? Si no, ¿qué
> caso de juez (grilla inicial y resultado esperado) lo rechaza? (c) ¿Cómo se corrige cambiando una
> sola línea?

El procedimiento puede ser el de la marca doble del capítulo 7. El agente dejó un hueco para la
dirección de ida, pero escribió la vuelta con un valor fijo:

```ts
export function doubleMark(c: Cursor, color: Color, direction: Direction): void {
  c.put(color);
  c.move(direction);
  c.put(color);
  c.move("west");
}
```

(Es el `agent.ts` de `ejercicios/cap07-parametros/03-doble`, tal cual.) El ejemplo del pedido va
hacia el este, y con el este funciona. Un estudiante que entendió qué promete un parámetro escribe
un caso hacia el norte. Uno que no lo entendió escribe otro caso hacia el este con otro color, y el
agente lo pasa. Las dos respuestas se corrigen en un minuto y dicen mucho.

Otros ítems que funcionan en papel: escribir la precondición de una subtarea dada; decir si un
`while` termina y, si no, para qué grilla se cuelga; escribir los casos de un juez para un contrato
antes de ver ninguna implementación; ordenar las líneas de un procedimiento desordenado, con alguna
línea de más que no va.

### A libro abierto

La evaluación es a libro abierto. Si lo que se
evalúa es juicio, la memoria no es el problema: nadie aprueba porque recordó la sintaxis de un `for`.
Que el libro esté sobre la mesa además baja la ansiedad y saca de la evaluación lo que no importa.
**Si una pregunta se puede contestar copiando del libro, la pregunta está mal hecha.**

### En voz alta

Cada trabajo práctico se defiende. Diez minutos alcanzan, y no hace falta que sea un examen
formal: es una conversación sobre el código del estudiante, con la computadora abierta. Las
preguntas son variantes, distintas para cada uno, y van sobre su propio trabajo:

- “Si cambio esta línea por esta otra, ¿qué caso de tu juez falla?”
- “¿Por qué este ciclo termina? ¿Qué tendría que pasar para que no termine?”
- “Este caso de tu juez, ¿qué error de un agente atrapa?”
- “El agente propuso este cambio. ¿Lo dejarías entrar? ¿Qué mirarías primero?”
- “¿Cómo le agregarías a este procedimiento un parámetro para el color? ¿Qué cambia en el contrato?”

La defensa no busca atrapar a nadie. Busca que el estudiante muestre que tiene la teoría del
programa, en el sentido en que la usa el capítulo 1: que sabe por qué está hecho como está y qué se
puede cambiar sin romperlo. Quien la tiene contesta rápido aunque no recuerde cada línea. Quien no
la tiene no puede contestar aunque recuerde todas.

La defensa tiene un costo, y conviene decirlo: diez minutos por estudiante y por trabajo es mucho
tiempo en un curso grande. Dos formas de bajarlo sin perder lo esencial: defender en grupos de dos
o tres, con preguntas dirigidas a cada integrante, o defender sólo el trabajo integrador y una
muestra al azar de los demás, anunciada desde el principio.

## D.7. Cambiar la tarea en vez de perseguir a la IA

La tentación es detectar qué partes de un trabajo escribió un agente. No funciona. En 2023, OpenAI
retiró su propio clasificador de texto generado por IA por su baja precisión (OpenAI, 2023). Ese
mismo año, un estudio mostró que varios detectores populares marcaban como generados por IA más de
la mitad de un conjunto de ensayos escritos por personas que no tenían el inglés como lengua
materna, mientras clasificaban bien los de hablantes nativos (Liang et al., 2023). Un detector que
falla así no es una herramienta de integridad: es una fuente de acusaciones injustas.

**Lo que se puede hacer es cambiar la tarea hasta que lo que se entrega sea lo que el agente no
puede hacer por el estudiante.** En concreto:

- **Evaluar el juicio, no el producto.** En un ejercicio de revisar, lo que se entrega no es el
  código arreglado: es la predicción, el caso que revela el error y una frase que explica por qué
  el agente se equivocó. Un agente puede producir las tres cosas, pero el estudiante después tiene
  que defenderlas.
- **Pedir el filtro antes que el programa.** En delegar, el juez se entrega primero, con fecha. El
  historial de git (capítulo 3) muestra si el juez existía antes que la implementación.
- **Trabajar sobre lo propio.** Las preguntas de la defensa son sobre el código del estudiante, con
  cambios propuestos en el momento. No hay forma de preparar de antemano la respuesta a “¿qué pasa
  si cambio esta línea?” para todas las líneas.
- **Separar lo formativo de lo que acredita.** Los ejercicios de la casa tienen juez automático y
  sirven para practicar; su nota pesa poco o nada. Lo que acredita es el papel y la defensa. Así,
  quien resuelve todo con un agente en la casa no gana nada en la nota, y se pierde la práctica.

Esto último es lo más importante, y conviene decírselo al curso tal cual. Nadie pierde por usar un
agente en la casa; pierde la práctica que lo iba a preparar para el papel.

## D.8. Rúbricas

Las rúbricas que siguen son ejemplos para adaptar. Tienen tres niveles: **no alcanza**, **alcanza**
y **sobresale**. Lo que las une es que ninguna califica el código que escribió el agente: califican
lo que decidió el estudiante.

### Un ítem de revisar al agente

| Criterio | No alcanza | Alcanza | Sobresale |
|---|---|---|---|
| Predicción | Dibuja la salida que el pedido promete, no la que el código produce | Predice la salida real del código | Predice la salida y señala la línea que la explica |
| Diagnóstico | Dice “está mal” sin decir dónde | Ubica el error y dice qué parte del contrato rompe | Además nombra la concepción errónea (por ejemplo, “dejó fijo lo que tenía que ser un hueco”) |
| Caso que lo revela | No escribe caso, o escribe uno que el agente pasa | Escribe un caso que el agente no pasa | Escribe el caso mínimo: el más chico que lo revela |
| Corrección | Reescribe todo, o cambia el contrato para que coincida con el código | Corrige con un cambio chico y el juez pasa | Corrige y explica qué otros casos habría que agregar al juez |

### Un juez escrito para delegar

| Criterio | No alcanza | Alcanza | Sobresale |
|---|---|---|---|
| Cobertura del contrato | Sólo el ejemplo del pedido, o variantes de él | Un caso por cada promesa del contrato, incluida la falla si hay precondición | Además prueba más de un valor de cada parámetro y los bordes de la grilla |
| Razón de cada caso | No puede decir qué atrapa cada caso | Dice qué error atraparía cada caso | Elimina los casos que no atrapan nada distinto |
| Resultado contra el agente | El juez aprueba al agente con error | El juez rechaza al agente | El juez rechaza al agente y además a una variante con otro error plausible que propone el propio estudiante |

Sobre esta segunda rúbrica hay una regla que viene de la propuesta de la Academy: **si el agente
cumple la especificación del estudiante y el programa igual está mal, la especificación era
insuficiente**, y eso se califica en el estudiante, no en el agente. Es la forma más directa de
enseñar que el juez es responsabilidad de quien delega.

### Una defensa oral

| Criterio | No alcanza | Alcanza | Sobresale |
|---|---|---|---|
| Explica el programa | Lee el código en voz alta, línea por línea | Explica qué hace cada subtarea por su contrato | Explica por qué se dividió así y qué alternativa descartó |
| Responde a un cambio | No puede decir qué pasa si se cambia una línea | Predice el efecto del cambio y qué caso lo detecta | Propone el caso que faltaba para detectarlo |
| Lo que hizo el agente | No sabe distinguir qué escribió y qué aceptó | Distingue qué escribió, qué delegó y por qué aceptó lo delegado | Muestra algo que rechazó del agente y por qué |

## D.9. Escribir ejercicios nuevos

Tarde o temprano vas a querer ejercicios propios: para una evaluación que no esté en el libro, para
un contexto de tu curso, o porque descubriste un error frecuente que el libro no trabaja. Conviene
escribirlos con el mismo formato que los del libro, porque así los chequea la misma herramienta y,
cuando la web los muestre, funcionan igual.

### La carpeta

Cada ejercicio es una carpeta dentro de `ejercicios/`, con el capítulo y un nombre corto:

```text
ejercicios/cap07-parametros/03-doble/
  enunciado.md     el pedido y los pasos, en castellano
  skeleton.ts      el contrato y el hueco que completa el estudiante
  solution.ts      una solución que pasa el juez (no se publica nunca)
  agent.ts         la "respuesta del agente", con un error puesto a propósito
  judge.ts         los casos del juez
  judge.test.ts    el adaptador de tres líneas para correr el juez con vitest
```

**El enunciado** empieza con el título y la línea del capítulo, dice de qué momento es el ejercicio
y trae el pedido como cita, con su precondición y un ejemplo. Después vienen pasos numerados que
fijan el orden: escribir en papel, predecir, sólo después abrir `agent.ts`, sólo después abrir
`judge.ts`. Ese orden es la mitad del ejercicio. Un enunciado que se reduce a “correr el juez y
arreglar lo que falle” desperdicia al agente.

**El esqueleto** tiene el contrato completo en un comentario de documentación (qué hace, qué
precondición tiene, dónde deja el cursor) y un cuerpo con `// to do`. El estudiante lo completa
sin tocar nada más. En la web, el compilador exige que lo exportado conserve la forma del esqueleto:
si el estudiante cambia una firma, el ejercicio no se juzga.

**La solución** es la versión correcta. Sirve para que el chequeo compruebe que el juez se puede
pasar. Nunca se publica en la web; si alguna llega al sitio, el script de publicación se detiene y
borra lo copiado.

**El juez** es una lista de casos con nombre, cada uno con una grilla inicial, la llamada y lo que
tiene que pasar: la grilla final, o una falla. Los nombres de los casos importan, porque es lo que
ve el estudiante cuando uno no pasa. Un buen nombre dice qué promesa del contrato está en juego:
“towards the north: the cursor comes back to the current cell” es mejor que “test 3”. El juez de
la marca doble, por ejemplo, tiene seis casos: el del ejemplo, otro color, tres direcciones
distintas y la falla cuando no hay celda vecina.

**El adaptador** `judge.test.ts` es siempre el mismo: importa el esqueleto y el juez, y convierte
cada caso en un test. Se puede copiar de cualquier ejercicio existente. Para correr un juez:

```sh
pnpm judge ejercicios/cap07-parametros/03-doble
```

### Qué verifica el chequeo

El script `check.sh` del repositorio, entre otras cosas, juzga cada ejercicio dos veces: con la
solución, que tiene que pasar, y con el agente, que **no** tiene que pasar. Las dos condiciones
importan. Que la solución pase dice que el juez es justo. Que el agente falle dice que el ejercicio
enseña lo que promete.

**Un ejercicio de revisar cuyo juez aprueba al agente no es un ejercicio: es una mentira del
libro.** El estudiante busca un error, el juez dice que no hay ninguno, y aprende que el juez
alcanza cuando no alcanzaba. Por eso el chequeo falla si eso pasa. Y por eso conviene correrlo cada
vez que alguien toca un juez: un caso borrado “porque era redundante” puede ser justo el que
atrapaba al agente.

## D.10. Sembrar un error plausible

El `agent.ts` es la pieza más difícil de escribir. Tiene que parecer el trabajo de alguien
competente, con buenos nombres y un comentario seguro, y tener un error que se pueda encontrar con
las herramientas del capítulo. Algunas reglas que salen de los ejercicios del libro:

1. **El error sale de una concepción errónea real**, no de un descuido. Los mejores vienen de la
   lista de dificultades frecuentes (sección D.12) o de errores que viste en tu curso. Un error al
   azar, como un número cambiado, enseña a buscar números cambiados.
2. **El agente pasa el ejemplo del pedido.** Su comentario dice que lo probó con el ejemplo, y es
   verdad. Así el ejercicio enseña que un ejemplo es una muestra. La marca doble funciona hacia el
   este; la limpieza del gráfico del capítulo 12 funciona sobre todo gráfico que dibuje el programa
   del capítulo.
3. **El error rompe el contrato escrito, no una preferencia.** El estudiante tiene que poder señalar
   la frase del contrato que no se cumple. Si el contrato no lo dice, el error no es del agente: es
   del enunciado, y se arregla el contrato.
4. **Un error por agente**, salvo en los capítulos de puesta en común. Dos errores en un ejercicio
   corto hacen que el estudiante encuentre uno, el juez siga fallando y no sepa si su arreglo
   estaba bien.
5. **El error tiene que ser alcanzable con lo que se vio.** En el capítulo 10 tiene sentido un
   agente que se cuelga: busca la primera marca roja hacia el este con un `while`, y adentro del
   ciclo pregunta si se puede mover antes de moverse. Si no hay ninguna roja, llega al borde y se
   queda ahí para siempre, preguntando. En el capítulo 5 ese error no tendría sentido.

Tres errores del libro, como modelo de la variedad que conviene buscar:

| Ejercicio | Qué hace mal el agente | Qué concepción errónea trabaja | Qué caso lo revela |
|---|---|---|---|
| `cap07-parametros/03-doble` | Vuelve siempre hacia el oeste, cualquiera sea la dirección de ida | Dejar fijo lo que tenía que ser un hueco | Cualquier dirección que no sea el este |
| `cap10-recorridos/03-buscar-una-roja` | Si no hay roja hacia el este, se cuelga en lugar de fallar | Creer que preguntar antes de moverse alcanza para terminar | Una fila sin rojas al este |
| `cap12-puesta-en-comun/03-limpiar-el-grafico` | Saca una marca azul por celda en vez de todas (un `if` donde iba un `while`) | Confundir “hay” con “hay una” | Una celda con varias marcas azules |

Los tres tienen algo en común: un juez escrito sólo con ejemplos “reales” los aprueba. Un juez
escrito leyendo el contrato, no. Ese es el aprendizaje que el ejercicio quiere dejar.

Lo mismo vale para las predicciones (los bloques `prediccion`). Los distractores, las opciones
incorrectas, no se inventan para que suenen razonables: se sacan de respuestas equivocadas reales.
Si una opción no la elegiría nadie que esté confundido de una forma concreta, no sirve como
distractor.

> **Actividad.** Te proponemos elegir un error que hayas visto repetirse en tu curso y escribir el
> contrato de un procedimiento en el que ese error sea natural, una solución, un `agent.ts` que
> cometa el error y pase el ejemplo del pedido, y un juez de cuatro a seis casos que lo rechace.
> Después, correr `check.sh` y dárselo a un colega sin decirle cuál es el error.

## D.11. La web y el PDF

El libro tiene una versión web en book.ragnagrok.com y una teoría descargable en PDF, por capítulo
y entera. Los capítulos se escriben en público, marcados como borrador mientras lo son.

En la web, lo interactivo de cada capítulo toma la forma de su momento. Los ejemplos del texto se
editan y se ejecutan en la página, y la grilla se muestra como texto coloreado, el mismo texto que
lee un agente. Los ejercicios traen el esqueleto editable y un botón **Juzgar** que corre, en el
navegador, el mismo juez que corre `check.sh`. Los agentes aparecen escribiéndose en pantalla, y el
estudiante puede juzgarlos y corregirlos ahí mismo. Las predicciones se eligen antes de ver la
respuesta. En la web no hay agentes reales: los agentes son las implementaciones guardadas. Los
ejercicios con agentes reales se hacen en la computadora del estudiante, con el repositorio de
ejercicios.

Para el aula, eso sugiere un reparto. **La web sirve para la práctica corta y para las predicciones
en clase**: no hay que instalar nada. **El repositorio sirve para todo lo que involucra git, la
terminal o un agente real**, que desde la Parte IV es casi todo. Conviene que el taller del capítulo
3 quede funcionando en la primera semana, aunque las primeras semanas se trabaje en la web, para que
la transición no coincida con la llegada de los agentes.

El PDF tiene la teoría completa; lo interactivo aparece en su forma estática, con el código, el
enunciado, la salida guardada y un enlace a la página donde se puede ejecutar. Sirve para leer en
papel, para marcar, y para llevar a la evaluación a libro abierto si el curso lo permite.

Las soluciones de los ejercicios no se publican, ni en la web ni en el repositorio de ejercicios:
un ejercicio con la solución a la vista deja de ser un ejercicio, y más con un agente que lee todo
lo que encuentra en la carpeta. Quien enseña con el libro las puede pedir escribiendo a
consultas@ragnagrok.com, desde una dirección de la institución o con algún dato que permita
comprobar que da clases. Se entregan como acceso a un repositorio privado, igual al de ejercicios
pero con un `solution.ts` en cada carpeta, que conviene no copiar a ningún lugar al que lleguen
estudiantes ni sus agentes.

## D.12. Dificultades frecuentes

La lista que sigue viene de lo que se observa en un primer curso, corrección tras corrección, y de cómo esos mismos errores reaparecen cuando el código lo escribe un agente. Para
cada una, el capítulo donde el libro la trabaja.

**Repetir en lugar de parametrizar.** El estudiante escribe dos o tres procedimientos casi iguales,
que sólo difieren en un color o una cantidad, en lugar de escribir uno con un hueco. O, al revés,
confunde la cantidad de veces que algo se repite con un parámetro, y mezcla las dos ideas. El
capítulo 7 trabaja la diferencia entre repetir y parametrizar, y la marca doble trabaja su versión de
agente: un hueco a la ida y un valor fijo a la vuelta. En la era de los agentes esto empeora,
porque copiar es gratis. Un agente que repite código no se cansa, y el día que hay que cambiarlo
cambia siete copias de ocho.

**Modificar el código provisto.** El esqueleto de un ejercicio no se toca, salvo en el hueco. Muchos
estudiantes lo cambiaban igual: renombraban una función, cambiaban el orden de los parámetros,
“mejoraban” algo que no les tocaba. El resultado no se podía corregir con el mismo criterio que el
resto. Con agentes, la misma dificultad tiene una forma más seria: el agente modifica el juez para
que pase (sección 3.7; el capítulo 28 lo muestra en un diff real). En la web, el compilador ya
rechaza un esqueleto con otra forma. En el repositorio, lo que lo revela es leer el diff entero.

**No reutilizar lo que ya está.** El enunciado da subtareas escritas y el estudiante las vuelve a
escribir, a veces mal, en lugar de usarlas. O escribe un recorrido entero, con índices y una
variable, para una pregunta que el lenguaje ya contesta en una línea (el capítulo 15 tiene un
ejemplo con la pregunta de si una posición está en una lista). Los agentes tienen la misma
costumbre: resuelven de nuevo lo que el repositorio ya resolvía, con otro nombre. La pregunta de
revisión es siempre la misma: “¿esto ya existía?”.

**Entregar sin ejecutar.** Antes era literal: el programa llegaba sin haberse corrido nunca, y a
veces ni siquiera compilaba. Hoy tiene una forma nueva: entregar sin juzgar, confiando en el “lo
probé” del agente. El capítulo 3 es explícito: la evidencia es un diff que leíste y un juez que
corriste vos. En la defensa, una pregunta lo hace visible enseguida: “¿qué te dijo el juez la
primera vez que lo corriste?”.

A esas cuatro, la experiencia con agentes les suma dos:

**Escribir el juez después de leer el código.** El juez queda anclado en lo que el código hace, no
en lo que el contrato dice, y aprueba al agente con error. Por eso la secuencia de los ejercicios
de delegar es rígida, y por eso conviene pedir el juez con fecha antes que el programa.

**Confundir “pasa el juez” con “está bien”.** Un juez de ejemplos es una muestra. El capítulo 23
trabaja este límite de frente, pero el problema aparece mucho antes, en cada ejercicio de delegar.
Una pregunta útil para toda la materia, y no sólo para ese capítulo: “¿qué programa incorrecto
pasaría este juez?”.

## D.13. Cómo devolver un trabajo de la era de los agentes

Devolver un trabajo en el que parte del código lo escribió un agente pide un cambio de foco. No
tiene sentido corregir el estilo de un código que el estudiante no escribió. **Lo que se devuelve es
sobre el juicio: lo que el estudiante vio, lo que no vio y qué le habría permitido verlo.**

Una devolución útil tiene tres partes, en este orden:

1. **El error que no se vio**, dicho con precisión: qué línea, qué parte del contrato rompe.
2. **El caso que lo habría revelado**: la grilla más chica que hace fallar al programa. Es la parte
   más valiosa, porque el estudiante la puede agregar a su juez y correrla.
3. **La pregunta que faltó hacerse**: “¿probaste más de un valor de cada parámetro?”, “¿qué pasa si
   no hay ninguna?”, “¿quién escribió este caso del juez?”. Es lo que el estudiante se lleva al
   próximo ejercicio.

Cuando el error viene de una concepción errónea, conviene nombrarla y refutarla, no sólo mostrar la
versión correcta. Los textos que nombran una idea equivocada y explican por qué lo es tienen un
efecto medible sobre la comprensión, mayor que el de presentar sólo la explicación correcta
(Schroeder y Kucera, 2022). “Dejaste fijo lo que tenía que ser un hueco: un parámetro promete que el
procedimiento funciona con cualquier valor de su tipo, y vos probaste uno solo” es mejor devolución
que “faltaba usar `opposite`”.

Dos prácticas que vale la pena conservar. La primera es la **reentrega**: un
trabajo con errores vuelve con la devolución y se entrega de nuevo, y la segunda versión es la que
cuenta. Con agentes es más importante que antes, porque el error más común no es de código sino de
juez, y un juez se mejora agregándole el caso que faltaba. La segunda es la **revisión entre
pares con rúbrica**: que un estudiante revise el cambio de otro, con la misma lista del capítulo
28, es la práctica más parecida a lo que va a hacer en un equipo.

Por último, una advertencia. Un agente también puede escribir devoluciones, y lo hace rápido. Sirve
para una primera pasada sobre muchos trabajos. Pero la devolución de un juicio es un juicio, y vale
para ella todo lo que este libro dice sobre el código: alguien tiene que leerla, decidir si es
correcta y hacerse cargo.

## Lo que el agente no decide por vos

Qué se evalúa. Un agente puede escribir los ejercicios, las soluciones, los jueces, las
devoluciones y hasta este apéndice. Lo que no puede decidir es qué tiene que saber hacer una persona
al terminar tu materia, ni en qué momento está lista para delegar. Esas dos decisiones definen la
política de uso de IA, la planificación y la evaluación. Si las tomás vos, la herramienta se acomoda.
Si no las toma nadie, las toma la herramienta, y lo que se aprende es a usarla.

## Referencias

- **Adams, D. M., McLaren, B. M., Durkin, K., Mayer, R. E., Rittle-Johnson, B., Isotani, S. y
  van Velsen, M. (2014).** “Using erroneous examples to improve mathematics learning with a
  web-based tutoring system”. *Computers in Human Behavior*, 36, 401-411.
- **Bastani, H., Bastani, O., Sungu, A., Ge, H., Kabakcı, Ö. y Mariman, R. (2025).** “Generative AI
  without guardrails can harm learning: Evidence from high school mathematics”. *Proceedings of the
  National Academy of Sciences*, 122(26), e2422633122. https://doi.org/10.1073/pnas.2422633122
  (versión preliminar: https://papers.ssrn.com/abstract=4895486).
- **Große, C. S. y Renkl, A. (2007).** “Finding and fixing errors in worked examples: Can this
  foster learning outcomes?”. *Learning and Instruction*, 17(6), 612-634.
  https://doi.org/10.1016/j.learninstruc.2007.09.008
- **Kestin, G., Miller, K., Klales, A., Milbourne, T. y Ponti, G. (2025).** “AI tutoring
  outperforms in-class active learning: an RCT introducing a novel research-based design in an
  authentic educational setting”. *Scientific Reports*, 15, 17458.
  https://doi.org/10.1038/s41598-025-97652-6
- **Liang, W., Yuksekgonul, M., Mao, Y., Wu, E. y Zou, J. (2023).** “GPT detectors are biased
  against non-native English writers”. *Patterns*, 4(7), 100779.
  https://doi.org/10.1016/j.patter.2023.100779
- **OpenAI (2023).** “New AI classifier for indicating AI-written text”. Nota agregada el 20 de
  julio de 2023: el clasificador dejó de estar disponible por su baja precisión.
  https://openai.com/index/new-ai-classifier-for-indicating-ai-written-text/
- **Porter, L., Bailey Lee, C. y Simon, B. (2013).** “Halving fail rates using peer instruction: a
  study of four computer science courses”. *Proceedings of the 44th ACM Technical Symposium on
  Computer Science Education (SIGCSE '13)*, 177-182.
- **Ragnagrok (2026).** *Ragnagrok Academy: propuesta de carrera*, secciones “Uso de IA por nivel” y
  “Evaluación y trabajos finales”. Documento interno.
- **Schroeder, N. L. y Kucera, A. C. (2022).** “Refutation text facilitates learning: A
  meta-analysis of between-subjects experiments”. *Educational Psychology Review*, 34, 957-987.
  https://doi.org/10.1007/s10648-021-09656-z
