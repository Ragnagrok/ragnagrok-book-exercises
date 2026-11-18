# Ordenar por nota

Capítulo 25 · Especificar: decir qué tiene que ser verdad

Un ejercicio de **revisar al agente**. El agente cumplió todo lo que le pidieron. El problema es
lo que no le pidieron.

## El pedido que recibió el agente

> Ordená los alumnos por nota, de mayor a menor. Ejemplos:
>
> - `[Ana 7, Eva 9, Juan 4]` da `[Eva 9, Ana 7, Juan 4]`;
> - `[Luis 6, Sol 10]` da `[Sol 10, Luis 6]`.

El agente escribió [`agent.ts`](agent.ts) y lo probó con los dos ejemplos y con una propiedad
propia: que cada nota del resultado sea mayor o igual que la siguiente. Las tres cosas pasan.

## La especificación completa

Es la que está en el comentario de `rank` en [`skeleton.ts`](skeleton.ts):

- **Precondición:** cada nota es un entero de 1 a 10, o `undefined` si el alumno todavía no
  tiene nota.
- **Resultado:** los mismos alumnos, sin perder ni agregar ninguno; por nota de mayor a menor;
  con la misma nota, por nombre en orden alfabético; los que no tienen nota, al final, también por
  nombre. No cambia la lista que recibe.

## Revisar al agente

**Conviene no correr el juez todavía.**

1. En el comentario del agente hay una frase que toma una decisión que el pedido no tomaba.
   ¿Cuál es? ¿El pedido decía algo de los alumnos sin nota?
2. ¿Qué hace `sort` con dos alumnos de la misma nota? (Desde 2019, el estándar de JavaScript exige
   que `sort` sea *estable*: deja los empates en el orden en que llegaron.) ¿Es eso lo que dice la
   especificación completa?
3. Te proponemos escribir en papel qué devuelve el agente para `[Luis 8, Eva 9, Ana 8]` y para
   `[Sol -, Juan 4, Ana -]`, donde `-` quiere decir sin nota.
4. ¿Cuál de las propiedades de la especificación habría atrapado el primer error aunque nadie
   hubiera pensado en los alumnos sin nota?
5. Llegó el momento de juzgar la versión del agente (en la web, con **Juzgar**; en tu computadora,
   copiando `agent.ts` en `skeleton.ts`):

   ```sh
   pnpm judge ejercicios/cap25-especificar/02-ordenar-por-nota
   ```

6. La tarea es arreglar `rank` hasta que el juez pase entero. Una función de comparación con cuatro
   casos, como la tabla del ejercicio 01, alcanza.

## Para pensar

El agente no se equivocó respecto del pedido que recibió: cumplió los dos ejemplos y su propia
propiedad. ¿De quién es el error? ¿Qué parte de la especificación completa podrías haber escrito
antes de pedirle nada?
