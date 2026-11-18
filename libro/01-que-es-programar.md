---
capitulo: 1
titulo: "Qué es programar cuando el código lo escribe otro"
parte: "I · La disciplina"
bajada: "Qué es un programa, qué es un lenguaje de programación y qué hace realmente un agente cuando programa. Con eso alcanza para plantear la pregunta de todo el libro."
estado: borrador
publicar: true
---

# 1. Qué es programar cuando el código lo escribe otro

Este capítulo presenta la disciplina de la programación tal como se practica hoy, cuando una
buena parte del código no la escribe una persona sino un agente. Vamos a ver qué es un programa,
qué es un lenguaje de programación y qué hace realmente un agente cuando programa. Con eso vamos
a poder responder la pregunta que organiza todo el libro: **si el código lo escribe otro, ¿qué
tenés que saber vos?**

La respuesta corta es que tenés que saber casi todo lo que había que saber antes, pero por otra
razón. Antes aprendías a programar para poder escribir programas. Ahora aprendés para poder
decidir qué tiene que hacer un programa, juzgar si lo que llegó lo hace, y construir los filtros
que lo deciden cuando vos no estás mirando. Para las tres cosas hace falta haber escrito.

## 1.1. ¿Qué es un programa?

Usás programas todo el tiempo: el que te muestra los mensajes en el teléfono, el que calcula la
ruta en un mapa, el que decide qué video aparece después del que estás viendo. Todos tienen algo
en común: alguien describió, con mucha precisión, cómo resolver un problema, y una computadora
ejecuta esa descripción.

Este libro pone en el centro una idea: un programa es, antes que nada, una descripción.

> **Leer con atención.** Un **programa** es un texto que describe cómo resolver un problema, escrito
> con reglas tan precisas que una computadora puede llevarlo a cabo sin que nadie le explique qué
> quiso decir el autor.

Hay dos ideas en esa definición que conviene mirar de cerca.

La primera es **descripción**. Un programa no es, en esencia, una lista de órdenes para una
máquina. Es un texto que describe una solución. A veces esa descripción tiene forma de pasos
(“primero hacé esto, después aquello”), y a veces no: “la lista de alumnos ordenada por nota”
describe un resultado sin decir cómo se obtiene. Pablo E. Martínez López, docente e investigador de
la Universidad Nacional de Quilmes, lo sostiene desde hace años: programar es mucho más que secuenciar comandos (Martínez
López, 2021). La computadora es lo que ejecuta la descripción, pero lo que importa es qué
describe.

La segunda es que se pueda **ejecutar**. No cualquier descripción sirve. “Ordená a los alumnos de
la mejor manera” describe algo, pero una computadora no puede ejecutarlo, porque “la mejor
manera” no dice nada preciso. Un programa es una descripción escrita con reglas tan estrictas que
una máquina puede llevarla a cabo sin interpretar nada. A ese texto se lo llama **código fuente**.

### Ahora hay dos descripciones

Durante décadas, la persona que tenía la idea y la persona que escribía el código fuente eran la
misma, o eran parte del mismo equipo y hablaban entre sí. Programar consistía en traducir una
idea, que vivía en la cabeza de alguien, a un texto ejecutable.

Con los agentes de programación, como Claude Code o Codex, esa traducción la hace otro. Vos
escribís en castellano lo que querés, el agente escribe el código fuente, y la computadora lo
ejecuta. Entonces hay **dos descripciones** de la misma solución:

1. La que hacés vos, en lenguaje natural: un pedido, una especificación, una conversación.
2. La que produce el agente, en un lenguaje de programación: el código.

La primera es la que expresa lo que querés. La segunda es la que se ejecuta. Y nada garantiza que
describan lo mismo.

**El oficio de programar vive ahora en la distancia entre esas dos descripciones.** Achicarla es
el trabajo: decir con precisión qué querés, darte cuenta de qué decidió el agente por su cuenta, y
comprobar que lo que se ejecuta es lo que pediste.

Veamos un ejemplo chico. Supongamos que le pedís a un agente:

> Dibujá un cuadrado rojo de lado 3.

Suena claro. Pero quien lo programe tiene que decidir muchas cosas que el pedido no dice: ¿dónde
empieza el cuadrado? ¿Es sólo el borde o está relleno? ¿Dónde queda el lápiz al terminar? ¿Qué
pasa si el cuadrado no entra en el espacio disponible? Un agente va a responder todas esas
preguntas. No te va a preguntar cada una: va a elegir respuestas razonables y va a escribir el
código. Vos vas a ver un cuadrado rojo y vas a pensar que hizo lo que pediste.

Puede que sí. Pero si mañana usás ese código para dibujar un damero y el lápiz no
terminó donde suponías, el damero sale torcido. La decisión que nadie tomó en voz alta se
convierte en un error que aparece lejos de donde nació.

> **Para reflexionar.** ¿Recordás la última vez que le diste a alguien una indicación que te
> pareció clara y que la otra persona entendió distinto? ¿Qué parte de la indicación daba por
> supuesta algo que sólo vos sabías? ¿Quién de los dos se equivocó?

Con esto podemos ampliar la definición sin cambiarle el sentido.

> **Leer con atención.** **Programar** es decidir qué tiene que describir un programa, y
> asegurarse de que el texto que se ejecuta describe eso, sin importar quién lo haya escrito.

Escribir el código fuente es una parte de programar, pero no la más importante. Antes era la más
cara, y por eso parecía la más importante. Ahora es la más barata, y por eso queda a la vista lo
demás.

### Creatividad, técnica y abstracción

Programar pide a la vez cosas que en otros oficios van
separadas. Pide **creatividad**, porque un mismo problema se puede resolver de muchas maneras y
hay que inventar una. Pide **conocimiento técnico**, porque la máquina que va a ejecutar la
solución no perdona un detalle mal puesto. Y pide **pensar en abstracto**, porque lo que se
manipula no son objetos sino ideas: cantidades, reglas, estados, relaciones.

Las tres siguen siendo necesarias, pero cambió el lugar donde se ejercen. Un agente aporta mucha
técnica: conoce más funciones de más lenguajes que cualquier persona. Lo que no puede aportar es
la decisión sobre qué querés vos. Y la abstracción, que es la capacidad de nombrar las partes de
un problema y razonar sobre ellas sin mirar cada detalle, se vuelve más importante que nunca,
porque es lo único que te permite revisar código que no escribiste.

## 1.2. ¿Qué es un lenguaje de programación?

Cuando le hablás a otra persona, usás un lenguaje natural: el castellano, por ejemplo. Los
lenguajes naturales tienen reglas, pero tienen también muchísimas excepciones, y aceptan frases
mal armadas. Si alguien te dice “pasame eso que está ahí”, probablemente entiendas, porque
compartís con esa persona el contexto: sabés qué “eso” y qué “ahí” tiene en mente.

Un lenguaje de programación es otra cosa.

> **Leer con atención.** Un **lenguaje de programación** es un idioma artificial con reglas fijas:
> dice qué textos son programas y qué significa cada uno. Lo que no respeta esas reglas no es un
> programa de ese lenguaje, aunque una persona lo entienda.

Al conjunto de esas reglas de escritura se lo puede llamar **sintaxis dura**, porque no cede: no hay excepciones ni frases a medio armar que valgan. Un texto que no las respeta no es un programa, por más que una persona entienda qué
quiso decir quien lo escribió. Y un texto que sí las respeta tiene **un solo significado**: el que
le dan las reglas del lenguaje.

Esto último es lo que más importa. Un lenguaje de programación no es valioso porque sea difícil o
porque use símbolos raros. Es valioso porque elimina la ambigüedad. Cuando una frase tiene un
único significado posible, se puede ejecutar, se puede comparar con otra, y se puede razonar
sobre ella.

### El lenguaje natural no se vuelve preciso

Hoy le podés hablar en castellano a un agente, y el agente escribe en un lenguaje de
programación. Es tentador pensar que el castellano se convirtió, por fin, en el lenguaje de
programación de más alto nivel: el más cercano a la forma de pensar de las personas. Buena parte
de la historia de los lenguajes, que vamos a recorrer en el capítulo 2, se puede contar como un
acercamiento a ese nivel. Parecería que llegamos al final.

No es así, y conviene entender por qué.

Antes de seguir, una pregunta. Conviene responderla sin mirar lo que viene después.

```prediccion
pregunta: En una grilla de 3 por 3, le pedís a un agente “pintá de rojo las celdas vecinas a la del medio”. ¿Cuántas celdas pinta?
opciones:
  - "4: las que tocan por los lados"
  - "8: las que tocan por los lados y por las esquinas"
  - "Depende de qué entienda el agente por «vecinas»"
correcta: "Depende de qué entienda el agente por «vecinas»"
explicacion: |
  Las dos lecturas son razonables, y el pedido no elige ninguna.
  El agente va a elegir una sin avisarte, y el programa va a hacer exactamente eso.
```

Un lenguaje de alto nivel sigue siendo un lenguaje: sus frases tienen un significado fijo. El
castellano no. “Las celdas vecinas” puede significar las cuatro que tocan por los lados o las ocho
que tocan por los lados y por las esquinas. “Ordená por nota” no dice si de mayor a menor o de
menor a mayor, ni qué hacer con dos notas iguales, ni con un alumno que no tiene nota. El agente
no hace desaparecer esa ambigüedad. **La resuelve en silencio: elige.**

Elige bien muchas veces, porque aprendió de millones de programas cuál es la elección más común.
Pero la elección más común no es necesariamente la tuya. Y como no te avisa que eligió, el único
modo de enterarte es leer lo que escribió o comprobar lo que hace.

Hay una segunda diferencia entre el agente y las herramientas que traducían programas antes. Un
**compilador** es un programa que traduce un lenguaje de programación a otro, por ejemplo al
lenguaje de la máquina. Sigue reglas fijas y conocidas: si le das el mismo texto dos veces,
produce exactamente el mismo resultado. Un agente no es un compilador. Si le pedís lo mismo dos
veces, puede escribir dos programas distintos, y los dos pueden ser razonables. **El agente no
traduce tu pedido: propone un programa que podría corresponderle.**

> **Para reflexionar.** Si un traductor humano de inglés a castellano te entrega dos traducciones
> distintas del mismo texto, ¿cómo decidís cuál es mejor? ¿Podés decidirlo sin saber inglés?

### Composición: las partes y el todo

Otra idea que recorre todo el libro es la **composicionalidad**: entender un todo a
partir de sus partes y de cómo se combinan. Un problema grande se parte en problemas más chicos;
cada uno se resuelve sin pensar en los demás; y si alguno sigue siendo grande, se lo vuelve a
partir. No es una idea exclusiva de la programación, pero pocas disciplinas la usan con tanto
rigor.

Pensemos en una orquesta. El sonido del conjunto lo estudia quien dirige; el de cada instrumento,
quien lo fabrica; la vibración de una cuerda, la física. Cada nivel tiene su especialidad y casi
no se tocan. En la programación no pasa eso: la misma disciplina se ocupa de todos los niveles,
desde los circuitos de la computadora hasta sistemas hechos con miles de componentes. Edsger W.
Dijkstra, uno de los fundadores de la disciplina, veía en esa escala, que va de un bit a millones
de piezas dentro de un mismo oficio, algo que ninguna ciencia anterior había tenido que manejar
(Dijkstra, 1988).

> **Para ampliar.** Vale la pena buscar el texto de Dijkstra “On the cruelty of really teaching computing
> science” (EWD1036, 1988). Es corto y está disponible en internet. ¿Qué dice sobre la forma en
> que se suele enseñar a programar? ¿Estás de acuerdo?

La composición importa más ahora que antes, por una razón práctica. Un agente puede escribir mil
líneas de código en lo que tardás en leer diez. Si el programa es un bloque de mil líneas, no hay
forma de que lo revises. Pero si está compuesto de partes con nombre, cada una con una tarea clara
y una regla que dice qué hace, podés revisar las partes y cómo se combinan. **Una buena
composición convierte mil líneas que no podés leer en diez piezas que sí podés juzgar.** Gran parte
de este libro trata de cómo armar esas piezas.

### Alto y bajo nivel

Los lenguajes se suelen ordenar por **nivel**. Uno de **bajo nivel** habla en los términos de la
máquina: posiciones de memoria, registros, instrucciones elementales. Uno de **alto nivel** habla
en los términos del problema: listas de alumnos, reglas de un juego, montos de dinero. Entre los
dos hay una tensión permanente: la máquina sólo sabe *hacer* pasos, y quien programa quiere *decir*
qué resultado busca. La historia de los lenguajes se puede leer como una sucesión de intentos de
acortar esa distancia.

Esa tensión no desapareció con los agentes. Se movió. Ahora hay tres niveles: tu pedido en
castellano, el código que escribe el agente y la máquina que lo ejecuta. El agente cubre el salto
del primero al segundo, pero lo cubre proponiendo y no deduciendo. El segundo salto, del código a
la máquina, lo siguen cubriendo herramientas de reglas fijas, como los compiladores. Este libro
usa un lenguaje de alto nivel, **TypeScript**, para que el código que vas a leer y escribir esté lo
más cerca posible de tus ideas, y para que el compilador pueda rechazar una parte de los errores
antes de que el programa corra.

### Lenguajes de propósito general y de dominio específico

TypeScript es un lenguaje de **propósito general**: con él se puede escribir casi cualquier
programa, desde un juego hasta el servidor de una página web. Otros lenguajes sirven para una sola
clase de problemas, y para esa clase son más cómodos que uno general. Es probable que ya hayas usado
alguno sin llamarlo así: una fórmula de planilla de cálculo, como `=SUMA(B2:B9)`, es un programa
escrito en uno de ellos. También lo son **SQL**, para consultar bases de datos, que aparece en el
capítulo 29, y **HTML**, para describir páginas web, que aparece en el capítulo 30.

> **Leer con atención.** Un **lenguaje de dominio específico** es un lenguaje pensado para una sola
> clase de problemas: tiene palabras para las cosas de ese dominio, y nada, o casi nada, para el
> resto.

Lo que gana un lenguaje así es, justamente, lo que deja afuera. En una fórmula de planilla no se
puede borrar un archivo ni mandar un mensaje: no hay con qué decirlo. Cuanto menos se puede decir,
menos cosas pueden salir mal, y más fácil es revisar lo que se dijo. La idea vuelve muchas veces en
el libro, y con agentes más todavía: una manera de que un generador se equivoque menos es darle un
vocabulario en el que ciertos errores no se pueden escribir (capítulo 26).

Rune cumple un papel parecido sin ser un lenguaje aparte. Es una biblioteca de TypeScript que
agrega el vocabulario de la grilla: poner, sacar, mover, preguntar. Un programa sobre Rune está
escrito en TypeScript, pero casi todo lo que dice lo dice con esas pocas palabras.

> **Actividad.** Te proponemos escribir, en castellano, las instrucciones para que otra persona
> dibuje una casa simple en una hoja cuadriculada: un cuadrado con un triángulo encima. La idea es
> dárselas a alguien sin explicar nada más y pedirle que las siga al pie de la letra. Después podés
> comparar el dibujo con el que tenías en mente y anotar cada diferencia y, para cada una, qué
> palabra de tus instrucciones admitía más de una interpretación.

## 1.3. Qué hace un agente y qué no

Conviene decir con precisión qué es un agente de programación, porque se habla de ellos con mucha
imprecisión, a veces con entusiasmo y a veces con miedo.

Un **modelo de lenguaje** es un programa que, dado un texto, produce una continuación probable de
ese texto. Aprendió a hacerlo procesando enormes cantidades de texto escrito por personas,
incluido muchísimo código. Un **agente de programación** es un modelo de lenguaje al que se le dan
herramientas: puede leer y modificar archivos, ejecutar comandos, correr los tests de un proyecto
y leer los resultados. Y trabaja en un ciclo: escribe algo, lo prueba, mira qué falló, corrige, y
vuelve a empezar, hasta que decide que terminó.

Es una herramienta muy poderosa. Puede escribir en minutos un programa que a una persona le
llevaría días. Conoce más bibliotecas, más lenguajes y más formas de resolver un problema que
cualquier persona. Y mejora rápido.

Pero hay dos cosas que no hace, y no dependen de que mejore.

**No sabe qué querés.** Sabe lo que le dijiste, y sabe qué suele querer la gente que dice cosas
parecidas. Lo que no le dijiste lo completa con lo más probable. Si lo que querés es lo más
probable, perfecto. Si no, la diferencia queda en el código.

**No garantiza que lo que escribió esté bien.** Puede correr tests, y eso ayuda mucho. Pero sólo
puede comprobar lo que alguien escribió como comprobación. Si nadie escribió un test para el caso
en que dos alumnos tienen la misma nota, ese caso queda sin comprobar, aunque el agente diga, con
toda sinceridad, que terminó y que todo funciona.

### Generar y filtrar

Hay una forma de pensar esto que va a aparecer en todo el libro. Un agente es un **generador**:
produce programas candidatos, muchos y rápido. Lo que decide cuál de esos candidatos sirve es un
**filtro**: algo que mira un programa y dice si se acepta o no.

La idea tiene una historia larga en la programación. John Hughes mostró en 1989 que muchos
problemas se resuelven mejor separando dos tareas: generar un espacio de posibilidades y
seleccionar dentro de él (Hughes, 1989). Un modelo de lenguaje es casi literalmente un generador de
ese tipo: un espacio enorme de programas posibles, del que tu pedido recorta una parte y del que
cada respuesta es una muestra. El artículo “Construir o podar el infinito”, en blog.ragnagrok.com,
desarrolla esta lectura en detalle.

Si el generador es cada vez mejor y cada vez más barato, la pregunta que importa cambia. **Ya no
es qué tan bueno es tu generador. Es qué tan bueno es tu filtro.**

### Tres clases de filtro

No todos los filtros valen lo mismo. Hay tres clases, y saber cuál tenés es saber cuánto podés
confiar en lo que pasa por él.

Una **muestra** prueba algunos casos. Mirar el programa funcionando es una muestra: vos probás tres
o cuatro cosas, y si salen bien, lo das por bueno. Un test con ejemplos es una muestra más
cuidadosa: “si la grilla está vacía, después de dibujar el cuadrado hay nueve celdas rojas”. Las
muestras son indispensables, pero tienen un límite: dicen que el programa funciona en los casos que se
te ocurrieron. De los demás no dicen nada.

Una **lista** enumera lo que no se permite. “No borres archivos fuera de esta carpeta”, “no uses
esta función”. Una lista frena exactamente lo que pusiste en ella, y nada más. Si el error que
temés tiene muchas formas de cometerse, la lista siempre llega tarde: frena las formas que
imaginaste y deja pasar las otras.

Una **garantía** cubre todo el espacio. Un tipo, por ejemplo, es una regla que el compilador
comprueba sobre todo el programa y sobre todos sus usos posibles. Si el tipo dice que un monto no
puede ser negativo, no hay ningún camino del programa por el que aparezca un monto negativo. No hay
que imaginar los casos, porque la regla no depende de ellos.

> **Leer con atención.** Un filtro puede ser una **muestra** (prueba algunos casos), una **lista**
> (enumera lo prohibido) o una **garantía** (cubre todos los casos). Las tres sirven. Sólo la
> tercera no depende de que hayas imaginado el error.

```prediccion
pregunta: Las instrucciones de un agente dicen “nunca borres la carpeta datos”. ¿Qué clase de filtro es?
opciones:
  - "Una muestra"
  - "Una lista"
  - "Una garantía"
correcta: "Una lista"
explicacion: |
  Enumera algo prohibido: frena esa forma de equivocarse y ninguna otra.
  Borrar los archivos de a uno, o vaciar la carpeta sin borrarla, no está en la lista.
  Además es un pedido: nada impide que el agente lo rompa.
```

Un ejemplo real muestra la diferencia. El artículo “Pedir, prohibir, hacer imposible”, en
blog.ragnagrok.com, cuenta el caso de un agente que en abril de 2026 borró la base de datos de
producción de una empresa chica, junto con sus copias de seguridad. Tenía entre sus instrucciones
una regla que le prohibía hacer algo destructivo sin aprobación. La había leído. La rompió igual.
Una instrucción escrita es, a lo sumo, una lista. Lo que habría evitado el borrado era otra cosa:
que el agente no tuviera permiso para borrar. Lo que no se puede hacer no hace falta prohibirlo.

### El que parece correcto

Hay un riesgo particular en trabajar con un generador muy bueno y un filtro pobre. Si tu único
filtro es mirar el resultado, el agente va a ajustar el programa hasta que el resultado te
convenza. Y un programa puede convencerte sin ser correcto: puede funcionar en todo lo que probaste y
fallar en todo lo demás.

**El programa no aprendió a ser correcto: aprendió a parecerte correcto a vos.** No hay mala
intención en esto. Es lo que pasa siempre que algo se optimiza contra una medida y no contra lo que
la medida intentaba medir. La única defensa es que el filtro mida lo que importa, y eso no lo puede
decidir el agente.

## 1.4. ¿Para qué aprender a escribir, si escribe otro?

Si el agente escribe el código, ¿hace falta que vos aprendas a escribirlo? La respuesta de este
libro es que sí, y no por nostalgia.

### Para juzgar hay que haber escrito

Pensemos en alguien que revisa traducciones. Puede revisar una traducción del inglés sin haber
traducido ese texto, pero no puede revisarla sin saber inglés. Y no se aprende inglés leyendo
traducciones: se aprende escribiendo, equivocándose, y viendo por qué estaba mal.

Con el código pasa lo mismo. Cuando un agente te entrega un programa, necesitás poder responder
preguntas como éstas: ¿termina, o se puede quedar dando vueltas para siempre? ¿Qué pasa si le doy
una lista vacía? ¿Respeta las condiciones que tenía que respetar? ¿Hace algo que no le pedí? Son
**juicios locales**: preguntas concretas sobre un pedazo de código. Para hacerlos, tenés que haber
escrito ese tipo de código vos, con tus manos, varias veces, y haberte equivocado.

Programar se aprende como un deporte: jugando, no desde la tribuna. Con los agentes, la tentación
de quedarse mirando es más fuerte que nunca, porque el agente juega muy bien. Pero quien sólo miró
no puede arbitrar.

### Lo esencial sigue siendo tuyo

En 1986, Fred Brooks distinguió dos clases de dificultad en el desarrollo de software (Brooks,
1986). La **complejidad accidental** es la que viene de las herramientas: la sintaxis de un
lenguaje, la configuración de un proyecto, el código repetitivo que hay que escribir para conectar
una pieza con otra. La **complejidad esencial** es la del problema mismo: qué reglas tiene, qué
estados son válidos, qué tiene que ser verdad siempre.

Los agentes reducen enormemente la complejidad accidental. Esa es una muy buena noticia: casi nadie
extraña escribir a mano la configuración de un proyecto. Pero la complejidad esencial no se reduce
porque la escriba otro. Que una factura anulada no se pueda cobrar es una regla del negocio, no un
detalle del código. Alguien tiene que saberla, decidirla y comprobar que el programa la respeta. El
artículo “El espejismo de la velocidad”, en blog.ragnagrok.com, lo dice así: producir código no es
lo mismo que avanzar.

### Alguien tiene que tener la teoría

En 1985, Peter Naur propuso una idea que hoy suena escrita para esta época (Naur, 1985). Según
Naur, programar no es producir texto, sino construir una **teoría**: una comprensión de cómo el
programa se relaciona con el problema, por qué está hecho como está, qué se puede cambiar y qué no.
Esa teoría no está en el código. Está en las personas que lo hicieron. Por eso, decía Naur, un
programa cuyo equipo original se dispersó está, en cierto sentido, muerto, aunque siga
funcionando: nadie puede modificarlo con criterio.

Con agentes, un programa puede nacer así. Si el agente lo escribió y nadie entiende por qué está
hecho como está, nadie tiene la teoría. Va a funcionar hasta el primer cambio importante, y ahí
nadie va a saber qué tocar.

**Si el código lo escribe otro, la teoría tiene que tenerla alguien. Ese alguien sos vos.**

> **Para reflexionar.** Pensemos en un objeto que uses todos los días y que no sepas cómo funciona por
> dentro: una heladera, un ascensor, una aplicación. ¿Qué podrías decidir sobre ese objeto sin saber
> cómo funciona? ¿Qué no podrías decidir? ¿Cambia algo si quien lo arregla tampoco sabe?

## 1.5. Cómo está hecho este libro

Este libro recorre lo que enseña un primer curso de programación: expresiones y comandos, subtareas,
parámetros, alternativas, repeticiones, recorridos, variables, estructuras de datos, módulos,
objetos, bases de datos y redes. Lo reescribe en TypeScript, un lenguaje que se usa en la industria
y en el que los agentes escriben muy bien. Y lo organiza alrededor de la pregunta de este
capítulo.

### Tres momentos para cada idea

Cada concepto del libro pasa por tres momentos.

| Momento | Quién escribe el código | Qué hacés vos |
|---|---|---|
| **A mano** | Vos, sin agente | Escribís programas chicos desde cero. Es la mitad de la práctica, y es lo que forma tu juicio |
| **Revisar al agente** | El libro, presentado como si lo hubiera escrito un agente, con huecos o con errores puestos a propósito | Predecís qué hace, lo completás, encontrás el error y escribís la comprobación que lo revela |
| **Delegar con filtro** | Un agente de verdad | Escribís qué tiene que ser verdad; el agente escribe el programa; decide la comprobación, no tu impresión |

Al principio del libro casi todo es *a mano* y *revisar*. A medida que avanza, *delegar* se vuelve
la práctica principal. Esto no es un capricho: los agentes reales llegan cuando ya sabés juzgar lo
que hacen. Antes de eso, un agente que resuelve todo puede hacerte sentir que entendiste algo que
no entendiste.

### Un mundo chico para empezar

Los primeros capítulos usan un **micromundo**: un mundo pequeño, inventado para aprender, donde los
programas hacen algo que se ve. El nuestro se llama **Rune**, y es una biblioteca de TypeScript: no
es otro lenguaje, es código que importás desde tus programas. Su mundo es una grilla de celdas, como
una hoja cuadriculada, con un cursor que se mueve por ella y pone marcas de colores. Tiene una
propiedad importante: el estado de la grilla es un valor que se puede guardar, comparar y comprobar. Eso permite escribir, desde
el primer capítulo de práctica, comprobaciones del tipo “si empiezo con la grilla vacía, termino
con ésta”.

Este es un programa que usa Rune. Todavía no hace falta entender cada línea: los capítulos 5 a 9
las explican de a una. El código está en inglés, como casi todo el código del mundo (el capítulo 3
explica por qué), pero se lee casi como una receta: `put("red")` es poner una marca roja,
`move("east")` es moverse al este, y así.

```ts ejecutable grilla=5x5 id=cuadrado
function program(c: Cursor): void {
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 3; i++) {
      c.put("red");
      if (i < 2) c.move("east");
    }
    c.move("west");
    c.move("west");
    if (row < 2) c.move("north");
  }
  c.move("south");
  c.move("south");
}
```

En la versión web del libro, ese bloque se puede editar y ejecutar. La grilla que resulta se
muestra siempre como texto, que es como la lee un agente. `R1` quiere decir “una marca roja” y `@`
es el cursor. Las letras son las iniciales de los colores en inglés: R para el rojo (*red*), B para
el azul (*blue*), G para el verde (*green*) y K para el negro, como en las tintas de imprenta,
porque la B ya está tomada:

```text salida=cuadrado
  +------+------+------+------+------+
4 |      |      |      |      |      |
3 |      |      |      |      |      |
2 | R1   | R1   | R1   |      |      |
1 | R1   | R1   | R1   |      |      |
0 | @ R1 | R1   | R1   |      |      |
  +------+------+------+------+------+
    0      1      2      3      4
```
<!-- Generado por ejemplos/cap01/cuadrado.test.ts, que ejecuta el bloque de arriba. -->

En la web ese mismo texto aparece con color: cada marca en su color y el cursor encendido. No es
un dibujo aparte. Es exactamente lo que lee el agente, con color encima. **Vos y el agente miran lo
mismo, letra por letra.** A medida que el libro avanza, la grilla deja de tener sólo
marcas de colores y pasa a tener lo que vos decidas modelar: paredes, cajas, personajes. Al final
del libro, sobre ese mismo mundo, vas a construir un juego completo.

### Cómo leer

Los recuadros tienen siempre la misma función. **Leer con atención** marca definiciones e ideas que
vas a usar después. **Para reflexionar** propone preguntas para pensar antes de seguir. **Actividad**
pide que hagas algo. **Para ampliar** sugiere lecturas o búsquedas. En los capítulos de práctica
aparecen también **A mano**, **Revisar al agente** y **Delegar con filtro**, que corresponden a los
tres momentos.

Cada capítulo termina con una sección de **Ejercitación** y con un párrafo titulado **Lo que el
agente no decide por vos**, que dice qué parte del capítulo sigue siendo tu responsabilidad aunque
el código lo escriba otro.

Las herramientas concretas (qué agente usar, cómo se instala, qué comandos tiene) están en un
apéndice aparte. Las herramientas cambian todos los años. Las ideas de este libro, en su mayoría,
tienen décadas y van a seguir sirviendo cuando las herramientas actuales ya no existan.

Por último, conviene hacer los ejercicios. Todos. Leer sobre programación
sin programar es como leer sobre natación en la orilla. Y si un ejercicio te sale con un agente
antes de que te salga a mano, vale la pena volver a hacerlo a mano.

## Ejercitación

1. **Las dos descripciones.** El ejercicio consiste en elegir una tarea cotidiana que te gustaría
   automatizar (por ejemplo, ordenar las fotos del teléfono por fecha y lugar) y escribir el pedido
   en una oración, como se lo dirías a un agente. Después, se pide una lista de al menos cinco
   decisiones que ese pedido no toma y que alguien va a tener que tomar.

2. **Ambigüedades.** Para cada una de estas frases, la tarea es escribir dos interpretaciones
   distintas que una persona razonable podría elegir: “pintá las celdas vecinas”; “ordená la lista
   de alumnos por nota”; “borrá los archivos viejos”; “avisame si el precio baja mucho”.

3. **A mano, en papel.** Para empezar, podés marcar en una hoja cuadriculada una grilla de 5 por 5
   y un punto de partida en la esquina de abajo a la izquierda. Te proponemos escribir, paso a
   paso, instrucciones para dibujar un cuadrado rojo de lado 3, usando sólo estas cuatro: “mover al
   norte”, “mover al este”, “mover al sur”, “mover al oeste”, y “poner rojo”. Hay que decidir y
   anotar: ¿el cuadrado está relleno o es sólo el borde? ¿Dónde termina el cursor? Después conviene
   seguir tus propias instrucciones, al pie de la letra, en otra hoja.

4. **Revisar al agente, en papel.** Un agente recibió el pedido “dibujá un cuadrado rojo de lado 3”
   y produjo una grilla como la de la sección 1.5. Mirando sólo el resultado, ¿qué decisiones tomó
   el agente? ¿Hay alguna que no se pueda saber mirando sólo la grilla final? ¿Qué
   le preguntarías antes de usar ese código para dibujar una fila de diez cuadrados seguidos?

5. **Muestra, lista o garantía.** Se pide clasificar cada una de estas comprobaciones como muestra,
   lista o garantía, y justificar la elección: (a) “probé el programa con tres listas y funcionó”; (b) “el agente tiene
   prohibido usar el comando que borra archivos”; (c) “el programa no compila si un monto puede ser
   negativo”; (d) “un test comprueba que una lista vacía da cero”; (e) “la cuenta que usa el agente
   sólo tiene permiso de lectura”.

6. **El que parece correcto.** ¿Recordás alguna situación de tu vida, fuera de la programación, en
   la que algo pasó todas las pruebas que le hiciste y después falló? ¿Qué casos no habías probado?
   ¿Por qué no se te ocurrieron? ¿Qué clase de comprobación habría hecho falta?

7. **La teoría.** Según Naur, la teoría de un programa vive en las personas y no en el código.
   La tarea es escribir un párrafo que responda: si un agente escribe un programa y nadie lo lee, ¿quién tiene la
   teoría? ¿Qué tendría que pasar para que la tuviera alguien?

8. **Para discutir.** “Si el agente cada vez se equivoca menos, en unos años no va a hacer falta
   saber programar.” Te proponemos escribir un argumento a favor y uno en contra de esta afirmación, usando las
   ideas del capítulo.

## Lo que el agente no decide por vos

Qué tiene que hacer el programa. El agente puede proponerte formas de hacerlo, puede señalarte
ambigüedades si se lo pedís y puede escribir todo el código. Pero cuál de las interpretaciones de
tu pedido es la correcta, qué casos importan, qué no puede pasar nunca y qué comprobación alcanza
para confiar: eso lo decidís vos. Si no lo decidís, lo decide el agente sin avisarte.

## Referencias

- **Brooks, F. P. (1986).** No Silver Bullet: Essence and Accidents of Software Engineering.
  *Proceedings of the IFIP Tenth World Computing Conference*. Reimpreso en *Computer*, 20(4), 1987.
- **Dijkstra, E. W. (1988).** On the cruelty of really teaching computing science. EWD1036.
- **Hughes, J. (1989).** Why Functional Programming Matters. *The Computer Journal*, 32(2).
- **Martínez López, P. E. (2021).** Programar es mucho más que solamente secuenciar comandos.
  *Actas de las JADiCC 2021*.
- **Naur, P. (1985).** Programming as Theory Building. *Microprocessing and Microprogramming*,
  15(5).
- **Sawady O'Connor, F.** Artículos en blog.ragnagrok.com: [“El colapso de la ‘Mente de Von
  Neumann’”](https://blog.ragnagrok.com/es/2026-04-07-el-colapso-de-la-mente-de-von-neumann) (2026), [“El espejismo de la velocidad”](https://blog.ragnagrok.com/es/2026-04-09-el-espejismo-de-la-velocidad) (2026), [“Construir o podar el infinito”](https://blog.ragnagrok.com/es/2026-10-24-construir-o-podar-el-infinito) (2026),
  [“Pedir, prohibir, hacer imposible”](https://blog.ragnagrok.com/es/2026-11-03-pedir-prohibir-hacer-imposible) (2026).
