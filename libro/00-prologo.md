---
capitulo: 0
titulo: "Prólogo"
bajada: "De dónde sale este libro, a quién le debe sus ideas y por qué hacía falta escribirlo ahora."
estado: borrador
publicar: true
---

# Prólogo

Este libro tiene una historia más larga que la de los agentes que escriben código.

En 2012, Pablo E. Martínez López, a quien todos conocemos como Fidel, Eduardo Bonelli y yo
escribimos un artículo con un título que todavía me gusta: *El nombre verdadero de la
programación* (Martínez López, Bonelli y Sawady O'Connor, 2012). Ahí pusimos por escrito las bases
conceptuales del primer curso de programación que dábamos en la Universidad Nacional de Quilmes.
La idea central era que enseñar a programar no es enseñar un lenguaje, sino enseñar a abstraer:
a nombrar las partes de un problema, a pensar qué describe un programa antes que qué pasos
ejecuta, y a decir con precisión qué necesita cada parte para funcionar.

Al año siguiente, Fidel y yo escribimos juntos un libro de introducción a la programación para la
Universidad Virtual de Quilmes (Martínez López y Sawady O'Connor, 2013). Estaba pensado para una
carrera de arte y tecnología, y llevaba esas ideas a personas que no iban a dedicarse a
programar, pero que iban a trabajar con quienes programan. Di clases con ese libro durante
años, y los errores que cometían mis estudiantes me enseñaron más que el libro mismo.

**Muchas de las ideas de este libro salen de ahí.** La abstracción como eje de todo. La
diferencia entre una expresión, que describe un valor, y un comando, que cambia algo. Pensar las
subtareas antes de escribir una sola línea. Las precondiciones como parte de lo que un programa
promete. Leer un programa por lo que describe, y no siguiendo paso a paso lo que la máquina hace.
También salen de lo que Fidel siguió escribiendo después: su libro *Las Bases Conceptuales de la
Programación*, al que este libro le hace un homenaje en el subtítulo, y su trabajo sobre por qué
programar es mucho más que secuenciar comandos (Martínez López, 2021). Fidel sostuvo esas ideas
cuando no estaban de moda, y le debo haberlas aprendido.

Este libro no copia ninguno de esos textos. Las ideas están reescritas desde cero, con ejemplos
nuevos, en otro lenguaje y para otro mundo. Lo que esté mal dicho acá es responsabilidad mía.

## Por qué ahora

Cuando escribimos aquel libro, programar consistía, sobre todo, en escribir código. Hoy una parte
cada vez más grande del código la escriben agentes: programas que reciben un pedido en castellano
y devuelven otro programa. Eso no volvió viejas las ideas de 2012. Las volvió urgentes.

Si escribir código se abarató, lo que queda caro es saber qué tiene que hacer un programa,
reconocer si lo que llegó lo hace y construir las comprobaciones que lo deciden sin depender de
que alguien lo mire línea por línea. Para todo eso hacen falta exactamente las herramientas que
aquel curso quería enseñar: abstraer, especificar, leer con criterio. Lo que cambió es para qué
las necesitás.

La otra fuente de este libro son los artículos que vengo escribiendo en
[blog.ragnagrok.com](https://blog.ragnagrok.com) sobre ingeniería de software cuando el que
escribe el código es una máquina. Varios capítulos retoman esos artículos, y cada uno los cita.
Ahí están los experimentos completos, con su código, para quien quiera comprobar lo que el libro
afirma.

## Cómo está escrito

Todo el código del libro compila y está probado. Cada vez que el texto dice que algo funciona,
que algo falla o que el compilador rechaza algo, hay un programa en el repositorio del libro que
lo comprueba. No es una formalidad: es lo mismo que el libro te va a pedir a vos con el código
que escriba un agente. El código está en inglés, para que lo pueda leer cualquiera; la prosa,
los conceptos y las explicaciones están en castellano.

El libro se escribe en público, en [book.ragnagrok.com](https://book.ragnagrok.com). Los capítulos
marcados como borrador van a cambiar. Si encontrás un error, algo que no se entiende o algo que
falta, podés escribirme a consultas@ragnagrok.com. Cuando una corrección cambie lo que el libro decía,
va a quedar a la vista, con su fecha.

## Agradecimientos

A Fidel, por las ideas de las que sale casi todo esto, y por haberme enseñado a enseñarlas. A
Eduardo Bonelli, por aquel primer artículo. A Carlos Lombardi, que escribió el capítulo de bases
de datos del libro de 2013 y cuyo enfoque sigue presente en la parte de este libro que trata
sobre persistencia. Y a mis estudiantes de la UNQ y de la UVQ, cuyos errores aparecen,
transformados en ejercicios, a lo largo de todo el libro.

Federico Sawady O'Connor
Córdoba, noviembre de 2026

## Referencias

- **Martínez López, P. E.** *Las Bases Conceptuales de la Programación*. Universidad Nacional de
  Quilmes.
- **Martínez López, P. E. (2021).** Programar es mucho más que solamente secuenciar comandos.
  *Actas de las JADiCC 2021*.
- **Martínez López, P. E., Bonelli, E. A. y Sawady O'Connor, F. A. (2012).** El nombre verdadero
  de la programación. Una concepción de enseñanza de la programación para la sociedad de la
  información. *41 JAIIO, Simposio sobre la Sociedad de la Información (SSI)*.
- **Martínez López, P. E. y Sawady O'Connor, F. A. (2013).** *Introducción a la Programación para
  la Licenciatura en Artes y Tecnologías*. Universidad Nacional de Quilmes.
