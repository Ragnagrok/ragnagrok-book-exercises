// Las predicciones: un bloque ```prediccion con una pregunta, opciones y la correcta.
//
// El contenido es un YAML chico. Se aceptan sólo estas formas, que alcanzan para el libro y se
// leen igual en el PDF:
//
//   pregunta: ¿Qué posición describe `vecina({ x: 2, y: 2 }, "norte")`?
//   opciones:
//     - "{ x: 2, y: 3 }"
//     - "{ x: 2, y: 1 }"
//   correcta: "{ x: 2, y: 3 }"
//   explicacion: |
//     El norte suma 1 a la fila.
//     Y no mira bordes.

export interface Prediccion {
  readonly pregunta: string;
  readonly opciones: readonly string[];
  readonly correcta: string;
  readonly explicacion: string;
}

function valor(crudo: string): string {
  const t = crudo.trim();
  if (t.length >= 2 && ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'")))) return t.slice(1, -1);
  return t;
}

/** Lee una predicción. Devuelve la predicción, o la lista de problemas que tiene. */
export function leerPrediccion(texto: string): Prediccion | { readonly problemas: readonly string[] } {
  const lineas = texto.split("\n");
  const campos = new Map<string, string>();
  const opciones: string[] = [];
  const problemas: string[] = [];
  for (let i = 0; i < lineas.length; i++) {
    const l = lineas[i] ?? "";
    if (l.trim() === "") continue;
    const m = /^([a-zñ]+):\s*(.*)$/.exec(l);
    if (m === null || m[1] === undefined) {
      problemas.push(`línea ${i + 1}: no se entiende "${l.trim()}"`);
      continue;
    }
    const clave = m[1];
    const resto = m[2] ?? "";
    if (clave === "opciones") {
      while (i + 1 < lineas.length && /^\s+-\s/.test(lineas[i + 1] ?? "")) {
        i++;
        opciones.push(valor((lineas[i] ?? "").replace(/^\s+-\s/, "")));
      }
    } else if (resto.trim() === "|") {
      const bloque: string[] = [];
      while (i + 1 < lineas.length && /^\s+\S/.test(lineas[i + 1] ?? "")) {
        i++;
        bloque.push((lineas[i] ?? "").trim());
      }
      campos.set(clave, bloque.join("\n"));
    } else {
      campos.set(clave, valor(resto));
    }
  }
  const pregunta = campos.get("pregunta");
  const correcta = campos.get("correcta");
  if (pregunta === undefined || pregunta === "") problemas.push("falta la pregunta");
  if (opciones.length < 2) problemas.push("tiene que haber al menos dos opciones");
  if (correcta === undefined) problemas.push("falta la correcta");
  else if (!opciones.includes(correcta)) problemas.push(`la correcta ("${correcta}") no es ninguna de las opciones`);
  for (const k of campos.keys()) {
    if (!["pregunta", "correcta", "explicacion"].includes(k)) problemas.push(`campo desconocido: ${k}`);
  }
  if (problemas.length > 0 || pregunta === undefined || correcta === undefined) return { problemas };
  return { pregunta, opciones, correcta, explicacion: campos.get("explicacion") ?? "" };
}
