# El generador del agente

Capítulo 22 · Propiedades y generadores

## El pedido

Un agente escribió `applyDiscount(items, discountPct)`, que calcula el total de un carrito con un
descuento en porcentaje. Le pedimos que escribiera también sus propiedades, y escribió dos que
están bien:

- el total nunca es negativo;
- el total nunca es mayor que el subtotal.

Las corrió con fast-check y pasaron. La función, sin embargo, tiene un error: no comprueba que
el descuento esté entre 0 y 100.

## Revisar al agente

Las propiedades no las vas a tocar. Lo que el agente eligió, y lo que vas a revisar, es el
**generador de los descuentos**: los límites de `fc.integer`, en [`agent.ts`](agent.ts).
**Conviene no correr el juez todavía.**

1. Empecemos por la firma: `discountPct: number`. ¿Qué valores deja pasar el tipo? ¿Cuáles genera el
   agente?
2. ¿Con qué descuento el total sale negativo? ¿Y mayor que el subtotal? ¿Alguno de esos
   descuentos puede salir del generador del agente?
3. El agente escribió en un comentario por qué eligió esos límites. ¿Es una razón sobre la
   función o sobre lo que el agente supone que le van a pasar?
4. Ahora sí, podés juzgar la versión del agente (en la web, con **Juzgar**; en tu computadora,
   copiando `agent.ts` en `skeleton.ts`):

   ```sh
   pnpm judge ejercicios/cap22-propiedades/02-el-generador-del-agente
   ```

5. Se pide cambiar los límites hasta que el juez pase entero. El juez también exige que el generador
   siga incluyendo los descuentos válidos, de 0 a 100: un generador que sólo prueba lo inválido
   tampoco sirve.

## Para pensar

Es el error que tenía la primera versión del artículo “QuickCheck vs. testing tradicional”, y que
se corrigió al convertirlo en código que corre. ¿Por qué un generador escrito con los mismos
supuestos que el código no puede encontrar lo que esos supuestos esconden?
