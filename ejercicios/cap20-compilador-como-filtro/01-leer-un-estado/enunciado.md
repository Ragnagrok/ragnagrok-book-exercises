# Leer un estado que viene de afuera

Capítulo 20 · El compilador como filtro

## A mano

En la sección 20.4, el cuarto caso del repositorio fuerza un valor que llega de afuera a ser un
estado: `JSON.parse(body) as Status`. Compila con `strict`, y cuando llega `"lost"` el programa
sigue como si nada. La tarea es completar en [`skeleton.ts`](skeleton.ts) la versión honesta:
`parseStatus` recibe un `unknown`, que es lo que de verdad devuelve `JSON.parse`, y describe el
estado o `undefined`.

Antes de escribir:

1. Conviene hacer la lista de valores que puede devolver `JSON.parse`: textos, números, booleanos,
   `null`, listas y objetos. ¿Cuáles de ésos son un `Status`?
2. Podés probar escribir `return value;` sin ningún chequeo y leer el error del compilador. ¿Qué te
   pide?

```sh
pnpm judge ejercicios/cap20-compilador-como-filtro/01-leer-un-estado
```

## Para pensar

Con `unknown`, el compilador no te deja hacer nada con el valor hasta que lo mires. Con `any`, te
deja hacer todo. ¿Cuál de los dos te parece más cómodo para un agente que quiere terminar rápido?
¿Cuál te conviene a vos?
