# La ronda de mate

Capítulo 18 · Objetos

## A mano

Una ronda de mate tiene un cebador, que siempre es el primero, y gente que se suma y se va. El mate
pasa en orden, y después del último vuelve al cebador. La tarea es completar la clase `MateRound` de
[`skeleton.ts`](skeleton.ts). Lo que está en el esqueleto es su cara pública; los campos privados
(con `#`) los elegís vos.

Antes de escribir, conviene anotar en papel:

1. Qué tiene que recordar una ronda entre una llamada y la siguiente. Ese es su estado: cada cosa
   va a ser un campo privado.
2. Qué tiene que ser verdad de esos campos siempre, entre una llamada y otra (por ejemplo: dónde
   está el cebador; entre qué valores puede estar “a quién le toca”).
3. Para `leave`, tres dibujos: se va alguien que ya tomó en esta vuelta, se va el que seguía, y se
   va el último justo cuando le tocaba. ¿Quién recibe el mate después, en cada caso? Y uno para
   `join`: si alguien se suma justo cuando terminó una vuelta, ¿le toca ya o después del cebador?
   El contrato no lo dice; el juez del libro lo decide en un caso. ¿Cuál?
4. `people()` devuelve una lista. Si devolvieras tu campo privado tal cual, ¿qué podría hacer con
   él quien la recibe?

```sh
pnpm judge ejercicios/cap18-objetos/01-la-ronda-de-mate
```
