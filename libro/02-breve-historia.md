---
capitulo: 2
titulo: "Breve historia, de las computadoras a los agentes"
parte: "I · La disciplina"
bajada: "De las primeras computadoras a los agentes que escriben código: qué fue cambiando en la forma de programar, y qué sigue igual desde hace décadas."
estado: borrador
publicar: true
---

# 2. Breve historia, de las computadoras a los agentes

Este capítulo recorre, en pocas páginas, la historia de la programación: desde las primeras
computadoras hasta los agentes que hoy escriben código. No es una historia completa ni pretende
serlo. Sirve para mostrar un patrón que se repite desde hace ochenta años, y para entender qué es
lo nuevo de este momento y qué no lo es. Al terminar vas a poder ubicar a los agentes dentro de esa
historia, y vas a poder distinguir los problemas que resuelven de los que siguen igual que antes.

## 2.1. Una historia de capas

El repaso de este capítulo es corto y pasa por alto muchos detalles. Muchos nombres y fechas quedan afuera, y cada uno de los que aparecen
merecería un libro propio. Lo que importa es la forma general.

Esa forma es una sucesión de capas. Cada generación de programadores construyó una herramienta
que le permitía dejar de pensar en algún detalle de la máquina, y la siguiente generación trabajó
encima de esa herramienta, sin mirar lo que había abajo. Los ensambladores ocultaron los ceros y
unos. Los compiladores ocultaron las instrucciones de cada máquina. Las bibliotecas ocultaron
problemas enteros ya resueltos. **La historia de la programación es la historia de cómo subir el
nivel de abstracción.**

Los agentes son la capa más reciente. Pero, como vas a ver al final del capítulo, son una capa
distinta de todas las anteriores en un aspecto que importa mucho.

## 2.2. El surgimiento de las computadoras

```prediccion
pregunta: En 1936, Alan Turing describió una máquina capaz de hacer cualquier cálculo mecánico. ¿Qué problema estaba tratando de resolver?
opciones:
  - "Descifrar los mensajes militares alemanes"
  - "Una pregunta de lógica: si hay un método mecánico para decidir cualquier enunciado matemático"
  - "Construir la primera computadora electrónica"
correcta: "Una pregunta de lógica: si hay un método mecánico para decidir cualquier enunciado matemático"
explicacion: |
  La máquina de Turing es una idea matemática, anterior a la guerra y a las computadoras.
  El descifrado vino después, desde 1939. La primera opción es una versión muy repetida, y está mal.
```

Las computadoras que usamos hoy tienen menos de cien años. Antes de que se construyera la primera,
en 1936, el matemático inglés Alan Turing publicó un trabajo en el que
definía una máquina abstracta capaz de llevar a cabo cualquier procedimiento mecánico de cálculo
(Turing, 1936). La llamamos hoy *máquina de Turing*. Lo notable de su propuesta es que una única
máquina, la *universal*, podía imitar a cualquier otra si se le daba como dato la descripción de
la máquina a imitar. Esa descripción es, en germen, la idea de **programa**: un dato que cambia lo
que hace la máquina.

> **Leer con atención.** Es frecuente leer que Turing llegó a esta teoría buscando descifrar las
> comunicaciones militares alemanas. No fue así. El trabajo de
> 1936 responde a una pregunta de lógica matemática, el llamado *problema de la decisión*, y es
> anterior a la Segunda Guerra Mundial. El trabajo de Turing en el descifrado de mensajes vino
> después, desde 1939. Vale la pena detenerse en el error porque es un buen ejemplo de algo que este libro va a
> repetir: una afirmación verosímil, bien contada, puede estar equivocada.

En 1945, John von Neumann escribió un informe sobre el diseño de una computadora, la EDVAC, en el
que proponía guardar los datos y el programa en la misma memoria (von Neumann, 1945). Esa
organización, que hoy se conoce como *arquitectura de von Neumann*, es la que siguen usando, con
variantes, prácticamente todas las computadoras que existen.

Durante la guerra y en los años inmediatamente posteriores se construyeron las primeras máquinas
de ese tipo: las de Konrad Zuse en Alemania, la línea Colossus en Inglaterra y la ENIAC en Estados
Unidos. En la década de 1950 empezaron a fabricarse computadoras comerciales. Eran enormes, caras
y usaban válvulas de vacío. Después las válvulas se reemplazaron por transistores, los transistores
se integraron en circuitos, y en 1971 apareció el primer microprocesador comercial, que ponía una
unidad de procesamiento entera en una sola pastilla de silicio (Ceruzzi, 2003).

![Betty Jennings (a la izquierda) y Frances Bilas preparan la ENIAC en la Escuela Moore de la Universidad de Pensilvania. Programarla era conectar cables y girar perillas en sus paneles: el programa todavía no era un texto.](img/02/eniac.jpg "Foto: Ejército de los Estados Unidos, entre 1945 y 1947. Dominio público, vía Wikimedia Commons.")

### Ceros, unos y la primera abstracción

Aquellas primeras computadoras se programaban en **código binario**: secuencias de ceros y unos
que codificaban cada instrucción. Programar así era lento y muy propenso a errores. La primera
solución fue reemplazar cada secuencia por una palabra corta y fácil de recordar, como `ADD` para
sumar o `MOV` para mover un dato. Un programa llamado **ensamblador** traducía esas palabras al
binario correspondiente.

La relación era directa: a cada palabra le correspondía exactamente una instrucción de la máquina.
Por eso el ensamblador no cambiaba la forma de pensar el programa. Sólo la hacía más legible. Pero
cada computadora tenía su propio ensamblador, y quien quería programar otra máquina tenía que
aprender todo de nuevo. Era, en los términos del capítulo 1, un lenguaje de muy bajo nivel: estaba
cerca de la máquina y lejos de las ideas de quien programaba.

## 2.3. Los primeros lenguajes de alto nivel

A mediados de la década de 1950, un equipo de IBM dirigido por John Backus desarrolló FORTRAN
(*FORmula TRANslator*). El primer compilador se entregó en 1957 (Backus, 1978). FORTRAN permitía
escribir fórmulas matemáticas casi como en un papel, y el compilador las traducía a las
instrucciones de la máquina. Por primera vez, un mismo programa podía correr en máquinas
distintas.

![Una tarjeta perforada con una línea de un programa en FORTRAN. Cada tarjeta era un renglón: los agujeros son lo que lee la máquina, y el texto impreso arriba repite lo mismo para las personas.](img/02/tarjeta-fortran.jpg "Foto: Arnold Reinhold, CC BY-SA 2.5, vía Wikimedia Commons.")

> **Para ampliar.** FORTRAN suele considerarse el primer lenguaje de alto nivel de uso amplio, pero
> no fue el primero en ser diseñado. Konrad Zuse había diseñado el Plankalkül entre 1943 y 1945, y
> no se publicó hasta 1972. Vale la pena averiguar cómo era y por qué tardó tanto en conocerse.

Hay un detalle de esa historia que conviene mirar de cerca, porque se parece mucho a lo que pasa
hoy. Backus contó años después que el desafío principal del proyecto no era diseñar el lenguaje,
sino lograr que el código traducido fuera casi tan eficiente como el escrito a mano por un
programador experto. Si no lo lograban, nadie iba a usar el compilador (Backus, 1978). Los
programadores de la época desconfiaban de un programa que escribía programas.

Lo lograron, y la desconfianza se fue disolviendo. Pero se disolvió por una razón precisa: un
compilador sigue reglas fijas. Si un compilador traduce bien una construcción del lenguaje, la
traduce bien siempre. Con el tiempo se pudo confiar en él sin mirar lo que producía. Volveremos a
esta idea al final del capítulo.

Después de FORTRAN aparecieron, en pocos años, decenas de lenguajes. Tres de ellos fueron
especialmente influyentes:

- **LISP** (1958), de John McCarthy, pensado para manipular símbolos y listas. Es el antecesor de
  los lenguajes funcionales (McCarthy, 1960).
- **COBOL** (1959), pensado para aplicaciones administrativas. Se adoptó en bancos, empresas y
  organismos públicos, y todavía hoy hay sistemas escritos en COBOL funcionando.
- **ALGOL** (1958 y 1960), que consolidó muchas ideas sobre cómo definir un lenguaje. Su
  definición usó por primera vez una notación precisa para describir la sintaxis, la *forma de
  Backus-Naur* o BNF, que se sigue usando para describir casi todos los lenguajes (Naur, 1960).

![Grace Hopper en 1984. Su lenguaje FLOW-MATIC, de fines de la década de 1950, fue una de las bases de COBOL: escribía las operaciones con palabras en inglés, pensadas para quien no era matemático (Sammet, 1981).](img/02/grace-hopper.jpg "Foto: James S. Davis, Marina de los Estados Unidos. Dominio público, vía Wikimedia Commons.")

La idea que guiaba a todos era la misma: acercar la programación a la forma de pensar de las
personas. Por eso se los llamó lenguajes de **alto nivel**. Hoy algunos de ellos nos parecen de
bastante bajo nivel, porque después vinieron otros que expresan ideas todavía más abstractas.

## 2.4. Los paradigmas de programación

En la década de 1960 la cantidad de lenguajes siguió creciendo, y empezaron a distinguirse
familias. Cada familia privilegiaba ciertas ideas sobre cómo expresar una solución, y a cada una
de esas maneras de pensar se la llama **paradigma**.

> **Leer con atención.** Un **paradigma de programación** es una manera de pensar los programas:
> decide cuáles son las piezas con las que se arma una solución (órdenes, objetos, funciones,
> reglas) y de qué modos se pueden combinar esas piezas.

Hacia comienzos de la década de 1970 se reconocían cuatro grandes paradigmas, que siguen vigentes:

| Paradigma | Idea central | Lenguajes de esa época |
|---|---|---|
| Imperativo | El programa es una secuencia de órdenes que modifican el estado de la máquina | BASIC (1964), Pascal (1970), C (1972) |
| Orientado a objetos | El programa es un conjunto de objetos que guardan estado y se mandan mensajes | Simula (1967), Smalltalk (década de 1970) |
| Funcional | El programa describe valores y transformaciones de valores | LISP (1958), ML (década de 1970), Scheme (1975) |
| Lógico | El programa describe hechos y reglas, y se le hacen consultas | Prolog (1972) |

Los dos primeros se concentran en cómo cambia el estado. Los dos últimos, en describir relaciones
entre valores sin hablar de estado, y por eso se los llama *declarativos*. El primero en
difundirse fue el imperativo, porque estaba más cerca de las máquinas de la época. C, creado en los
laboratorios Bell para escribir el sistema operativo UNIX, se convirtió en uno de los lenguajes más
usados de la historia (Ritchie, 1993).

![Una Xerox Alto, la computadora personal experimental que Xerox PARC empezó a usar en 1973, con pantalla gráfica, teclado y mouse. En máquinas como ésta se desarrolló Smalltalk (Kay, 1993).](img/02/xerox-alto.jpg "Foto: Joho345. Dominio público, vía Wikimedia Commons.")

En esos mismos años apareció la **programación estructurada**. Su idea era eliminar las
instrucciones que permitían saltar libremente de un lugar a otro del programa, y reemplazarlas por
unas pocas formas de combinación con estructura clara: hacer una cosa después de otra, elegir
entre dos caminos, repetir. Edsger Dijkstra, de quien hablamos en el capítulo 1, escribió en 1968
una carta muy citada contra la instrucción de salto, `goto` (Dijkstra, 1968). Las formas de
combinación que defendía son las que vas a aprender en la Parte II de este libro.

> **Para reflexionar.** La programación estructurada *quitó* algo de los lenguajes: la posibilidad
> de saltar a cualquier parte. ¿Cómo puede ser que un lenguaje con menos posibilidades sea mejor
> que uno con más? Conviene guardar la pregunta: va a volver en el capítulo 3, cuando le cerremos puertas a
> TypeScript, y en la Parte IV, cuando hablemos de filtros.

## 2.5. Los paradigmas se mezclan

En los años ochenta los paradigmas empezaron a combinarse. Aparecieron lenguajes híbridos,
como C++, que agregaba objetos a C, y se estandarizaron los lenguajes existentes. La comunidad de
programación funcional se organizó para crear un lenguaje común, Haskell, cuya primera definición
se publicó en 1990 (Hudak et al., 2007). Haskell no tuvo el uso masivo de C, pero muchas ideas que
nacieron en él terminaron, años después, en los lenguajes más usados.

En esa década también llegaron las **computadoras personales**. Por primera vez, una computadora
entraba en una casa o en un negocio chico. Eso creó un mercado enorme de programas para oficinas,
juegos, administración y diseño, y dio origen a lo que hoy llamamos la industria del software:
empresas dedicadas sólo a producir programas.

Con la industria llegaron los problemas de escala. Un programa ya no lo escribía una persona, sino
equipos de decenas o cientos. Y se hizo evidente que escribir programas grandes que funcionaran
bien era mucho más difícil de lo que parecía. Fred Brooks, que había dirigido uno de los proyectos
de software más grandes de los años sesenta en IBM, lo contó en un libro muy leído (Brooks, 1975).
Su conclusión más famosa: agregar personas a un proyecto atrasado lo atrasa más.

## 2.6. La era de internet

En la década de 1990 se difundió internet, y con ella la **web**, que Tim Berners-Lee propuso en
1989 (Berners-Lee, 1989). La web cambió dos cosas a la vez: dónde corren los programas y quiénes
los escriben.

![La NeXT que Tim Berners-Lee usó en el CERN como el primer servidor web, exhibida en el museo del CERN. Sobre el teclado hay una copia de su propuesta de 1989.](img/02/primer-servidor-web.jpg "Foto: Coolcaesar, CC BY-SA 3.0, vía Wikimedia Commons.")

La primera la vas a ver en el capítulo 30. La segunda tiene que ver con el **software libre**. En
la década anterior, las empresas de software vendían el derecho a usar un programa, pero no
mostraban su código fuente. El proyecto GNU, iniciado en 1983, propuso usar el derecho de autor al
revés: para garantizar que cualquiera pudiera leer, modificar y redistribuir el código (Stallman,
1985). Internet hizo posible que miles de personas que no se conocían trabajaran juntas sobre el
mismo código. Así se construyeron, entre muchos otros, el núcleo Linux, que Linus Torvalds empezó
en 1991, y el navegador que después sería Firefox.

En esos años nacieron varios de los lenguajes que hoy son más usados. Python (1991). Java y
JavaScript (los dos en 1995, y a pesar del nombre no tienen casi nada que ver entre sí). PHP y
Ruby, también de mediados de los noventa. JavaScript tiene un lugar especial en esta historia:
nació para agregar pequeños comportamientos a las páginas web, y terminó siendo el único lenguaje
que entienden todos los navegadores. Es el lenguaje sobre el que está construido TypeScript, el
que vas a usar en este libro.

> **Para ampliar.** Es útil buscar la diferencia entre *software libre* y *código abierto*. Las dos ideas
> describen casi los mismos programas, pero ponen el énfasis en cosas distintas. ¿Cuáles?

## 2.7. Lo que empezaba a asomar

A comienzos de la década de 2010 empezaban a asomar los juegos, los teléfonos móviles, la nube y
los lenguajes nuevos de las grandes empresas. Más de una década después se puede ver cuáles de
esas tendencias se volvieron centrales. Tres cambiaron especialmente la forma de programar.

### El código se volvió un lugar compartido

En 2005, Linus Torvalds creó **git**, un sistema para guardar la historia de cambios de un
proyecto. En 2008 se lanzó GitHub, un sitio para alojar proyectos de git y colaborar en ellos. Con
el tiempo, GitHub se convirtió en el lugar donde vive una parte enorme del código del mundo,
abierto y cerrado. Esto importa para esta historia por un motivo que se va a ver en la sección
2.8: todo ese código público es una parte importante de lo que leyeron los modelos que hoy
escriben código.

En el capítulo 3 vas a empezar a usar git, y en el capítulo 28 vas a aprender a revisar un cambio
como se revisa en un equipo.

### Los programas pasaron a correr en otro lado

En 2006, Amazon empezó a alquilar almacenamiento y capacidad de cómputo por internet (Amazon Web
Services, 2006). Fue el comienzo de lo que se llama **la nube**: los programas dejaron de correr
en una computadora propia y pasaron a correr en máquinas ajenas, que se alquilan por hora. Al año
siguiente apareció el primer iPhone, y poco después las tiendas de aplicaciones. Un programa podía
llegar en días a millones de personas.

Esa velocidad tuvo un costo. Cuando un programa se actualiza todas las semanas, no se puede
revisar a mano cada versión. Se volvió normal que cada cambio pasara por una batería de
**comprobaciones automáticas** antes de publicarse.

### Volvieron los tipos y los tests

Durante los años noventa y dos mil se popularizaron lenguajes *dinámicos*, como Python, Ruby y
JavaScript, en los que casi nada se comprueba antes de ejecutar el programa. Eran cómodos para
empezar rápido. Pero a medida que los programas crecían, los errores que aparecían recién al
ejecutar se volvieron caros.

La respuesta llegó por dos caminos. El primero fueron los **tests**: pequeños programas que
comprueban que otro programa hace lo que debe. En 2002, Kent Beck publicó un libro que proponía
escribir el test antes que el código (Beck, 2002), y dos años antes, Koen Claessen y John Hughes
habían presentado QuickCheck, una herramienta que en lugar de probar casos elegidos a mano
comprueba *propiedades* sobre cientos de casos generados al azar (Claessen y Hughes, 2000). Los dos
enfoques van a ser protagonistas de la Parte IV.

El segundo camino fueron los **tipos**: reglas que el compilador comprueba antes de ejecutar nada.
En 2012, Microsoft presentó TypeScript, un lenguaje que agrega tipos a JavaScript, con el objetivo
declarado de que el desarrollo en JavaScript pudiera “escalar” a programas grandes (Somasegar,
2012). En los años siguientes aparecieron o se consolidaron otros lenguajes con sistemas de tipos
exigentes, como Swift (2014) y Rust (2015), y hasta Python incorporó una notación para tipos
(van Rossum, Lehtosalo y Langa, 2014).

**Los tipos y los tests son filtros.** En el capítulo 1 viste que cuando el generador es bueno, lo
que importa es el filtro. Cuando llegaron los modelos que escriben código, esos filtros ya
existían. Fueron diseñados para atrapar errores de personas, y resultaron ser muy útiles para
atrapar errores de máquinas.

## 2.8. Los modelos que escriben código

En 2017, un grupo de investigadores de Google publicó la descripción de una nueva arquitectura de
redes neuronales, el *transformer*, pensada originalmente para traducir textos (Vaswani et al.,
2017). Sobre esa arquitectura se construyeron los **modelos de lenguaje** actuales: programas que,
dado un texto, producen una continuación probable, y que aprendieron a hacerlo procesando enormes
cantidades de texto escrito por personas. Entre ese texto había muchísimo código.

La historia de cómo esos modelos llegaron a programar se puede contar en tres etapas. Cada una le
dio al modelo un poco más de lugar.

### Primera etapa: completar

En julio de 2021, OpenAI describió Codex, un modelo entrenado con código público que podía escribir
una función a partir de un comentario que la describía (Chen et al., 2021). Unos días antes, el 29
de junio, GitHub había presentado Copilot, construido sobre Codex, como una vista previa limitada
(GitHub, 2021). Copilot funcionaba dentro del editor: mientras escribías, proponía la línea
siguiente o la función entera, y vos aceptabas o seguías escribiendo.

En esta etapa la persona sigue escribiendo el programa. El modelo completa.

### Segunda etapa: conversar

El 30 de noviembre de 2022, OpenAI abrió al público ChatGPT, un modelo con el que se podía
conversar (OpenAI, 2022). Ya no hacía falta estar dentro de un editor: se le podía pedir un
programa entero en castellano, pegarle un error y pedirle que lo explicara, o discutir con él dos
formas de resolver un problema.

El anuncio de ChatGPT tenía una advertencia que vale la pena leer textual: el sistema “a veces
escribe respuestas que suenan plausibles pero son incorrectas o no tienen sentido” (OpenAI, 2022).
Es la misma advertencia que hicimos en el capítulo 1, dicha por quienes lo construyeron. El problema
no es que el modelo se equivoque a veces, porque las personas también se equivocan. El problema es
que sus errores **suenan igual de bien** que sus aciertos.

En esta etapa la persona pide y el modelo responde, pero el código lo copia, lo pega y lo ejecuta
la persona.

### Tercera etapa: delegar

La tercera etapa empieza cuando al modelo se le dan herramientas: leer y modificar archivos,
ejecutar comandos, correr los tests y leer sus resultados. Es lo que en el capítulo 1 llamamos un
**agente**. El 24 de febrero de 2025, Anthropic presentó Claude Code, un agente que trabaja desde
la terminal, como una vista previa de investigación (Anthropic, 2025a), y lo puso a disposición de
todo el público en mayo (Anthropic, 2025b). El 16 de mayo de 2025, OpenAI presentó su propio
agente, también llamado Codex, que trabaja sobre una copia del proyecto en la nube y propone los
cambios para que una persona los revise (OpenAI, 2025).

En esta etapa la persona describe una tarea, y el agente escribe, ejecuta, prueba y corrige hasta
que decide que terminó. **La persona ya no escribe el programa: lo encarga y lo juzga.**

En febrero de ese mismo año, el investigador Andrej Karpathy puso nombre a una forma extrema de
trabajar así. La llamó *vibe coding*: programar “entregándose a las vibras” y olvidándose “de que
el código existe” (Karpathy, 2025). Él mismo la proponía para proyectos de fin de semana, donde
importa poco si el código está bien. La expresión se difundió mucho más allá de ese uso.

> **Para reflexionar.** Las tres etapas no se reemplazan: hoy conviven. ¿En qué situaciones te
> parece razonable que un modelo sólo complete? ¿En cuáles conversar? ¿En cuáles delegar una tarea
> entera? ¿Qué tendría que saber la persona en cada caso?

### ¿Cómo se mide si un agente programa bien?

En octubre de 2023, un grupo de investigadores publicó SWE-bench, un conjunto de 2.294 problemas
reales tomados de proyectos públicos de software: errores reportados por usuarios, cada uno con
los tests que comprobaron su arreglo (Jimenez et al., 2023). Un modelo “resuelve” un problema si
el cambio que propone hace pasar esos tests. El mejor modelo evaluado en ese trabajo resolvió el
1,96 % de los problemas.

Año y medio después, al presentar su agente, OpenAI informó que resolvía el 72,1 % de SWE-bench
Verified, una selección de esos problemas revisada por personas (OpenAI, 2025). Los dos números no
se pueden comparar directamente, porque no miden sobre el mismo conjunto. Pero la dirección es
clara, y explica por qué en 2026 hablamos de agentes y no de autocompletado.

```prediccion
pregunta: En SWE-bench, un problema cuenta como resuelto si pasan los tests que eligieron quienes armaron el conjunto. Si un agente "resolvió" un problema, ¿qué sabés con seguridad?
opciones:
  - "Que el arreglo es correcto"
  - "Que el cambio hace pasar esos tests"
  - "Que el cambio no rompió nada más del proyecto"
correcta: "Que el cambio hace pasar esos tests"
explicacion: |
  Los tests son una muestra: dicen que el arreglo funciona en los casos que alguien eligió.
  Sobre lo que ningún test mira, no dicen nada.
```

Hay algo más que mirar en esos números. Un problema de SWE-bench cuenta como resuelto si pasan los
tests que eligieron quienes armaron el conjunto. Es decir: lo que se mide es una **muestra**, en el
sentido del capítulo 1. Un agente podría hacer pasar esos tests con un cambio que rompa algo que
ningún test mira. En el capítulo 23 vas a ver por qué esto no es un detalle técnico sino el centro
del problema: **lo que se mide es lo que chequeás, no lo que pediste.**

## 2.9. Lenguajes para dominios específicos

Todos los lenguajes de las secciones anteriores son de **propósito general**: sirven, en
principio, para escribir cualquier programa. Esa generalidad tiene un costo. Un lenguaje que
permite expresar todo ofrece muchísimas formas de hacer cada cosa, y la mayoría no sirven para el
problema que tenés.

Por eso, a lo largo de la historia, aparecieron lenguajes pensados para un solo tipo de problema.
Se llaman **lenguajes específicos de dominio**, o DSL por su sigla en inglés (*Domain Specific
Languages*). Son lenguajes chicos, que nombran las ideas de un dominio y nada más. Algunos de los
más conocidos:

| Dominio | Lenguaje | Qué describe |
|---|---|---|
| Bases de datos | SQL | Qué datos querés obtener de un conjunto de tablas, sin decir cómo buscarlos (capítulo 29) |
| Páginas web | HTML | La estructura de un documento: títulos, párrafos, enlaces (capítulo 30) |
| Estilo web | CSS | Cómo se ve cada parte de ese documento |
| Textos y fórmulas | LaTeX | Documentos con tipografía cuidada, como artículos científicos y libros |
| Búsqueda en textos | Expresiones regulares | Patrones de caracteres, como “una o más cifras seguidas de un guion” |

La mayoría son lenguajes **declarativos**: describen qué se quiere y dejan el cómo a otro programa.
Una consulta de SQL dice qué filas querés, y el motor de la base de datos decide en qué orden
recorrer las tablas.

Los DSL tienen un valor nuevo cuando el que escribe es un agente. Un lenguaje chico admite pocas
frases, y por eso hay menos formas de equivocarse. Si el agente tiene que expresar algo en un
vocabulario reducido, con piezas que encajan de maneras conocidas, lo que produce se puede revisar
pieza por pieza. El artículo “El arte de construir con piezas inteligentes”, en
blog.ragnagrok.com, desarrolla esta idea. **Un lenguaje chico achica el espacio de lo que se puede
escribir, y con un generador eso es una virtud.**

Rune, la biblioteca de este libro, es en cierto modo un DSL: tiene unas pocas operaciones (mover el
cursor, poner y sacar marcas, hacer preguntas sobre la celda), y con ellas se expresa todo lo que
pasa en la grilla.

> **Actividad.** ¿Existe algún lenguaje específico para tu área de interés? Puede ser la música,
> el diseño gráfico, la contabilidad, la edición de video, la electrónica. Si existe, te proponemos
> buscar un ejemplo de un programa escrito en él y tratar de explicar qué describe cada parte.

## 2.10. Qué cambió y qué no

Volvamos a la idea del principio: la historia de la programación como una sucesión de capas. Cada
capa le permitió a quien programaba dejar de pensar en algo. Los agentes también: con ellos se
puede dejar de pensar en la sintaxis, en la configuración de un proyecto, en cómo se llama la
función que hace tal cosa en tal biblioteca.

Pero hay una diferencia con todas las capas anteriores.

### La primera capa que no es una función

Cuando se impuso FORTRAN, los programadores pudieron dejar de leer el código de máquina que
producía el compilador. No porque se lo pidieran, sino porque el compilador seguía reglas fijas:
con el mismo programa de entrada producía siempre el mismo resultado, y si traducía bien una
construcción, la traducía bien siempre. Una vez que se comprobó que funcionaba, se pudo confiar en
él y olvidarse de la capa de abajo. Lo mismo pasó con cada capa que vino después.

Un agente no funciona así. Como viste en el capítulo 1, si le pedís lo mismo dos veces puede
escribir dos programas distintos. Que haya resuelto bien una tarea no garantiza que vaya a resolver
bien la siguiente, aunque se parezca. **Es la primera capa de la historia en la que no se puede
confiar por haberla comprobado una vez.** Por eso no alcanza con confiar en el agente: hace falta
un filtro que compruebe cada cosa que produce.

> **Leer con atención.** Las capas anteriores de la programación (ensambladores, compiladores,
> bibliotecas) siguen reglas fijas: con la misma entrada dan el mismo resultado, y por eso se puede
> confiar en ellas sin mirar lo que producen. Un agente no sigue reglas fijas. Lo que produce hay
> que comprobarlo cada vez.

### La complejidad esencial sigue en su lugar

En el capítulo 1 presentamos la distinción de Brooks entre complejidad accidental, la que viene de
las herramientas, y complejidad esencial, la del problema mismo. Brooks la usó para hacer una
predicción en 1986: que no iba a aparecer ninguna novedad, ni técnica ni de organización, que por
sí sola mejorara diez veces la productividad, la confiabilidad o la simplicidad del software en una
década (Brooks, 1986). Su argumento era que la mayor parte de la dificultad que quedaba era
esencial, y que ninguna herramienta puede eliminar la complejidad del problema.

Los agentes reducen muchísimo la complejidad accidental. Si eso alcanza para contradecir a Brooks
es una pregunta abierta, y este libro no la va a contestar. Lo que sí se puede afirmar es que la
complejidad esencial no se mueve: qué reglas tiene el problema, qué estados son válidos, qué tiene
que ser verdad siempre. Eso sigue siendo trabajo de alguien.

### La teoría y las tres deudas

También en el capítulo 1 presentamos la idea de Naur: programar es construir una teoría del
problema, y esa teoría vive en las personas, no en el código (Naur, 1985). Para Naur, un programa
cuyo equipo se dispersó está muerto, aunque siga funcionando, porque ya nadie puede cambiarlo con
criterio.

Con agentes aparece un caso que Naur no había previsto. El agente no conserva la teoría de un día
para el otro: cada vez que empieza una tarea, la reconstruye desde lo que puede leer en el código.
Y lo que puede leer es **qué** hace el programa, no **por qué** está hecho así. Si nadie más tiene
la teoría, el programa no muere cuando se dispersa el equipo: **puede nacer muerto.**

Margaret-Anne Storey propuso en 2026 una forma de nombrar estos problemas que ayuda a ordenarlos
(Storey, 2026). Distingue tres deudas, es decir, tres costos que se acumulan sin que se vean hasta
que hay que pagarlos:

| Deuda | Dónde vive | Qué la produce |
|---|---|---|
| **Técnica** | En el código | Atajos que hacen el programa difícil de cambiar |
| **Cognitiva** | En la cabeza del equipo | Código que nadie del equipo entiende del todo |
| **De intención** | En lo que falta escribir | Las razones, restricciones y decisiones que nadie dejó escritas |

Un ejemplo de la tercera, que presentó Keen (2026) y que retomamos en el webinar de Ragnagrok sobre
ingeniería con agentes: un agente
tiene que hacer pasar un test que falla, y lo logra relajando la validación de un descuento. Para
el conjunto de tests es un arreglo impecable. Para el negocio, una ruina. El agente no sabía que
esa validación existía por una razón, porque la razón no estaba escrita en ningún lado.

La conclusión del webinar es incómoda y precisa: **los agentes pueden pagar la deuda técnica
mientras aceleran las otras dos.** Pueden reorganizar código desordenado en minutos. Pero si nadie
entiende el resultado ni dejó escrito por qué las cosas son como son, la deuda cognitiva y la de
intención crecen más rápido que nunca.

### En resumen

| Cambió | No cambió |
|---|---|
| Quién escribe la mayor parte del código | Que alguien tiene que decidir qué tiene que hacer el programa |
| Cuánto cuesta producir código | Cuánto cuesta que el código sea correcto |
| La complejidad accidental, que bajó mucho | La complejidad esencial del problema |
| Que se pueda confiar en una capa por haberla comprobado | Que haga falta comprobar |
| La velocidad a la que se acumula la deuda | Quién la termina pagando |

Este libro se ocupa sobre todo de la columna de la derecha.

## Ejercitación

1. **Línea de tiempo.** La tarea es armar una línea de tiempo con diez hitos de este capítulo,
   desde 1936 hasta 2025, y escribir para cada uno, en una oración, qué detalle le permitió a quien programaba dejar de
   pensar (o qué trabajo le agregó).

2. **Verificar una fecha.** Se pide elegir tres fechas de este capítulo y verificarlas en al menos
   dos fuentes distintas. ¿Coinciden? Si alguna no coincide, ¿cuál de las fuentes te parece más
   confiable y por qué? Este ejercicio es la versión en miniatura de lo que vas a hacer con el
   código de un agente.

3. **La corrección.** Volvamos al recuadro de corrección de la sección 2.2. ¿Por qué creés que la
   versión equivocada de la historia de Turing es tan fácil de creer? ¿Qué tiene de verosímil?

4. **Backus y los agentes.** Los programadores de los años cincuenta desconfiaban de un programa
   que escribía programas. El ejercicio consiste en escribir dos párrafos: el primero explica por qué
   esa desconfianza desapareció con los compiladores; el segundo, por qué no alcanza con esperar
   que desaparezca de la misma forma con los agentes.

5. **Muestras.** Según la sección 2.8, un problema de SWE-bench cuenta como resuelto si pasan
   ciertos tests. Te proponemos inventar un ejemplo, sin código, de un cambio que haría pasar los tests de un
   problema pero que estaría mal. ¿Qué tendría que comprobar un buen filtro para rechazarlo?

6. **Un DSL de tu vida.** Una receta de cocina, una partitura y una planilla de horarios tienen
   algo de lenguaje específico de dominio. La tarea es elegir una y describir su “vocabulario”: qué cosas se
   pueden decir en ella y cuáles no. ¿Qué errores son imposibles de cometer en ese lenguaje?

7. **Las tres deudas.** Pensemos en un grupo de trabajo, un club o una familia que conozcas.
   ¿Hay alguna regla que todos cumplen pero que nadie sabe por qué existe? ¿Qué pasaría si llegara
   alguien nuevo, muy eficiente, que no conoce la razón? ¿Cómo se relaciona tu respuesta con la
   deuda de intención?

8. **La tabla.** Se pide agregar dos filas propias a la tabla “Cambió / No cambió” de la sección
   2.10, y justificar cada una.

## Lo que el agente no decide por vos

Cuánto confiar. Cada capa anterior de la historia se ganó la confianza siguiendo reglas fijas, y
por eso se pudo dejar de mirarla. Un agente no sigue reglas fijas, así que esa confianza no se gana
una vez y para siempre: se construye en cada tarea, con filtros que vos elegís. Y la teoría del
programa, las razones de por qué es como es, el agente no la conserva. Si no la tenés vos, o si no
la dejaste escrita donde se pueda comprobar, no la tiene nadie.

## Referencias

- **Amazon Web Services (2006, 14 de marzo).** Anuncio del lanzamiento de Amazon S3 (Simple
  Storage Service).
- **Anthropic (2025a, 24 de febrero).** Claude 3.7 Sonnet and Claude Code.
  https://www.anthropic.com/news/claude-3-7-sonnet
- **Anthropic (2025b, 22 de mayo).** Introducing Claude 4. https://www.anthropic.com/news/claude-4
- **Backus, J. (1978).** The History of FORTRAN I, II, and III. *ACM SIGPLAN Notices*, 13(8).
- **Beck, K. (2002).** *Test-Driven Development: By Example*. Addison-Wesley.
- **Berners-Lee, T. (1989).** Information Management: A Proposal. CERN.
- **Brooks, F. P. (1975).** *The Mythical Man-Month*. Addison-Wesley.
- **Brooks, F. P. (1986).** No Silver Bullet: Essence and Accidents of Software Engineering.
  *Proceedings of the IFIP Tenth World Computing Conference*.
- **Ceruzzi, P. E. (2003).** *A History of Modern Computing* (2.ª ed.). MIT Press.
- **Chen, M. et al. (2021).** Evaluating Large Language Models Trained on Code. arXiv:2107.03374.
- **Claessen, K. y Hughes, J. (2000).** QuickCheck: A Lightweight Tool for Random Testing of Haskell
  Programs. *ICFP 2000*.
- **Dijkstra, E. W. (1968).** Go To Statement Considered Harmful. *Communications of the ACM*,
  11(3).
- **GitHub (2021, 29 de junio).** Introducing GitHub Copilot: your AI pair programmer.
  https://github.blog/2021-06-29-introducing-github-copilot-ai-pair-programmer/
- **Hudak, P., Hughes, J., Peyton Jones, S. y Wadler, P. (2007).** A History of Haskell: Being Lazy
  with Class. *HOPL III*.
- **Jimenez, C. E. et al. (2023).** SWE-bench: Can Language Models Resolve Real-World GitHub
  Issues? arXiv:2310.06770. https://arxiv.org/abs/2310.06770
- **Kay, A. C. (1993).** The Early History of Smalltalk. *HOPL II*. *ACM SIGPLAN Notices*, 28(3).
- **Karpathy, A. (2025, 2 de febrero).** Publicación en X sobre *vibe coding*.
  https://x.com/karpathy/status/1886192184808149383
- **Keen (2026, 19 de octubre).** What Is Loop Engineering? IBM Technology (video).
- **McCarthy, J. (1960).** Recursive Functions of Symbolic Expressions and Their Computation by
  Machine, Part I. *Communications of the ACM*, 3(4).
- **Naur, P. (ed.) (1960).** Report on the Algorithmic Language ALGOL 60. *Communications of the
  ACM*, 3(5).
- **Naur, P. (1985).** Programming as Theory Building. *Microprocessing and Microprogramming*,
  15(5).
- **OpenAI (2022, 30 de noviembre).** Introducing ChatGPT. https://openai.com/index/chatgpt/
- **OpenAI (2025, 16 de mayo).** Introducing Codex. https://openai.com/index/introducing-codex/
- **Ritchie, D. M. (1993).** The Development of the C Language. *HOPL II*.
- **Sammet, J. E. (1981).** The Early History of COBOL. En R. L. Wexelblat (ed.), *History of
  Programming Languages*. Academic Press.
- **Sawady O'Connor, F.** [“El arte de construir con piezas inteligentes”](https://blog.ragnagrok.com/es/2026-04-29-el-arte-de-construir-con-piezas-inteligentes) (2026), en
  blog.ragnagrok.com. Webinar de Ragnagrok Academy sobre ingeniería de software con IA (2026).
- **Somasegar, S. (2012, 1 de octubre).** TypeScript: JavaScript Development at Application Scale.
  Blog de Microsoft.
- **Stallman, R. (1985).** The GNU Manifesto. *Dr. Dobb's Journal*, 10(3).
- **Storey, M.-A. (2026).** From Technical Debt to Cognitive and Intent Debt. arXiv:2603.22106.
- **Turing, A. M. (1936).** On Computable Numbers, with an Application to the
  Entscheidungsproblem. *Proceedings of the London Mathematical Society*, 2(42).
- **van Rossum, G., Lehtosalo, J. y Langa, Ł. (2014).** PEP 484: Type Hints.
  https://peps.python.org/pep-0484/
- **Vaswani, A. et al. (2017).** Attention Is All You Need. *NeurIPS 2017*. arXiv:1706.03762.
- **von Neumann, J. (1945).** First Draft of a Report on the EDVAC. Moore School of Electrical
  Engineering, University of Pennsylvania.

### Imágenes

- ENIAC: “Two women operating ENIAC”, Ejército de los Estados Unidos, dominio público.
  https://commons.wikimedia.org/wiki/File:Two_women_operating_ENIAC.gif
- Tarjeta de FORTRAN: “FortranCardPROJ039.agr.jpg”, Arnold Reinhold, CC BY-SA 2.5 (reducida).
  https://commons.wikimedia.org/wiki/File:FortranCardPROJ039.agr.jpg
- Grace Hopper: “Commodore Grace M. Hopper, USN (covered)”, James S. Davis, Marina de los Estados
  Unidos, dominio público (reducida).
  https://commons.wikimedia.org/wiki/File:Commodore_Grace_M._Hopper,_USN_(covered).jpg
- Xerox Alto: “Xerox Alto mit Rechner”, Joho345, dominio público (reducida).
  https://commons.wikimedia.org/wiki/File:Xerox_Alto_mit_Rechner.JPG
- Primer servidor web: “First Web Server”, Coolcaesar, CC BY-SA 3.0 (reducida).
  https://commons.wikimedia.org/wiki/File:First_Web_Server.jpg
