# Listas para cosechar

Capítulo 13 · De la grilla a los datos: registros

## Delegar con filtro

Queremos saber cuántas parcelas de un cultivo se pueden cosechar hoy. El contrato de
`readyCount(garden, crop)` está en [`skeleton.ts`](skeleton.ts). Esta vez la función la escribe un
agente. Lo tuyo es el juez.

1. Para empezar, la tarea es escribir en papel entre cuatro y siete casos: para cada uno, la huerta
   (qué hay en cada parcela, con sus días), el cultivo que se pregunta y el número esperado.
2. Para cada caso, conviene anotar qué error de un agente atraparía, usando lo que ya sabés de los
   capítulos 10 y 11: ¿recorre todas las filas y todas las columnas? ¿Y si la huerta no es cuadrada?
   ¿Dónde empieza el acumulador? Y una pregunta nueva: el contrato dice “al menos
   `daysToHarvest(crop)` días”. ¿Qué caso mira justo ese borde?
3. Recién después, llega el momento de leer la respuesta del agente en [`agent.ts`](agent.ts). Dice
   que la probó con la huerta del capítulo después de seis días de riego, y es verdad. El paso
   siguiente es correr tus casos contra ella (en la versión web, con **Juzgar** en el bloque del
   agente). ¿Alguno la rechaza?
4. Por último, podés comparar tus casos con los de [`judge.ts`](judge.ts). ¿Cuál de los del libro no
   se te había ocurrido?

## Para pensar

“Seis días” es un número cómodo: todos los cultivos ya pasaron su día de cosecha. ¿Qué número de
días habría hecho que la prueba del agente lo delatara? ¿Por qué un agente tiende a probar con
números cómodos?
