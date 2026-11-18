# El oráculo

Capítulo 27 · Núcleo y cáscara

Un ejercicio de **delegar con filtro**: vos escribís el oráculo; el servicio lo escriben agentes.

## El pedido

Vamos a delegar en un agente el servicio de gift cards: vender una tarjeta, canjear, revertir el
último canje, vencerla y consultar el saldo. Antes de pedirlo, escribimos **qué tiene que
contestar**, como un modelo que nunca se pone en producción. Las reglas:

1. **El saldo** se puede consultar siempre, en cualquier estado: la respuesta es `funds` con el
   saldo. Es el único comando que vale en cualquier estado.
2. **Vender** una tarjeta disponible la deja vendida, con ese monto de saldo y sin canjes. La
   respuesta es `ok`. Vender una tarjeta que no está disponible (vendida o vencida) contesta
   `alreadySold`.
3. **Canjear** un monto de una tarjeta vendida le resta ese monto al saldo y lo anota como el
   canje más reciente: `ok`. Se puede canjear todo el saldo. Si el monto es mayor que el saldo,
   contesta `insufficient` y no cambia nada.
4. **Revertir** en una tarjeta vendida deshace el canje más reciente que todavía no se revirtió:
   le devuelve ese monto al saldo (`ok`). Si no queda ningún canje por revertir, contesta
   `nothingToReverse`. Un canje revertido no se vuelve a revertir.
5. **Vencer** una tarjeta vendida la deja vencida: `ok`.
6. A una tarjeta **disponible**, cualquier cosa que no sea vender o consultar el saldo contesta
   `notSold`.
7. A una tarjeta **vencida** no se le hace nada: cualquier cosa que no sea vender o consultar el
   saldo contesta `isExpired`.

## Qué hay que hacer

La tarea es escribir `model(command, card)` en [`skeleton.ts`](skeleton.ts): la respuesta al comando
y cómo queda la tarjeta. Tiene que ser pura: no cambia la tarjeta que recibe, devuelve otra.

El juez pone tu modelo **en lockstep** con cuatro servicios que escribieron agentes: genera dos
mil secuencias de comandos, se las manda a tu modelo y a cada servicio, y compara las respuestas
una por una. Uno de los servicios sigue las reglas; los otros tres tienen un error cada uno. Tu
modelo tiene que coincidir con el primero en todas las secuencias y discrepar con cada uno de los
otros en alguna.

```sh
pnpm judge ejercicios/cap27-nucleo-y-cascara/03-el-oraculo
```

Si un caso falla, el mensaje dice la secuencia y las dos respuestas. Antes de cambiar tu modelo,
conviene decidir quién tiene razón según las reglas: a veces es el servicio.

## Después, con un agente de verdad

Si tenés un agente, podés pedirle el servicio con el enunciado de arriba (sin tu modelo) y ponerlos
en lockstep, con el `Lockstep` del capítulo. Una condición: **el modelo no lo toca el agente que
implementa**. Si puede editarlo, un desacuerdo se puede resolver de cualquiera de los dos lados.

## Para pensar

- La regla 7 es una decisión de negocio, no una consecuencia de las otras. ¿Qué pasaría con el
  oráculo si no la hubieras escrito? ¿Y con el servicio?
- Tu modelo y el servicio correcto los escribieron personas distintas a partir del mismo texto.
  ¿Qué clase de error no puede encontrar este juez?
