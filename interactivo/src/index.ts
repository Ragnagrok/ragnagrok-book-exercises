// El núcleo interactivo del libro. Ver docs/interactivo.md.
//
// Qué importa cada parte, para no cargar de más:
//   - la página:            anfitrion.ts, mensajes.ts, bloques.ts, prediccion.ts (livianos)
//   - el worker que compila: worker-compilador.ts (carga TypeScript)
//   - el worker que ejecuta: worker.ts (carga Rune y los jueces, no TypeScript)
//
// Este índice reexporta todo, para Node y los tests. La web no debería importarlo entero.

export { compilar, compilarEjercicio, traducir } from "./compilar.ts";
export type { Compilado, CompiladoDeEjercicio, Diagnostico, Modo } from "./compilar.ts";
export { evaluarModulo, ejecutarPrograma, juzgarJs, borrar } from "./ejecutar.ts";
export type { ResultadoEjecucion, ResultadoJuzgar, JuezBorrado, OpcionesDeEjecucion } from "./ejecutar.ts";
export { atenderCompilador } from "./compilador.ts";
export { atenderEjecutor } from "./ejecutor.ts";
export type { Jueces } from "./ejecutor.ts";
export * from "./mensajes.ts";
export { crearEjecutor, crearCompilador } from "./anfitrion.ts";
export type { CanalDeWorker, Ejecutor, Compilador, TiempoAgotado } from "./anfitrion.ts";
export { extraerBloques, interpretar } from "./bloques.ts";
export type { BloqueCrudo, Etiqueta } from "./bloques.ts";
export { leerPrediccion } from "./prediccion.ts";
export type { Prediccion } from "./prediccion.ts";
export { juzgarCodigo } from "./juzgar.ts";
