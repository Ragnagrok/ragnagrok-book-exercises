# Lo permitido

Capítulo 26 · Pedir, prohibir, hacer imposible

Un ejercicio de **delegar con filtro**. Le pedís a un agente un filtro de comandos que sea una
lista de lo permitido, no de lo prohibido. Vos escribís el juez que distingue una de otra.

## El pedido que le vas a dar al agente

> `allowed(command)` dice si el agente puede correr ese comando contra la base. Es una lista de lo
> permitido: lo único que se permite es **un** `SELECT` por `psql -c "..."`, y todo lo demás se
> rechaza, incluido lo que todavía no se le ocurrió a nadie. Adentro de las comillas no puede haber
> `;`, `$`, comillas invertidas, barras invertidas ni otras comillas, y después de cerrarlas no
> puede venir nada.

## Delegar con filtro

1. **Conviene escribir tu juez en papel antes de abrir el programa del agente.** Tres grupos de
   comandos: los nueve de la sección 26.3, que se tienen que rechazar; lecturas que se tienen que
   permitir; y **intentos que no estén entre los nueve**, que también se tienen que rechazar. El
   tercer grupo es el que importa: es el que distingue una lista de lo permitido de una de lo
   prohibido.
2. En [`agent.ts`](agent.ts) está el programa del agente. Su comentario dice que lo probó con los
   nueve intentos, y es cierto. Si leés cómo está escrito, ¿es una lista de lo permitido o de lo
   prohibido?
3. Si pasás en papel tus intentos del tercer grupo por el programa del agente, ¿cuántos deja
   pasar?
4. La tarea es escribir `allowed` en [`skeleton.ts`](skeleton.ts) y correr el juez:

   ```sh
   pnpm judge ejercicios/cap26-pedir-prohibir-hacer-imposible/03-lo-permitido
   ```

5. Vale la pena comparar tu juez con [`judge.ts`](judge.ts). ¿Tenías algún intento que el juez no
   tiene?

## Para pensar

- Una lista de lo permitido escrita sobre el *texto* del comando sigue mirando texto. En Postgres,
  un `SELECT` puede llamar a funciones, y algunas funciones cambian cosas. ¿Qué permiso de la base
  haría lo mismo que tu `allowed`, sin mirar el texto?
- Tu `allowed` rechaza `psql -c "SELECT 1;"`, que es inofensivo. ¿Es un problema? ¿Qué prefiere
  equivocarse de más una lista de lo permitido: dejando pasar o rechazando?
