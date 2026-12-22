# Programar cuando el código lo escribe otro · el taller

El repositorio de ejercicios del libro *Programar cuando el código lo escribe otro*, de Federico
Sawady O'Connor y Pablo E. “Fidel” Martínez López (Ragnagrok). El libro se lee en
https://book.ragnagrok.com; el capítulo 3 explica cómo usar esta carpeta.

```sh
pnpm install   # baja las herramientas
pnpm test      # los tests de Rune y de los ejemplos del libro: tienen que pasar
```

| Carpeta | Qué hay |
|---|---|
| `rune/` | Rune, la biblioteca de TypeScript del libro |
| `ejemplos/` | El código de los capítulos, con los tests que comprueban lo que el texto dice |
| `ejercicios/` | Un ejercicio por carpeta: `enunciado.md`, `skeleton.ts` (lo único que se cambia) y su juez |
| `libro/` | El texto de los capítulos, que los tests de `ejemplos/` leen |

Para juzgar un ejercicio: `pnpm judge ejercicios/<capítulo>/<ejercicio>`. Para juzgar la versión
del agente que trae un ejercicio de *revisar al agente*: `pnpm judge:agent ejercicios/<…>`.
`AGENTS.md` y `.claude/` son la configuración del apéndice A.4, para trabajar con un agente.

Las soluciones no están acá, a propósito.

El código (Rune, `ejemplos/`, `ejercicios/`, `interactivo/` y la configuración) tiene licencia
MIT: ver `LICENSE`. El texto del libro (`libro/`) no: se puede leer y usar para estudiar,
pero no redistribuir ni modificar sin permiso. Las fotos de `libro/img/` tienen cada una su
propia licencia, indicada en las Referencias del capítulo que la usa.

Este taller incluye 37 capítulos y apéndices, y 83 ejercicios.
