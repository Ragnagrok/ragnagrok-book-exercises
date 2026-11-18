# De banderas a estados

Capítulo 14 · Variantes: estados que no pueden existir

## Delegar con filtro

Un programa viejo guarda las conexiones como registros con una bandera y dos campos opcionales
(`ConnectionFlags`). El programa nuevo usa la variante `Connection` de la sección 14.6. Hace falta
una función que traduzca: `fromFlags(flags)` describe el estado que representa un registro viejo, o
`undefined` si el registro es ilegal. El contrato está en [`skeleton.ts`](skeleton.ts). La función
la escribe un agente; lo tuyo es el juez.

1. **Contar el espacio.** ¿Cuántas formas distintas puede tener un `ConnectionFlags`, si sólo
   importa si cada campo opcional está o no está? La tarea es escribir una tabla con una fila por
   forma y, para cada una, qué tiene que describir `fromFlags`.
2. Esa tabla **es** tu juez. ¿Es una muestra o es todo el espacio? (Pensemos qué queda afuera: el
   número del socket, la clase de error.)
3. Recién después, llega el momento de leer la respuesta del agente en [`agent.ts`](agent.ts). Dice
   que la probó así: para cada estado `c`, `fromFlags(toFlags(c))` devuelve `c`. Es cierto. Conviene
   ejecutarla en papel contra cada fila de tu tabla. ¿Alguna la rechaza?
4. Por último, podés comparar tu tabla con [`judge.ts`](judge.ts).

## Para pensar

La prueba del agente recorre todos los estados de la variante, y aun así deja pasar un error.
¿Qué registros nunca aparecen en esa prueba? ¿Por qué una prueba que sale de los estados legales
no puede encontrar un error en el tratamiento de los ilegales?
