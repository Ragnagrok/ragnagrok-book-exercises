# Una noche de más

Capítulo 17 · Módulos, interfaces y ocultamiento

## Delegar con filtro

Le vamos a pedir a un agente `water` y `nextDay`, con los contratos que están en
[`skeleton.ts`](skeleton.ts). Tu trabajo es el juez, y con una restricción: **sólo podés usar lo
que el módulo exporta**. Nada de mirar `garden.plots`. El juez es el primer usuario del módulo.

1. Para empezar, la tarea es escribir en papel entre cuatro y seis casos. Para cada uno: qué
   funciones llamás, en qué orden, y qué tiene que dar lo que observás (`draw`, `isReadyAt`,
   `readyCount`).
2. Conviene releer el contrato de `nextDay`: “every watered plant grows one day, and everything is
   dry again”. Son dos promesas. ¿Tenés un caso para cada una?
3. Para cada caso, vale la pena anotar qué error de un agente atraparía. Si no se te ocurre ninguno,
   el caso probablemente sobra.
4. Recién después, llega el momento de leer la respuesta del agente en [`agent.ts`](agent.ts). Su
   comentario dice que la probó: siembra una lechuga, la riega todos los días y a la tercera mañana
   está lista. Es verdad. ¿Alguno de tus casos la rechaza?
5. Por último, podés comparar tus casos con los de [`judge.ts`](judge.ts).
