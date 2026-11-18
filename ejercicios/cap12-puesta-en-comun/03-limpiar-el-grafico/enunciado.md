# Limpiar el gráfico

Capítulo 12 · Puesta en común

## Delegar con filtro

Queremos un procedimiento que deje la grilla como estaba antes de graficar: sin las barras y sin
la marca verde, con los datos intactos. El contrato está en [`skeleton.ts`](skeleton.ts). Esta
vez no lo escribís vos: lo va a escribir un agente. Tu trabajo es el filtro.

1. Para empezar, te proponemos escribir en papel entre cuatro y seis casos para el juez: la grilla de antes y la de después.
   Las grillas que produce `chart` son un buen punto de partida, pero conviene leer el contrato: dice “every blue and green
   mark off **the grid**” (todas las marcas azules y verdes de la grilla), no “las que dibuja
   `chart`”.
2. Para cada caso, ¿qué error de un agente atraparía? Si no se te ocurre ninguno, el caso
   probablemente sobra.
3. Recién después, la respuesta del agente, en [`agent.ts`](agent.ts). Su comentario dice que
   la probó sobre el gráfico del capítulo, y es verdad. Si corrés tus casos contra ella (en la versión
   web, con **Juzgar** en el bloque del agente), ¿alguno la rechaza?
4. Si comparás tus casos con los de [`judge.ts`](judge.ts), ¿cuál de los del libro no se te había
   ocurrido? ¿Cuál de los tuyos no está en el libro?
