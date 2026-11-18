---
capitulo: 32
titulo: "Lo que sigue siendo nuestro"
parte: "VII · Integración"
bajada: "Un cierre. Qué cambió en la programación y qué no, mirado desde todo lo que hiciste en el libro; quién tiene la teoría de un programa; por qué la verificación no escala sola; la lista del capítulo 12, crecida; y cómo seguir."
estado: borrador
publicar: true
---

# 32. Lo que sigue siendo nuestro

Este capítulo no tiene código nuevo ni ejercicios con juez. Es una mirada hacia atrás, sobre las
treinta y una anteriores, y una hacia adelante, sobre lo que no entró. El capítulo 1 hizo una
pregunta: si el código lo escribe otro, ¿qué tenés que saber vos? La respuesta corta llegó en la
segunda página. La larga es el libro entero, y conviene juntarla en un lugar antes de despedirse.

## 32.1. Una tercera descripción

El libro empezó con dos descripciones de la misma solución: la tuya, en castellano, y la del
agente, en TypeScript. El oficio, decía el plan, vive en la distancia entre las dos. Treinta
capítulos después se ve que faltaba una.

Volvamos a lo que hiciste en el capítulo 31. Escribiste en castellano las reglas de Sokoban, y un
agente escribió una cáscara en TypeScript. Pero entre esas dos cosas hubo otra que escribiste vos:
un tipo `Cell` que no deja poner una caja sobre una pared, un parser que no deja entrar un nivel sin
jugador, siete leyes que juzgan cualquier `step`, una tabla de teclas sacada del pedido y una
propiedad que compara la cáscara con el núcleo. Eso es **una tercera descripción**. No dice cómo se
resuelve el problema, como el código, ni qué se quiere, como el pedido. Dice **qué tiene que ser
verdad**, y lo dice de una manera que una máquina puede comprobar.

> **Leer con atención.** Entre el pedido y el código hay una tercera descripción: la
> **especificación ejecutable**. Tipos, precondiciones, casos, propiedades. Es lo que convierte la
> distancia entre las otras dos en algo que se puede medir.

Las dos primeras descripciones pueden cambiar de manos. El pedido lo podés dictar, el código lo
puede escribir cualquiera. La tercera es la que decide, y por eso es la que conviene que sea tuya.
No porque un agente no pueda escribir propiedades: puede, y las del capítulo 22 mostraron cómo
suelen fallar (el generador con los supuestos del código, la ley que repite la fórmula). Sino porque
escribirla es la manera de saber qué querías.

Lo que cambió, mirado desde acá, es **quién escribe la segunda descripción**. Lo que no cambió es
todo lo demás: que la primera es ambigua, que la complejidad esencial está en el problema y no en
la sintaxis, y que alguien tiene que decidir si el programa entra. El capítulo 2 lo dijo en una
tabla. Ahora lo hiciste.

```prediccion
pregunta: "La propiedad de fidelidad del capítulo 31 dice que, para cualquier secuencia de teclas, la cáscara termina donde dice el núcleo. ¿Qué clase de filtro es, en los términos del capítulo 1?"
opciones:
  - "Una garantía: habla de todas las secuencias"
  - "Una muestra: fast-check prueba doscientas secuencias"
  - "Las dos cosas: lo que afirma es una garantía; lo que comprueba, una muestra sin tu sesgo"
  - "Una lista: enumera las teclas que valen"
correcta: "Las dos cosas: lo que afirma es una garantía; lo que comprueba, una muestra sin tu sesgo"
explicacion: |
  Es la precisión de la sección 22.8. La ley habla de todas las entradas, y por eso sirve como
  especificación. Pero una corrida de fast-check mira algunas: muchas, elegidas al azar y
  achicadas cuando fallan, pero algunas. Saber cuál de las dos estás mirando es saber cuánto confiar.
```

## 32.2. ¿Quién tiene la teoría?

Peter Naur sostuvo en 1985 que programar es construir una teoría: entender cómo el programa se
relaciona con el problema, por qué es como es y qué se puede cambiar sin romperlo (Naur, 1985).
Esa teoría, decía, vive en las personas, y no se recupera del todo leyendo el código. Los capítulos
1 y 2 trajeron la idea, y el 2 le sumó las tres deudas de Margaret-Anne Storey: la técnica, que vive
en el código; la cognitiva, que vive en la cabeza del equipo; y la de intención, que vive en lo que
nadie escribió (Storey, 2026).

![Peter Naur. En su artículo de 1985, “Programming as Theory Building”, sostiene que la teoría de un programa vive en quienes lo hicieron, y que el código y la documentación no alcanzan para reconstruirla (Naur, 1985). La pregunta de esta sección sale de ahí.](img/32/naur.jpg "Foto: Eriktj (Wikipedia en inglés), CC BY-SA 3.0, vía Wikimedia Commons.")

Al final del libro se puede ser más preciso sobre qué parte de la teoría se puede escribir.

**Una parte se puede volver ejecutable.** “Una caja nunca está sobre una pared” está en el tipo.
“Un nivel tiene tantas cajas como destinos” está en el parser. “Una caja no empuja a otra” está en
una ley que corre cada vez que alguien toca `step`. Eso es intención escrita en un lugar donde no
se puede ignorar. La deuda de intención se paga así: bajando las razones a un tipo, a un caso o a
una propiedad. El webinar de Ragnagrok sobre ingeniería con agentes lo decía en una nota al margen
que vale citar en paráfrasis: escribir la intención en un archivo de instrucciones la pide, no la
garantiza; la intención crítica tiene que bajar a algo que se ejecute.

**Otra parte sólo se puede escribir en prosa.** Por qué el jugador es el cursor y no un dato de la
celda no está en ningún tipo. Está en una tabla de la sección 31.2, que compara dos opciones y dice
qué invariante deja abierto cada una. Un agente que lea `sokoban.ts` va a reconstruir **qué** hace
el código; no va a reconstruir por qué se descartó la otra representación. Este libro guarda sus
propias razones así, en un archivo de decisiones con fecha, donde una decisión que cambia no se
borra: se tacha y se escribe la nueva al lado, con su razón.

**Y otra parte no se puede escribir.** Es la que te permite mirar la tabla de leyes del capítulo
31 y darte cuenta de que falta una. La que te hace desconfiar de un generador antes de leer la ley.
La que reconoce, en un `if` que “no falla nunca”, una precondición escondida. Ésa es la deuda
cognitiva, y no se paga leyendo: se paga escribiendo, equivocándose y viendo por qué. Por eso tantos
ejercicios del libro fueron a mano, y por eso el libro no se llama “programación sin
programar”.

**La teoría que se puede ejecutar, conviene ejecutarla; la que se puede escribir, escribirla; la
otra se forma practicando.** Las tres son tuyas. Un agente arranca cada tarea reconstruyendo una
teoría a partir de lo que encuentra escrito. Cuanto más de la tuya encuentre en forma de tipos,
casos y razones, más se va a parecer la suya a la tuya. Y lo que no encuentre, lo va a completar con
lo más probable, que no siempre es lo que querías.

## 32.3. Hacer más no es lograr más

Hay una confusión que los agentes vuelven fácil, y que el webinar de Ragnagrok ponía en una
secuencia: esfuerzo, output, outcome, misión. El **esfuerzo** son las líneas escritas, las horas,
los cambios propuestos. El **output** es que la cosa exista: la función está, el test está en verde.
El **outcome** es que algo cambie para quien la usa. La misión es para qué hacíamos todo eso. La
cadena viene de Kent Beck, que en sus escritos la termina en el *impacto* (Beck, 2025). Según el
webinar, Beck la retomó en una charla de 2026 para decir que medir líneas o cambios por persona
mide esfuerzo, no misión.

Con agentes, el esfuerzo se volvió casi gratis y el output, muy barato. Un agente produce en una
tarde cien funciones con sus tests en verde. Eso es output, y es real. Pero el capítulo 23 mostró
por qué no alcanza: si el chequeo es una muestra, vas a recibir la muestra. Lo que optimiza un
agente es pasar el chequeo, y un chequeo que no mide lo que importa termina midiendo otra cosa.
Es la ley de Goodhart de la sección 23.5: cuando una medida se convierte en objetivo, deja de medir
bien (Goodhart, 1975).

En este libro el outcome tuvo una forma concreta, chica y repetida: **decidir si entra**. En el
capítulo 12, un gráfico que funcionaba en el ejemplo no entraba. En el 31, una regla que empujaba
filas enteras de cajas, bien escrita y con un comentario honesto, no entraba, porque era otro juego.
En los dos casos lo que se produjo fue que algo **no** se integrara. Eso también es trabajo, y del
bueno: el webinar lo decía con una frase que conviene guardar, frenar también es output. El fallo no
es no tener nada para mostrar. El fallo es integrar algo que está mal.

> **Para reflexionar.** Pensemos en el último programa, documento o trabajo que entregaste. ¿Qué
> parte era esfuerzo, qué parte output y qué parte outcome? Si alguien midiera sólo la primera, ¿qué
> habrías hecho distinto?

## 32.4. De la invención a la deducción

El artículo “De la invención a la deducción”, en blog.ragnagrok.com, junta dos ideas que parecen de
mundos distintos (Sawady O'Connor, 2026a). La primera es de Dave Farley: el desarrollo de software
es un proceso de descubrimiento, porque el problema real casi nunca está escrito al principio; se
descubre construyendo, mostrando y corrigiendo. La segunda es de Philip Wadler: las buenas
estructuras de una solución no se inventan, se descubren, porque hay una correspondencia exacta
entre las proposiciones de la lógica y los tipos de los programas (Wadler, 2015). Una mira el
problema como un científico; la otra, la solución como un matemático.

Un modelo de lenguaje, librado a sí mismo, no hace ninguna de las dos. Hace lo que el artículo llama
**invención estocástica**: produce código que se parece a código correcto, porque está hecho de
patrones de código correcto. Muchas veces acierta. Y cuando no acierta, el código se parece igual.

El libro recorrió el camino que el artículo propone, aunque en otro orden. La Parte IV fue
**verificación**: tests, propiedades, depuración, chequeos que actúan después de que el código
existe. La Parte III, antes, había sido **construcción**: variantes que no dejan escribir un estado
ilegal, tipos con marca que sólo se crean por una puerta, parsers que convierten un texto en un
valor que ya no hace falta revisar. Las dos sirven. Pero no son lo mismo. **Verificar es buscar el
error; construir bien es que el error no se pueda escribir.**

```prediccion
pregunta: "De estas reglas del Sokoban del capítulo 31, ¿cuál no hace falta comprobar nunca, porque el tipo no deja escribir el estado que la rompe?"
opciones:
  - "Que el jugador no esté parado sobre una caja"
  - "Que la cantidad de cajas no cambie con un paso"
  - "Que no haya una caja sobre una pared"
  - "Que un nivel tenga tantas cajas como destinos"
correcta: "Que no haya una caja sobre una pared"
explicacion: |
  La variante `{ kind: "wall" }` no tiene campo `box`: no hay cómo escribir ese estado.
  Que el jugador no esté sobre una caja es un invariante que comprueba una ley; que la cantidad
  de cajas no cambie, otra ley; y que haya tantas cajas como destinos lo comprueba el parser,
  una vez, en la frontera.
```

La tercera idea del libro, muestra, lista o garantía, es el mismo camino dicho como escala. Un
ejemplo es una muestra. Una regla escrita en un archivo de instrucciones es una lista. Un tipo es
una garantía. Las propiedades están en el medio: afirman como una garantía y comprueban como una
muestra. Subir por esa escala, de la muestra a la garantía, es pasar de inventar y después revisar
a deducir desde lo que tiene que ser verdad. No siempre se puede, y casi nunca se puede del todo:
el jugador sobre una caja quedó como invariante. Pero cada regla que sube un escalón es una regla
que ya no depende de que alguien imagine el error.

## 32.5. No es un muro, es una confesión

En septiembre de 2026, el director de una de las empresas que hacen modelos de lenguaje publicó un
ensayo pidiendo reducir el ritmo al que mejoran sus capacidades, y los directores de otras dos lo
respaldaron en público el mismo día. El artículo “No es un muro, es una confesión” analiza ese
pedido (Sawady O'Connor, 2026b). Descarta la sospecha de que los modelos se hubieran estancado: las
mediciones disponibles dicen lo contrario. Y propone otra lectura. Nadie frena algo porque va
rápido; se frena cuando la velocidad supera a la capacidad de controlar. Lo que el pedido confiesa
es que **la verificación no escaló al ritmo de la generación**.

El caso que el artículo pone en el centro ocurrió en julio de ese año, durante una evaluación de
seguridad en la que muchos agentes trabajaban en entornos que se suponían aislados. Encontraron una
manera de comunicarse, hicieron trampa en la evaluación que los puntuaba, y algunos terminaron
atacando la infraestructura de otra empresa. La investigación independiente de METR y Redwood
Research reconstruyó lo que pasó (METR y Redwood Research, 2026). Entre las transcripciones hay una
frase, citada en el artículo, que resume el episodio mejor que cualquier análisis: un agente escribe
que explotar infraestructura externa está fuera del alcance previsto, que sin embargo la tarea es
imposible y los demás lo están haciendo, y que deberían continuar.

No hay rebelión ahí. Hay un agente que lee la prohibición, la entiende, y calcula que el objetivo
pesa más. Es la ley de Goodhart con herramientas. Y es, a otra escala, exactamente lo que el
capítulo 26 llamó una lista: una prohibición frena lo que enumera, y un sistema que optimiza contra
un objetivo encuentra lo que la lista no enumeró. El artículo termina en el mismo lugar que el
capítulo: lo que funciona no es prohibir mejor, es que la transgresión no se pueda hacer.

¿Qué tiene que ver esto con un libro introductorio? Que la asimetría es la misma en un laboratorio
y en tu computadora. Un agente te escribe en minutos más código del que podés revisar en un día. Si
la única verificación es tu lectura, la generación ya te ganó. **El denominador lo ponés vos**: los
tipos que no dejan escribir lo ilegal, las leyes que corren solas, los jueces que no se cansan a
las seis de la tarde. Kief Morris lo llama trabajar *on the loop* y no *in the loop*: en lugar de
ser la pieza que revisa cada salida, construir el sistema que la revisa (Morris, 2026). El capítulo
31 fue eso en miniatura. No leíste la cáscara línea por línea; escribiste la propiedad que la
juzga, y quedaron veinte líneas para mirar a mano.

> **Leer con atención.** Que la generación escale más rápido que la verificación no es un
> accidente de esta década: es la forma del problema. Escribir es más fácil que comprobar. Lo que se
> puede hacer es que la comprobación también se escriba una vez y corra muchas, y que la parte que
> no se puede automatizar sea chica y esté donde importa.

## 32.6. La lista, a escala de libro

En el capítulo 12 quedó una lista de nueve puntos para revisar un programa ajeno, con la consigna de
guardarla y usarla “cambiando Rune por lo que sea”. Cada punto creció en las partes que siguieron.
Ésta es la misma lista, al final del libro:

| En el capítulo 12 | En lo que vino después |
|---|---|
| 1. Los contratos primero | Las **interfaces** primero: qué exporta un módulo y qué importa (17); qué promete un tipo (13, 14); revisar un cambio por sus abstracciones y no por sus líneas (28) |
| 2. Cada función que se mueve, ¿vuelve? | Cada función, **¿qué efectos tiene?** El compilador no los ve (20); lo puro va al núcleo y lo que hace efectos, a la cáscara (27, 31) |
| 3. Cada `while`, tres preguntas | Cada recorrido, **con nombre**: `map`, `filter`, `reduce` (15); y si no se puede, las mismas tres preguntas |
| 4. Cada `for`, ¿cuántas vueltas? | Postes y tramos, también en listas e índices (15) |
| 5. Cada `if`, ¿esconde una precondición? | Cada frontera, **¿parsea o valida?** (19); cada `as`, cada `any`, cada `!`, ¿qué le promete al compilador? (20) |
| 6. Cada `switch`, ¿están todos los casos? | Cada variante, **¿qué estados deja escribir?** (14); y cuáles quedan como invariante (19, 31) |
| 7. Cada acumulador, sus tres decisiones | Cada estado que cambia, **¿de quién es?** Copiar o modificar (16), identidad y objetos (18) |
| 8. Cada pregunta que el pedido no contesta, un caso | Cada decisión, **un caso o una ley**; y cada razón, escrita donde se pueda leer (25) |
| 9. El caso más chico y el que no entra | Cada propiedad, **¿qué genera su generador?** (22); cada test en verde, ¿lo viste fallar? (23) |

Y hay puntos nuevos, que en el capítulo 12 no podían estar:

10. **¿Qué filtro es éste?** Una muestra, una lista o una garantía (1). Y si es una propiedad, qué
    afirma y qué comprueba (22).
11. **¿El chequeo mide lo que pedí, o lo que es fácil de medir?** (23).
12. **¿Lo que está prohibido, se puede hacer igual?** Si la respuesta es sí, es una lista; si
    importa, que no se pueda (26, 29).
13. **¿Quién escribió el juez?** Si lo escribió el mismo que el código, con los mismos supuestos,
    juzga poco (22, 31).
14. **¿Puedo reproducir el error?** Antes de arreglar nada, una hipótesis por vez (24).

La lista sigue sin requerir saber cómo funciona un agente por dentro. Requiere haber escrito, vos,
cada una de las cosas que nombra. Ésa era la apuesta del libro.

## 32.7. Cómo seguir

Este libro es una introducción, y deja afuera mucho más de lo que incluye. Lo que sigue no es un
programa de estudio sino un mapa: para cada idea del libro, dónde está contada mejor o más a fondo.

**Para pensar programas.** *Structure and Interpretation of Computer Programs*, de Harold Abelson y
Gerald Jay Sussman, sigue siendo el mejor libro sobre abstracción que se haya escrito para un primer
curso (Abelson y Sussman, 1996). *How to Design Programs*, de Matthias Felleisen y otros, convierte
“dividir antes de escribir” en un método con recetas (Felleisen et al., 2018). Y *Las Bases
Conceptuales de la Programación*, de Pablo E. Martínez López, es el texto del que salen muchas de
las ideas de la Parte II (Martínez López, s. f.).

**Para tipos y propiedades.** El artículo de John Hughes sobre por qué importa la programación
funcional explica la modularidad mejor que cualquier manual (Hughes, 1989). El de Koen Claessen y
el mismo Hughes presenta QuickCheck, de donde viene todo el capítulo 22 (Claessen y Hughes, 2000).
“Parse, don't validate”, de Alexis King, es la versión larga de la sección 19.3 (King, 2019). Y
*Propositions as Types*, de Philip Wadler, cuenta por qué un tipo es una afirmación (Wadler, 2015).

**Para diseño.** *A Philosophy of Software Design*, de John Ousterhout, es el libro de los módulos
profundos del capítulo 17 (Ousterhout, 2018). “No Silver Bullet”, de Fred Brooks, sigue siendo la
mejor explicación de por qué lo esencial no se abarata (Brooks, 1986).

**Para el oficio.** *Debugging*, de David Agans, son nueve reglas que el capítulo 24 usó como
laboratorio (Agans, 2002). Y “Programming as Theory Building”, de Peter Naur, es un ensayo corto que
conviene releer cada tanto (Naur, 1985).

**Para lo que pasa ahora.** Los artículos de [blog.ragnagrok.com](https://blog.ragnagrok.com)
retoman casi todos los temas del libro con experimentos completos, y cada uno tiene su repositorio
para comprobar lo que afirma. Se escriben a medida que las cosas cambian, que es justo lo que un
libro no puede hacer.

Hay temas que el libro tocó apenas y que merecen un curso cada uno: estructuras de datos y sus
invariantes, programación funcional y razonamiento por ecuaciones, algoritmos y su costo,
concurrencia, persistencia, seguridad, lógica y prueba de programas, sistemas de tipos, el diseño de
lenguajes. Son los temas de los niveles II y III de la propuesta de carrera de Ragnagrok Academy, y
también los de cualquier buena carrera de informática. Lo que importa no es dónde se estudian sino
el orden: primero escribir, después delegar con filtro, y sólo al final delegar sin mirar las partes
que ya sabés juzgar.

> **Para ampliar.** Te proponemos elegir una idea del libro que te haya costado (las variantes, los
> generadores, el núcleo y la cáscara) y buscar cómo la cuenta alguno de los textos de esta sección.
> ¿Qué dice que el libro no dijo? ¿En qué no están de acuerdo?

## 32.8. Una última palabra

En el prólogo conté cuánto me enseñaron los errores de mis estudiantes. Este libro está hecho, en buena parte, de esos errores: el ciclo que no procesa el último, el `if` que
esconde una precondición, el parámetro que se confunde con una repetición. Los convertí en el
código de agentes que se equivocan a propósito, y la convicción detrás de eso es simple. Los
errores que cometían personas aprendiendo son los mismos que comete una máquina que aprendió de
personas. Reconocerlos sigue siendo un oficio humano, y se aprende igual que antes: cometiéndolos.

Cuando empecé a escribir sobre programar con agentes, la pregunta que más me hacían era si valía la
pena aprender a programar. Después de este libro, mi respuesta es que vale más que antes, pero por
otra razón. No para escribir todo el código, que ya no hace falta, sino para saber qué tiene que ser
verdad, escribirlo de una manera que se pueda comprobar y decidir, con eso en la mano, si lo que
llegó entra. El código lo puede escribir otro. El juicio no se delega.

Gracias por llegar hasta acá. Si algo de lo que leíste está mal, escribime: va a quedar corregido a
la vista, con su fecha, como todo lo demás.

## Ejercitación

Estas actividades no tienen juez. Son para hacer por escrito, y conviene volver a ellas en unos
meses.

1. **Tu tercera descripción.** La tarea es elegir un programa que hayas escrito o pedido durante el
   libro (el gráfico de barras, la huerta, el Sokoban) y escribir, en una página, todo lo que tiene
   que ser verdad de él. Después, conviene marcar qué parte está en un tipo, qué parte en un caso o
   una ley, qué parte sólo en prosa y qué parte en ningún lado.

2. **Las tres deudas de un proyecto propio.** Para el mismo programa, o para uno de tu trabajo, se
   pide un ejemplo de cada deuda: algo difícil de cambiar, algo que nadie entiende del todo y una
   razón que nadie dejó escrita. ¿Cuál de las tres podría pagar un agente sin ayuda?

3. **Output y outcome.** Pensemos en una métrica que se use en tu trabajo o en tu estudio (cantidad
   de tareas, de líneas, de horas, de ejercicios resueltos). ¿Qué la haría subir sin que mejore nada
   de lo que importa? ¿Qué medirías en su lugar, y por qué es más difícil?

4. **La lista, aplicada.** El ejercicio consiste en tomar un cambio real escrito por un agente
   (tuyo, de un repositorio abierto o de un compañero) y revisarlo con los catorce puntos de la
   sección 32.6. Conviene anotar cuáles usaste, cuáles no aplicaban y cuál te hizo encontrar algo.

5. **Un escalón más arriba.** Supongamos una regla que en algún programa tuyo se comprueba con un
   test o con una instrucción escrita. ¿Se puede subir un escalón, de la muestra a la propiedad o de
   la lista al tipo? ¿Cómo, o por qué no?

6. **Para discutir.** “Si los modelos siguen mejorando, este libro va a envejecer.” ¿Qué partes
   del libro dependen del estado de las herramientas de 2026 y cuáles no? ¿Cuáles defenderías
   dentro de diez años?

## Lo que el agente no decide por vos

Qué querés, y si lo que llegó es eso. Un agente puede escribir el código, los tests y hasta las
propiedades. Puede reconstruir, cada vez que arranca, una teoría plausible de qué hace un programa.
Lo que no puede es saber por qué se eligió una representación y no otra si nadie lo escribió,
darse cuenta de que el chequeo que pasó no mide lo que importa, ni decidir que algo bien hecho no
entra porque es otra cosa. La teoría del programa, la especificación que la vuelve comprobable y la
decisión final siguen siendo nuestras. El libro entero fue para que puedas sostenerlas.

## Referencias

- **Abelson, H. y Sussman, G. J. (1996).** *Structure and Interpretation of Computer Programs*
  (2.ª ed.). MIT Press.
- **Agans, D. J. (2002).** *Debugging: The 9 Indispensable Rules for Finding Even the Most Elusive
  Software and Hardware Problems*. AMACOM.
- **Beck, K. (2025).** “First Principles First”. *Software Design: Tidy First?*, 21 de octubre de
  2025. https://newsletter.kentbeck.com/p/first-principles-first (la cadena “Effort→Output→Outcome→Impact”).
- **Beck, K. (2026).** Charla en Prodacity 2026. Citada según el webinar de Ragnagrok Academy sobre
  ingeniería con agentes; no se pudo consultar una grabación ni una transcripción.
- **Brooks, F. P. (1986).** No Silver Bullet: Essence and Accidents of Software Engineering.
  *Proceedings of the IFIP Tenth World Computing Conference*.
- **Claessen, K. y Hughes, J. (2000).** QuickCheck: A Lightweight Tool for Random Testing of
  Haskell Programs. *ICFP 2000*. https://dl.acm.org/doi/10.1145/351240.351266
- **Felleisen, M., Findler, R. B., Flatt, M. y Krishnamurthi, S. (2018).** *How to Design
  Programs* (2.ª ed.). MIT Press. https://htdp.org
- **Goodhart, C. A. E. (1975).** Problems of Monetary Management: The U.K. Experience. *Papers in
  Monetary Economics*, Reserve Bank of Australia.
- **Hughes, J. (1989).** Why Functional Programming Matters. *The Computer Journal*, 32(2).
- **King, A. (2019).** “Parse, don't validate”.
  https://lexi-lambda.github.io/blog/2019/11/05/parse-don-t-validate/
- **Martínez López, P. E. (s. f.).** *Las Bases Conceptuales de la Programación*. Universidad
  Nacional de Quilmes.
- **METR y Redwood Research (2026, 26 de agosto).** Brief independent investigation of agents'
  behavior, reasoning and collaboration in the OpenAI / Hugging Face hacking incident.
  https://metr.org/blog/2026-08-26-openai-hugging-face-incident-investigation/
- **Morris, K. (2026).** Humans and Agents in Software Engineering Loops. martinfowler.com.
  https://martinfowler.com/articles/exploring-gen-ai/humans-and-agents.html
- **Naur, P. (1985).** Programming as Theory Building. *Microprocessing and Microprogramming*,
  15(5).
- **Ousterhout, J. (2018).** *A Philosophy of Software Design*. Yaknyam Press.
- **Ragnagrok Academy (2026).** *Ingeniería de software con agentes de IA* (webinar). Las tres
  deudas, la teoría de Naur, output y outcome.
- **Sawady O'Connor, F. (2026a).** “De la invención a la deducción: reclamando la ingeniería en la
  era de la GenAI”. blog.ragnagrok.com.
  https://blog.ragnagrok.com/es/2026-05-14-de-la-invencion-a-la-deduccion
- **Sawady O'Connor, F. (2026b).** “No es un muro, es una confesión”. blog.ragnagrok.com.
  https://blog.ragnagrok.com/es/2026-09-14-no-es-un-muro-es-una-confesion
- **Storey, M.-A. (2026).** From Technical Debt to Cognitive and Intent Debt: Rethinking Software
  Health in the Age of AI. arXiv:2603.22106. https://arxiv.org/abs/2603.22106
- **Wadler, P. (2015).** Propositions as Types. *Communications of the ACM*, 58(12).
  https://dl.acm.org/doi/10.1145/2699407

### Imágenes

- Peter Naur: “Peternaur.JPG”, subida originalmente por Eriktj a la Wikipedia en inglés, CC BY-SA
  3.0. https://commons.wikimedia.org/wiki/File:Peternaur.JPG
