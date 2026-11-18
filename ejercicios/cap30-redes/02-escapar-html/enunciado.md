# Escapar HTML

Capítulo 30 · Redes y la web

## El pedido

La página del taller muestra los nombres de quienes entregan, y esos nombres los escribe cualquiera
que mande un `POST /submissions`. Antes de meter un texto en el documento hay que escaparlo, para
que el navegador lo muestre como texto y no lo lea como HTML. Le pedimos a un agente `escapeHtml`;
la especificación está en [`skeleton.ts`](skeleton.ts).

## Revisar al agente

La respuesta está en [`agent.ts`](agent.ts). El agente explica por qué escapa `&` primero y dice que
lo probó con un `<script>` y con “Tom & Jerry”. **Todavía no conviene correr el juez.**

1. ¿Cuánto da, en papel, `escapeHtml("&lt;")` con el código del agente? ¿Está bien el orden de los
   reemplazos? ¿Qué pasaría si `&` fuera el último?
2. Volvamos a la página de la sección 30.6. ¿En qué lugares del documento va un texto de afuera?
   ¿Alguno está adentro de un atributo, entre comillas?
3. Se pide escribir el `<a href="…">` que quedaría con el código del agente si el texto fuera
   `x" onmouseover="alert(1)`. ¿Dónde termina el valor del atributo? ¿Qué es lo que sigue, para el
   navegador?
4. Las dos pruebas del agente, ¿podían mostrar el problema? ¿Qué tienen en común?
5. Ahora sí, podés correr el juez contra la versión del agente (en la web, con **Juzgar**; en tu
   computadora, copiando `agent.ts` en `skeleton.ts`):

   ```sh
   pnpm judge ejercicios/cap30-redes/02-escapar-html
   ```

6. Por último, la tarea es arreglar `escapeHtml` en `skeleton.ts` hasta que el juez pase entero.

## Para pensar

El último caso del juez no prueba ningún ataque en particular. Dice dos cosas sobre cualquier
texto: que después de escapar no queda ningún carácter que pueda abrir una etiqueta o cerrar un
atributo, y que leyendo las entidades se vuelve al texto original. ¿Por qué hacen falta las dos?
¿Qué función pasaría la primera y no la segunda?
