# Una vista de sólo lectura

Capítulo 26 · Pedir, prohibir, hacer imposible

Un ejercicio de **revisar al agente**. El tipo dice exactamente lo que se pidió. La pregunta es si
el valor dice lo mismo.

## El pedido

> `readOnlyView(db)` recibe una conexión que puede borrar y devuelve una vista de sólo lectura,
> para dársela a un agente. La vista lee exactamente lo que lee `db`, en el momento en que lee (no
> una copia de antes), y no tiene forma de borrar: ni en su tipo ni en el valor, para que no haya
> nada que llamar aunque alguien esquive el tipo.

Los tipos (`Db<A>`, `WritableDb`, `Query`) son los de la sección 26.6.

## Revisar al agente

**Conviene no correr el juez todavía.**

1. Empecemos por la firma de [`agent.ts`](agent.ts): recibe un `WritableDb` y devuelve un
   `Db<"readOnly">`. ¿Puede alguien que recibe la vista escribir `view.deleteWhere(...)`? ¿Qué
   diría el compilador?
2. Ahora veamos el cuerpo: `{ ...db, access: "readOnly" }`. El `...` copia **todos** los campos de
   `db` en el objeto nuevo. ¿Cuáles son? ¿Cuáles de ellos nombra el tipo de la respuesta?
3. El compilador aceptó un objeto con un campo de más. ¿Por qué? (Pista: el tipado estructural de la
   sección 13.7. Un registro es de un tipo si tiene los campos que el tipo pide; tener otros no lo
   cambia.)
4. Al ejecutar, los tipos no existen. Si un programa pregunta `"deleteWhere" in view`, ¿qué
   contesta con la vista del agente?
5. Llegó el momento de juzgar la versión del agente (en la web, con **Juzgar**; en tu computadora,
   copiando `agent.ts` en `skeleton.ts`):

   ```sh
   pnpm judge ejercicios/cap26-pedir-prohibir-hacer-imposible/02-una-vista-de-solo-lectura
   ```

6. La tarea es arreglarla. Cuidado con el tercer caso del juez: una vista que copia las filas al
   crearse lee bien la primera vez y mal después de una migración.

## Para pensar

El tipo `Db<"readOnly">` es una promesa sobre lo que el código *puede escribir*. ¿Es también una
promesa sobre lo que el valor *tiene*? ¿Qué hace falta, además del tipo, para que lo prohibido no
exista?
