// espera: TS2584
// Appendix C: `"lib": ["es2022"]` and `"types": []`. The reader's code has the language, and
// not the browser's or Node's APIs: there is no `console` to print with. What a program
// describes is shown with `toText`, and checked by a judge.
import { emptyGrid, toText } from "rune";

console.log(toText(emptyGrid(2, 2)));
