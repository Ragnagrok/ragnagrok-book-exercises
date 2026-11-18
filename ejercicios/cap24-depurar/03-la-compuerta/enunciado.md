# La compuerta

Capítulo 24 · Depurar

Un ejercicio de **delegar con filtro**. El arreglo lo escribe un agente; vos escribís el test que
decide si terminó.

## El aviso

> Con todos los datos en cero, el gráfico pone marcas verdes en la fila de los datos.

Es el error de la sección 24.1. Antes de pedirle el arreglo a un agente, vas a escribir lo que la
compuerta de la sección 24.6 le va a exigir: un test de regresión que falle sin el arreglo y pase
con él.

## Delegar con filtro

1. **En papel, primero.** ¿Cuál es la grilla más chica que muestra el error? Conviene escribir la
   grilla de entrada y la que tendría que quedar.
2. La tarea es escribir `regression` en [`skeleton.ts`](skeleton.ts): recibe un `chart` y tira un
   error si está mal. Rune tiene lo que necesitás: `run`, `fromText` y `expectGrid`, que compara la
   grilla final con la esperada y, si no coinciden, las muestra lado a lado.
3. El juez se corre así:

   ```sh
   pnpm judge ejercicios/cap24-depurar/03-la-compuerta
   ```

   El juez guarda siete versiones del gráfico: la que tiene el error, dos arreglos correctos
   escritos de maneras distintas, y cuatro arreglos de agentes. Los cuatro hacen desaparecer el
   aviso, y los cuatro rompen otra cosa.
4. Con sólo la grilla del aviso, ¿cuántos de los cuatro atrapás? Se pueden agregar casos de a uno,
   y para cada caso nuevo, anotar al lado qué arreglo equivocado atrapa.
5. Si tenés un agente a mano, podés darle el aviso y el código de
   [`02-ya-que-estaba`](../02-ya-que-estaba/skeleton.ts), y juzgar su arreglo con tu test.

## Para pensar

- Tu test tiene que fallar sin el arreglo. ¿Por qué esa mitad importa tanto como la otra? ¿Qué
  pasaría con un test que pasa siempre?
- Uno de los arreglos equivocados hace desaparecer el aviso sólo en la grilla del aviso. ¿A qué
  se parece, de lo que viste en el capítulo 23?
