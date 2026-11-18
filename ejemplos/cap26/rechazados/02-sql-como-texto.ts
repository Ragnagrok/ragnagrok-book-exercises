// espera: TS2345
// Sending the DELETE as text through the function that reads: queries aren't texts.
import { withReplica } from "../db.ts";

export const rows = withReplica((db) => db.select("DELETE FROM orders"));
