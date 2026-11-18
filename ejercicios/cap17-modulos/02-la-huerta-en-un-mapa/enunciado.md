# La huerta en un mapa

Capítulo 17 · Módulos, interfaces y ocultamiento

## El pedido

> La huerta guarda una parcela por celda, aunque casi todas estén vacías. Cambiá la
> representación: guardá sólo las parcelas sembradas, en un `Map` por posición. La interfaz no
> cambia: mismos nombres, mismos contratos.

El contrato está en [`skeleton.ts`](skeleton.ts). Es la misma interfaz del ejercicio 01; lo que
cambia es lo de adentro.

## Revisar al agente

La respuesta del agente está en [`agent.ts`](agent.ts). Dice que la probó con la huerta del
capítulo, de 4 por 3, y que dibuja lo mismo que antes. Es verdad.

1. Antes de correr nada: ¿qué parte del archivo cambió respecto de la representación con grilla?
   ¿Cuáles de esas partes se exportan? Lo que no se exporta es lo único nuevo que hay que revisar.
2. Veamos la función `key`. Su comentario da un ejemplo. La tarea es buscar dos posiciones
   distintas que den la misma clave.
3. ¿Por qué ninguna huerta de menos de 10 por 10 puede mostrar el error?
4. El paso siguiente es correr el juez del libro contra la versión del agente. El juez tiene los
   casos de los ejercicios 01 y 03 tal cual, más uno. ¿Cuál falla? ¿Por qué los demás no podían
   fallar?
5. Queda arreglar `key` y volver a juzgar.

```sh
pnpm judge:agent ejercicios/cap17-modulos/02-la-huerta-en-un-mapa
```
