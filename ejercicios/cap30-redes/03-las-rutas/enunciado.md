# Las rutas

Capítulo 30 · Redes y la web

Un ejercicio de **delegar con filtro**. Antes de que el agente escriba el servidor, vos escribís
la especificación, en forma de ejemplos: un pedido y el código de estado con el que tiene que
contestar.

## El pedido que le vas a dar al agente

Está completo en [`skeleton.ts`](skeleton.ts). En resumen: `GET /`, `GET /exercises` y
`GET /submissions` contestan 200; `GET /exercises/<id>`, 200 o 404 según exista el ejercicio;
`POST /submissions`, 201 con una entrega buena de un ejercicio que existe, 400 si el cuerpo no es
JSON o no es una entrega, y 404 si el ejercicio no existe. Cualquier otro método en esas rutas, 405;
cualquier otra ruta, 404.

## Delegar con filtro

1. **Para empezar, tus ejemplos** van en `skeleton.ts`, antes de pedirle nada a nadie. Cada uno es
   un pedido (método, ruta y cuerpo; el cuerpo vacío es `""`) y el estado que tiene que contestar el
   servidor.
2. Para cada ejemplo, conviene anotar en papel **qué error atraparía**. Si no se te ocurre ninguno,
   el ejemplo es igual a otro que ya tenés.
3. Después, podés correr el juez:

   ```sh
   pnpm judge ejercicios/cap30-redes/03-las-rutas
   ```

   El juez guarda cinco servidores escritos para este pedido. Todos contestan bien a los pedidos
   que uno prueba primero, y cada uno se equivoca en un detalle distinto. Cada caso del juez te dice
   si tus ejemplos rechazan uno de ellos.
4. Si alguno se te escapa, todavía no conviene abrir `judge.ts`. Es mejor leer el nombre del caso y
   pensar qué pedido lo haría contestar otra cosa.
5. Si tenés un agente a mano, podés pasarle el pedido, pedirle el núcleo (`route`, como en la
   sección 30.4) y probarlo con tus ejemplos. ¿Lo rechazó alguno?

## Para pensar

Dos de los cinco servidores contestan un código de la familia equivocada: un 500 donde el error era
del cliente, y un 404 donde la ruta existía. Para la persona que mira la página da casi lo mismo.
¿Para quién no da lo mismo? Pensemos en un programa (o un agente) que decide si reintentar según el
código que recibe.
