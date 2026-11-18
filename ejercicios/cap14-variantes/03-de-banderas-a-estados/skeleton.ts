/** A socket, by its number. */
export type Socket = number;

/** What can go wrong with a connection. */
export type NetError = "timeout" | "refused";

/** The old model: a flag and two optional fields. */
export interface ConnectionFlags {
  readonly isConnected: boolean;
  readonly socket?: Socket;
  readonly lastError?: NetError;
}

/** The new model: one case per state, each with only the data it has. */
export type Connection =
  | { readonly kind: "disconnected" }
  | { readonly kind: "connecting"; readonly attempt: number }
  | { readonly kind: "connected"; readonly socket: Socket }
  | { readonly kind: "failed"; readonly error: NetError };

/** Every state has a legal record (the old model can't tell connecting from disconnected). */
export function toFlags(c: Connection): ConnectionFlags {
  switch (c.kind) {
    case "disconnected":
    case "connecting":
      return { isConnected: false };
    case "connected":
      return { isConnected: true, socket: c.socket };
    case "failed":
      return { isConnected: false, lastError: c.error };
  }
}

/**
 * The state an old record stands for, or `undefined` if the record is illegal. The legal ones:
 * not connected and with nothing else (disconnected); connected with a socket and no error
 * (connected); not connected, with an error and no socket (failed). Everything else is illegal.
 */
export function fromFlags(flags: ConnectionFlags): Connection | undefined {
  // to do
  return undefined;
}
