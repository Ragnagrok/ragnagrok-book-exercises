# La consulta del agente

Capítulo 29 · Persistencia y bases de datos

## El pedido

La página de entregas del taller tiene tres filtros que la persona escribe en un formulario:
estudiante, ejercicio y si aprobó. Le pedimos a un agente una función que arme la consulta. No
la ejecuta: devuelve el texto (`sql`) y los valores que van en cada `?` (`params`), listos para
`db.prepare(sql).all(...params)`. La especificación está en [`skeleton.ts`](skeleton.ts).

## Revisar al agente

La respuesta está en [`agent.ts`](agent.ts). El agente dice que todos los filtros son seguros y que
lo probó con tres combinaciones. **Todavía no conviene correr el juez.**

1. Para cada filtro, ¿cómo llega su valor a la base? ¿Adentro del texto o como parámetro?
2. Se pide escribir en papel el `sql` que arma el agente para `{ student: "D'Angelo" }`. ¿Cuántas
   comillas hay? SQLite escribe una comilla adentro de un texto duplicándola (`'D''Angelo'`), no con
   una barra. ¿Dónde termina el texto que el agente cree que armó?
3. Ahora, lo mismo con `{ student: "' OR 1=1 --" }`. ¿Qué filas devolvería? (En la sección 29.7 está
   la respuesta de SQLite a una consulta igual.)
4. Las tres pruebas del agente, ¿podían mostrar este error? ¿Por qué no?
5. Ahora sí, podés correr el juez contra la versión del agente (en la web, con **Juzgar**; en tu
   computadora, copiando `agent.ts` en `skeleton.ts`):

   ```sh
   pnpm judge ejercicios/cap29-persistencia/02-la-consulta-del-agente
   ```

   ¿Qué casos pasa? ¿Cuál es el primero que falla y qué dice?
6. Por último, la tarea es arreglar `findSubmissions` en `skeleton.ts` hasta que el juez pase
   entero.

## Para pensar

El juez no ejecuta ninguna consulta. Sólo mira que el texto no cambie con los valores y que cada
valor viaje como parámetro. ¿Por qué alcanza con eso? ¿Qué tendría que hacer un juez que, en vez
de mirar la forma de la consulta, buscara nombres “peligrosos”? ¿Cuántos tendría que imaginar?
