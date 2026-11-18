// Chapter 14's connection, ported from github.com/Ragnagrok/type-systems-for-machines-that-program
// (src/Connection/Flags.hs and src/Connection/States.hs), from Haskell to TypeScript.

/** A socket, by its number. */
export type Socket = number;

/** What can go wrong with a connection. */
export type NetError = "timeout" | "refused";

/** The connection as almost anyone would model it at first: a flag and two optional fields. */
export interface ConnectionFlags {
  readonly isConnected: boolean;
  readonly socket?: Socket;
  readonly lastError?: NetError;
}

/** Which records make sense: disconnected, connected with a socket, or failed with an error. */
export function isLegal(f: ConnectionFlags): boolean {
  const hasSocket = f.socket !== undefined;
  const hasError = f.lastError !== undefined;
  if (f.isConnected) {
    return hasSocket && !hasError;
  }
  return !hasSocket;
}

/** The same connection as a variant: one case per state, each with only the data it has. */
export type Connection =
  | { readonly kind: "disconnected" }
  | { readonly kind: "connecting"; readonly attempt: number }
  | { readonly kind: "connected"; readonly socket: Socket }
  | { readonly kind: "failed"; readonly error: NetError };

/** A connection as text, for a person or an agent to read. */
export function describeConnection(c: Connection): string {
  switch (c.kind) {
    case "disconnected":
      return "disconnected";
    case "connecting":
      return `connecting, attempt ${c.attempt}`;
    case "connected":
      return `connected on socket ${c.socket}`;
    case "failed":
      return `failed: ${c.error}`;
  }
}

/** Every state has a legal record... */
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
