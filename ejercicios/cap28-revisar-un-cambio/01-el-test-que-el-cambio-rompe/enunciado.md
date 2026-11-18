# El test que el cambio rompe

Capítulo 28 · Revisar un cambio

Un ejercicio **a mano**: leés un diff y escribís los ejemplos que lo desmienten.

## El pedido

Un agente mandó este cambio sobre el núcleo de las gift cards del capítulo 27. El mensaje del
commit dice: *“Refactor: step as a table of transitions. Same behavior, fewer lines.”* Todos los
tests del proyecto pasan.

```diff
diff --git a/core/giftcard.ts b/core/giftcard.ts
index 5cf45e0..7d2a423 100644
--- a/core/giftcard.ts
+++ b/core/giftcard.ts
@@ -13,21 +13,20 @@ export interface Decision {
   readonly commands: readonly Command[];
 }
 
+/** The transitions that notify: from each state, the events that move it and where to. */
+const transitions: Record<Code, Partial<Record<Event, Code>>> = {
+  available: { sale: "sold" },
+  sold: { redemption: "redeemed" },
+  redeemed: {},
+  expired: {},
+};
+
 /** The core: what happens to a code in state `code` when `event` happens. */
 export function step(code: Code, event: Event): Decision {
-  switch (code) {
-    case "available":
-      if (event === "sale") return { next: "sold", commands: [{ kind: "notify", code: "sold" }] };
-      if (event === "expiry") return { next: "expired", commands: [] };
-      return rejected(code, event);
-    case "sold":
-      if (event === "redemption") return { next: "redeemed", commands: [{ kind: "notify", code: "redeemed" }] };
-      if (event === "expiry") return { next: "expired", commands: [] };
-      return rejected(code, event);
-    case "redeemed":
-    case "expired":
-      return rejected(code, event);
-  }
+  if (event === "expiry") return { next: "expired", commands: [] };
+  const next = transitions[code][event];
+  if (next === undefined) return rejected(code, event);
+  return { next, commands: [{ kind: "notify", code: next }] };
 }
 
 /** Nothing changes, and the event is rejected. */
```

## Qué hay que hacer

1. Conviene leer el diff con la tabla de las doce combinaciones del capítulo 27 al lado. Para cada
   línea que se va (las que empiezan con `-`), la idea es buscar qué la reemplaza (las que empiezan
   con `+`).
2. ¿Hay alguna combinación de estado y evento para la que el código nuevo dé otra cosa? Si
   “mismo comportamiento” fuera cierto, ¿cómo lo comprobarías?
3. La tarea es escribir, en [`skeleton.ts`](skeleton.ts), ejemplos de `step`: un estado, un evento,
   y lo que tiene que dar. Tienen que decir la verdad sobre el núcleo **de antes** del cambio, y al
   menos uno tiene que fallar con el núcleo **de después**.

```sh
pnpm judge ejercicios/cap28-revisar-un-cambio/01-el-test-que-el-cambio-rompe
```

## Para pensar

- Los tests del proyecto pasaban con los dos núcleos. ¿Qué combinaciones no miraba ninguno?
- El diff dice que la función tiene una línea menos (`-13,21 +13,20`). ¿Eso te dice algo sobre si
  el comportamiento cambió?
- El `switch` viejo no tenía `default`, y el compilador avisaba si aparecía un estado nuevo. ¿La
  tabla nueva también avisa? Podés probar agregar un quinto estado a `Code`.
