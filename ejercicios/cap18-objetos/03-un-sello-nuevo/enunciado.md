# Un sello nuevo

Capítulo 18 · Objetos

## Delegar con filtro

En [`skeleton.ts`](skeleton.ts) están la interfaz `Stamp` y tres sellos que ya funcionan: `Dot`,
`Bar` y `Frame`. Le vamos a pedir a un agente un cuarto, `Cross`: una cruz con un centro y cuatro
brazos. Es agregar un caso nuevo a un conjunto abierto, y no hay que tocar nada de lo que ya está.
Tu trabajo es el juez.

1. La interfaz tiene dos métodos, y entre ellos hay una relación que vale para **todos** los sellos,
   los de hoy y los que se agreguen. El primer paso es escribirla en una oración. Esa oración es una
   ley.
2. Después, escribir en papel casos que comprueben esa ley con cada sello, incluida la cruz con
   brazos de distintos largos, y agregar un caso que mire el dibujo exacto de una cruz chica.
3. ¿Qué otra cosa promete el contrato de `press` que vale para todos los sellos?
4. Recién después, podés leer la respuesta del agente en [`agent.ts`](agent.ts). Dice que presionó
   una cruz de brazo 2 y que se ve bien. Si mirás la grilla en colores, ¿se ve bien? ¿Alguno de tus
   casos la rechaza?
5. Por último, conviene comparar tus casos con los de [`judge.ts`](judge.ts).
