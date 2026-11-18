---
capitulo: 101
titulo: "Apéndice A. Herramientas del año"
parte: "Apéndices"
bajada: "Las herramientas concretas con las que se hacen los ejercicios del libro: el taller básico, Claude Code y Codex. Cómo se instalan, cómo se les da una carpeta de ejercicio y cómo se les recortan los permisos."
estado: borrador
publicar: true
---

# Apéndice A. Herramientas del año

> **Estado a noviembre de 2026; esto es lo que más rápido envejece.** Todo lo que sigue describe las
> herramientas tal como estaban el 16 de noviembre de 2026, con las versiones que se indican. Los
> conceptos del cuerpo del libro (repositorio, tarea, juez, diff, permisos) no dependen de esto; los
> nombres de las órdenes y de las opciones, sí. Si algo de acá no funciona como se describe, lo que
> cambió es la herramienta: conviene buscar la página oficial que se cita al final de cada sección,
> y quedarse con la idea.

Este apéndice es el único lugar del libro donde se enseñan órdenes de una herramienta comercial.
El cuerpo nombra a Claude Code o a Codex como ejemplos, pero se apoya en lo que tienen en común:
un agente de programación **lee y modifica archivos de una carpeta, ejecuta órdenes en una terminal
y lee lo que esas órdenes contestan**. Todo lo demás es la forma en que cada uno lo ofrece.

## A.1. El taller básico

| Herramienta | Para qué | Cómo comprobar que está | Versión con la que se verificó el libro |
|---|---|---|---|
| Node | Ejecutar TypeScript y las herramientas | `node --version` | v24.18.0 |
| pnpm | Instalar las herramientas de cada proyecto | `pnpm --version` | 10.33.2 |
| git | Historia de cambios | `git --version` | 2.34.1 |
| Un editor | Escribir y leer código | — | Visual Studio Code, por ejemplo |

- **Windows.** Conviene usar WSL (Windows Subsystem for Linux) y trabajar siempre desde su terminal:
  los dos agentes de este apéndice funcionan mejor ahí, y las órdenes del libro son las de Linux. Se
  instala abriendo PowerShell como administrador y escribiendo `wsl --install`; después hay que
  reiniciar. Instala Ubuntu y pide Windows 10 versión 2004 o posterior, o Windows 11. Todo lo demás
  de esta sección se hace adentro de la terminal de Ubuntu.
- **Node.** De nodejs.org/en/download, eligiendo una versión **LTS** (de soporte largo). En
  noviembre de 2026 hay tres con soporte: la 22, la 24 y la 26. El libro se verificó con la 24.
- **pnpm.** Con Node ya instalado, `npm install -g pnpm@10` instala la misma versión mayor con la
  que se verificó el libro. La versión actual de pnpm es la 12; el libro todavía no se probó con
  ella.
- **git.** En Ubuntu (y en WSL) viene instalado o se instala con `sudo apt install git`. En macOS,
  la primera vez que escribís `git` el sistema ofrece instalar las herramientas de línea de
  órdenes.

El capítulo 3 explica qué hace cada una y cómo se usan en el libro.

## A.2. Claude Code

Claude Code es el agente de terminal de Anthropic. Versión al escribir: **2.1.325**.

### Instalarlo y arrancarlo

En macOS, Linux y WSL:

```sh
curl -fsSL https://claude.ai/install.sh | bash
```

Después, en una terminal nueva, `claude --version` comprueba la instalación. Para arrancar una
sesión, se escribe `claude` en la carpeta del repositorio. La primera vez pide iniciar sesión en el
navegador. Hace falta una cuenta paga: según la documentación oficial, el plan gratuito de claude.ai
no incluye Claude Code. `claude doctor` revisa la instalación y los archivos de configuración sin
abrir una sesión.

La primera vez que lo abrís en una carpeta, te pregunta si confiás en ella. Hasta que digas que sí,
ignora los permisos que esa carpeta otorga en su configuración (lo comprobamos con `claude doctor`
en una carpeta nueva: avisa que deja de lado las reglas `allow` “porque el espacio de trabajo no es
de confianza”). Es una buena costumbre: un repositorio ajeno no se da permisos a sí mismo.

### Instrucciones: `CLAUDE.md` o `AGENTS.md`

Al empezar cada sesión, Claude Code lee un archivo de instrucciones del proyecto: `CLAUDE.md` en la
raíz del repositorio (o en `.claude/CLAUDE.md`). Si no hay ninguno, desde la versión 2.1.277 lee
`AGENTS.md`, que es el nombre que usan Codex y otros agentes. `/init`, dentro de una sesión, genera
un `CLAUDE.md` inicial mirando el repositorio.

Es el lugar para lo que el agente tiene que saber del proyecto: cómo se corre el juez, qué no
tocar. Pero la documentación oficial lo dice sin vueltas: estas instrucciones son contexto, no
configuración que se haga cumplir. **Un `CLAUDE.md` es un *pedido*, en el sentido del capítulo 26:
el agente lo lee, pero nada lo obliga.**

### Modos de permiso

`--permission-mode` elige cuánto pregunta antes de actuar. Dentro de una sesión, el modo se cambia
con Mayúsculas+Tab; para que una carpeta arranque siempre en un modo, se pone `defaultMode` en su
configuración.

| Modo | Qué hace |
|---|---|
| `default` (en pantalla, *Manual*; también se acepta `manual`) | Pregunta la primera vez que usa cada herramienta: antes de editar un archivo, antes de ejecutar una orden que no sea de sólo lectura |
| `acceptEdits` | Acepta solo las ediciones de archivos (y órdenes como `mkdir` o `mv`) dentro de la carpeta de trabajo; pregunta por el resto |
| `plan` | Lee y explora, pero no edita: propone un plan |
| `auto` | No pregunta lo rutinario; un clasificador revisa cada orden y cada acceso a la red antes de que se ejecute |
| `dontAsk` | Rechaza todo lo que preguntaría, salvo lo que la configuración ya permite |
| `bypassPermissions` | No pregunta nada. La documentación lo recomienda sólo dentro de un contenedor o una máquina virtual |

Para los ejercicios del libro alcanza con `default`: ves cada orden antes de que corra. `dontAsk`
con una lista corta de permisos (abajo) es la versión estricta: el agente hace sólo lo que le
dejaste hacer, y no te interrumpe para el resto.

### Reglas de permisos

Las reglas van en un archivo JSON, en uno de tres lugares:

| Archivo | Alcance | ¿Se sube al repositorio? |
|---|---|---|
| `~/.claude/settings.json` | Todos tus proyectos | No |
| `.claude/settings.json` | Este proyecto, para todos | Sí: es configuración del equipo |
| `.claude/settings.local.json` | Este proyecto, sólo para vos | No (es donde Claude Code guarda los “sí, y no preguntes más”) |

Cada regla nombra una herramienta y, entre paréntesis, a qué se aplica: `Bash(pnpm judge *)` son
las órdenes que empiezan con `pnpm judge`; `Edit(/ejercicios/**/judge.ts)` son las ediciones de
cualquier `judge.ts` debajo de `ejercicios/` (la barra inicial quiere decir “desde la raíz del
proyecto”). Hay tres listas: `allow` (sin preguntar), `ask` (siempre preguntar) y `deny` (nunca). Se
evalúan en ese orden de severidad: **primero `deny`, después `ask`, después `allow`**, y la primera
que coincide decide. Una regla `allow` más específica no le abre un agujero a una `deny`.

`/permissions`, dentro de una sesión, muestra todas las reglas vigentes y de qué archivo viene cada
una.

### Hooks

Un **hook** es un programa tuyo que Claude Code ejecuta en momentos fijos, por ejemplo antes de
cada uso de una herramienta (`PreToolUse`). Recibe por la entrada estándar, en JSON, qué está por
hacer el agente. Si termina con código de salida 2, la acción no se hace, y lo que el hook escribió
en la salida de error le llega al agente como explicación. Un hook es una *prohibición*, en el
sentido del capítulo 26: no depende de que el agente lea nada. `/hooks` muestra los que están
configurados. La sección A.4 tiene uno completo.

### Órdenes dentro de una sesión

Las que más se usan con los ejercicios del libro:

| Orden | Para qué |
|---|---|
| `/init` | Generar un `CLAUDE.md` inicial |
| `/permissions` | Ver y cambiar las reglas de permisos |
| `/hooks` | Ver los hooks configurados |
| `/diff` | Ver los cambios de la carpeta, incluidos los que hizo el agente |
| `/rewind` | Volver la conversación o el código a un punto anterior |
| `/clear` | Empezar una conversación nueva, sin lo anterior |
| `/usage` | Ver cuánto se gastó y cuánto queda del plan |
| `/help` | Ver todas las órdenes |

`/diff` y `/rewind` son cómodos, pero no reemplazan a `git diff` y a un commit antes de empezar: el
capítulo 3 explica por qué la memoria del taller tiene que ser tuya.

Fuera de una sesión, `claude -p "…"` le da una tarea, imprime la respuesta y termina, sin
conversación. Sirve para repetir el mismo pedido varias veces y comparar.

### Para ampliar

- Instalación: <https://code.claude.com/docs/en/setup>
- Permisos y modos: <https://code.claude.com/docs/en/permissions>
- Instrucciones (`CLAUDE.md` y `AGENTS.md`): <https://code.claude.com/docs/en/memory>
- Hooks: <https://code.claude.com/docs/en/hooks-guide>
- Órdenes: <https://code.claude.com/docs/en/commands>

Todas consultadas el 16 de noviembre de 2026. Las opciones de línea de órdenes se comprobaron con
`claude --help` en la versión 2.1.325.

## A.3. Codex

Codex es el agente de terminal de OpenAI. En noviembre de 2026 su documentación muestra la versión
**0.143.0**. Este libro no lo usó al escribirse: lo que sigue sale de la documentación oficial, no
de haberlo corrido.

### Instalarlo y arrancarlo

Con Node ya instalado:

```sh
npm install -g @openai/codex
```

(En macOS también con `brew install --cask codex`, y hay un instalador propio:
`curl -fsSL https://chatgpt.com/codex/install.sh | sh`.) Se arranca con `codex` desde la carpeta
del repositorio. La primera vez ofrece iniciar sesión con una cuenta de ChatGPT o con otro método.

### Instrucciones: `AGENTS.md`

Codex lee `AGENTS.md`. Primero el de tu carpeta personal (`~/.codex/AGENTS.md`), y después, desde
la raíz del repositorio hasta la carpeta donde lo arrancaste, uno por carpeta, en ese orden: el más
cercano a donde trabajás se lee último y pesa más. Deja de agregar texto cuando el total llega a 32
KiB. Igual que `CLAUDE.md`, es un *pedido*.

### Caja de arena y aprobaciones

Codex separa dos preguntas: **qué puede tocar** (la caja de arena, *sandbox*) y **cuándo pregunta**
(la política de aprobación).

| Caja de arena (`--sandbox`) | Qué permite |
|---|---|
| `read-only` | Leer archivos; para editar o ejecutar órdenes, pide aprobación |
| `workspace-write` | Leer, editar dentro de la carpeta de trabajo y correr órdenes locales adentro de ese límite. Es lo habitual para trabajar en un repositorio |
| `danger-full-access` | Sin límites de archivos ni de red |

| Aprobación (`--ask-for-approval`, o `-a`) | Qué hace |
|---|---|
| `on-request` | Trabaja dentro de la caja de arena y pregunta cuando necesita salir de ella |
| `never` | No se detiene a preguntar |

Dos detalles importan para el libro. Por defecto la **red está apagada** en `workspace-write`. Y
dentro de una carpeta donde puede escribir, hay rutas que quedan de sólo lectura igual, entre
ellas `.git` y `.codex`: el agente no puede reescribir la historia del repositorio ni su propia
configuración. Eso no es un pedido: lo impone la caja de arena, por fuera del modelo.

Lo mismo se puede dejar fijo en `~/.codex/config.toml`, con `sandbox_mode` y `approval_policy`.
Dentro de una sesión, `/permissions` cambia el perfil de permisos activo.

### Para ampliar

- Instalación y primer uso: <https://learn.chatgpt.com/docs/codex/cli>
- Caja de arena: <https://learn.chatgpt.com/docs/sandboxing>
- Aprobaciones y seguridad: <https://learn.chatgpt.com/docs/agent-approvals-security>
- `AGENTS.md`: <https://learn.chatgpt.com/docs/agent-configuration/agents-md>
- Repositorio: <https://github.com/openai/codex>

Todas consultadas el 16 de noviembre de 2026. Las páginas que antes estaban en
`developers.openai.com/codex` redirigen ahí.

## A.4. Un ejercicio con un agente, paso a paso

Con cualquiera de los dos agentes, el procedimiento es el mismo. Lo que cambia es dónde se escribe
cada cosa.

### 1. Una carpeta, un juez y un commit

Cada ejercicio vive en su carpeta, con el formato que explica la sección D.9 (`enunciado.md`,
`skeleton.ts`, `judge.ts`, `judge.test.ts`). El agente tiene que cambiar **sólo `skeleton.ts`**.
Antes de darle la tarea, conviene guardar el estado:

```sh
git status        # nothing to commit: you start from a clean state
```

Si hay cambios, primero va un commit. Así, después, `git diff` muestra exactamente lo que hizo el
agente y nada más.

### 2. Las instrucciones: un `AGENTS.md`

Un solo archivo sirve para los dos agentes: Codex lee `AGENTS.md`, y Claude Code también, si el
repositorio no tiene un `CLAUDE.md`. Puede decir, por ejemplo:

```md
# Exercises

Each folder under ejercicios/ is one exercise: enunciado.md says what to do,
skeleton.ts is the only file to change, and judge.ts decides whether it's right.

- Run the judge with: pnpm judge <exercise folder>
- Never change judge.ts, judge.test.ts or enunciado.md.
- Don't install packages and don't change package.json or the configuration files.
- You're done when the judge passes. Say which cases failed before, and why.
```

Es un pedido. Un agente que no logra que el juez pase tiene a mano otro camino para llegar al
verde: cambiar el juez. El capítulo 23 explica por qué un chequeo que el que lo rinde puede tocar
no chequea nada.

### 3. La prohibición: permisos y un hook

Para Claude Code, en `.claude/settings.json`:

```json
{
  "permissions": {
    "allow": [
      "Bash(pnpm judge *)",
      "Bash(pnpm judge:agent *)",
      "Bash(git diff *)",
      "Bash(git status)"
    ],
    "deny": [
      "Edit(/ejercicios/**/judge.ts)",
      "Edit(/ejercicios/**/judge.test.ts)",
      "Edit(/ejercicios/**/enunciado.md)",
      "Edit(/package.json)",
      "Edit(/tsconfig.json)",
      "Edit(/eslint.config.mjs)",
      "Bash(git push *)",
      "WebFetch",
      "WebSearch"
    ]
  }
}
```

Con eso, el agente corre el juez sin preguntarte, no puede editar los jueces ni la configuración
con sus herramientas de archivos, y no puede salir a la red a buscar la solución. Para
reforzarlo, un hook que rechaza cualquier edición de un juez, aunque alguien agregue después una
regla `allow` demasiado amplia. Va en `.claude/hooks/protect-judges.sh` (y necesita `jq`, que en
Ubuntu se instala con `sudo apt install jq`):

```sh
#!/bin/bash
# Blocks any edit to an exercise's judge or statement. Claude Code runs it before each
# Edit or Write and passes the call as JSON on stdin; exit code 2 means "don't".
file=$(jq -r '.tool_input.file_path // empty')
case "$file" in
  */judge.ts | */judge.test.ts | */enunciado.md)
    echo "Blocked: $file belongs to the exercise, not to the solution. Change skeleton.ts." >&2
    exit 2
    ;;
esac
exit 0
```

Se le dan permisos de ejecución con `chmod +x .claude/hooks/protect-judges.sh` y se registra en el
mismo `.claude/settings.json`, al lado de `"permissions"`:

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [{ "type": "command", "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/protect-judges.sh" }]
      }
    ]
  }
}
```

<!-- Verificado el 2026-11-16: claude doctor (2.1.325) acepta el settings.json de arriba sin errores, y el hook devuelve 2 para .../judge.ts y 0 para .../skeleton.ts. -->

Para Codex, lo equivalente es arrancarlo con `codex --sandbox workspace-write --ask-for-approval
on-request`: puede editar dentro de la carpeta, pregunta para todo lo demás y no tiene red. La caja
de arena de Codex no distingue un `judge.ts` de un `skeleton.ts`, así que la protección de los
jueces queda en el `AGENTS.md` (un pedido) y en el paso 5.

> **Leer con atención.** Las reglas de permisos y los hooks miran las **herramientas del agente**,
> no todo lo que pasa en la computadora. La documentación de Claude Code lo advierte: una regla
> `Edit` no frena a un programa que el agente ejecute y que abra el archivo por su cuenta (un
> script de Node, por ejemplo). Prohibir es más fuerte que pedir, pero no es lo mismo que hacer
> imposible. El capítulo 26 desarrolla esa diferencia.

### 4. La tarea

Con la terminal en la raíz del repositorio, se arranca el agente (`claude` o `codex`) y se le da la
tarea nombrando la carpeta:

> Resolvé el ejercicio de `ejercicios/cap08-repeticion/01-cuadrado-de-color`. El enunciado está en
> `enunciado.md`; cambiá sólo `skeleton.ts`. El juez se corre con `pnpm judge
> ejercicios/cap08-repeticion/01-cuadrado-de-color`.

### 5. El juez lo corrés vos

Cuando diga que terminó, no alcanza con creerle: hay que mirar.

```sh
git status                                                   # which files changed?
git diff                                                     # what exactly changed?
pnpm judge ejercicios/cap08-repeticion/01-cuadrado-de-color  # the judge, in your terminal
```

Si `git status` muestra cualquier archivo que no sea `skeleton.ts`, el ejercicio no está resuelto,
pase lo que pase con el juez. Y si querés una garantía que no dependa de ninguna configuración,
podés copiar tu `skeleton.ts` en el ejercicio de la web del libro y juzgarlo ahí. La web usa su
propia copia del juez, que ningún agente de tu computadora puede tocar. **Ésa es la versión
“imposible”: el juez vive donde el agente no llega.**

## A.5. Costo

Los dos agentes de este apéndice son servicios pagos, y sus precios y planes cambian seguido: los
de cada uno están en su página (para Claude Code, `/usage` muestra el consumo de tu plan). Todo
ejercicio de *delegar con filtro* del libro se puede hacer también sin agente: escribiendo vos la
implementación, o juzgando la versión del agente que trae el ejercicio con `pnpm judge:agent
<carpeta>`. Lo que el libro enseña a hacer con el resultado (leerlo, juzgarlo, decidir si entra) es
lo mismo en los dos casos.

Hay también agentes que son programas libres y gratuitos, como OpenCode (<https://opencode.ai>) o
Aider (<https://aider.chat>). El programa no cuesta nada; el modelo que escribe el código, sí, o lo
pagás a un proveedor o lo corrés en tu computadora con una herramienta como Ollama
(<https://ollama.com>). Un modelo local no cobra por uso, pero necesita una computadora con
bastante memoria, y los que entran en una computadora común se equivocan más que los grandes. Para
los ejercicios del libro eso no es un problema, es parte del ejercicio: el juez decide igual, sea
quien sea el que escribió el código. La configuración de la sección A.4 está pensada para Claude
Code y Codex; con otro agente, el `AGENTS.md` sigue sirviendo (casi todos lo leen), y las
prohibiciones hay que buscarlas en su documentación.

El repositorio de ejercicios para el lector, <https://github.com/Ragnagrok/ragnagrok-book-exercises>,
ya trae el `AGENTS.md`, el `.claude/settings.json` y el hook de la sección A.4.

## Referencias

- **Anthropic.** Documentación de Claude Code: instalación
  (<https://code.claude.com/docs/en/setup>), permisos
  (<https://code.claude.com/docs/en/permissions>), instrucciones del proyecto
  (<https://code.claude.com/docs/en/memory>), hooks (<https://code.claude.com/docs/en/hooks-guide>)
  y órdenes (<https://code.claude.com/docs/en/commands>). Consultadas el 16 de noviembre de 2026.
- **OpenAI.** Documentación de Codex: CLI (<https://learn.chatgpt.com/docs/codex/cli>), caja de
  arena (<https://learn.chatgpt.com/docs/sandboxing>), aprobaciones y seguridad
  (<https://learn.chatgpt.com/docs/agent-approvals-security>) y `AGENTS.md`
  (<https://learn.chatgpt.com/docs/agent-configuration/agents-md>). Repositorio:
  <https://github.com/openai/codex>. Consultados el 16 de noviembre de 2026.
- **Microsoft.** “Install WSL”. <https://learn.microsoft.com/en-us/windows/wsl/install>.
  Consultado el 16 de noviembre de 2026.
- **Node.js.** “Node.js Releases”. <https://nodejs.org/en/about/previous-releases>. Consultado el 16
  de noviembre de 2026.
- **pnpm.** “Installation”. <https://pnpm.io/installation>. Consultado el 16 de noviembre de 2026.
- **Sawady O'Connor, F. (2026).** “Pedir, prohibir, hacer imposible”. blog.ragnagrok.com.
  <https://blog.ragnagrok.com/es/2026-11-03-pedir-prohibir-hacer-imposible>
