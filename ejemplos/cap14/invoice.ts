// Chapter 14's invoice: the four states of "El espejismo de la velocidad" (Borrador, Emitida,
// Pagada, Anulada), with the legal transitions as the only functions that exist.

/** An invoice being written: it has no number yet. */
export interface Draft {
  readonly kind: "draft";
  readonly customer: string;
  readonly cents: number;
}

/** An issued invoice: it has a number, and it can be paid or voided. */
export interface Issued {
  readonly kind: "issued";
  readonly customer: string;
  readonly cents: number;
  readonly number: number;
}

/** A paid invoice: it remembers when. */
export interface Paid {
  readonly kind: "paid";
  readonly customer: string;
  readonly cents: number;
  readonly number: number;
  readonly paidOn: string;
}

/** A voided invoice: it remembers why. */
export interface Voided {
  readonly kind: "voided";
  readonly customer: string;
  readonly cents: number;
  readonly number: number;
  readonly reason: string;
}

export type Invoice = Draft | Issued | Paid | Voided;

/** Issuing gives a draft its number. Only a draft can be issued. */
export function issue(draft: Draft, number: number): Issued {
  return { kind: "issued", customer: draft.customer, cents: draft.cents, number: number };
}

/** Only an issued invoice can be paid. */
export function pay(invoice: Issued, paidOn: string): Paid {
  return { kind: "paid", customer: invoice.customer, cents: invoice.cents, number: invoice.number, paidOn: paidOn };
}

/** Only an issued invoice can be voided. */
export function voidInvoice(invoice: Issued, reason: string): Voided {
  return { kind: "voided", customer: invoice.customer, cents: invoice.cents, number: invoice.number, reason: reason };
}

/** One line per invoice, for a list. */
export function statusLine(invoice: Invoice): string {
  switch (invoice.kind) {
    case "draft":
      return `draft for ${invoice.customer}`;
    case "issued":
      return `#${invoice.number} for ${invoice.customer}: to be paid`;
    case "paid":
      return `#${invoice.number} for ${invoice.customer}: paid on ${invoice.paidOn}`;
    case "voided":
      return `#${invoice.number} for ${invoice.customer}: voided (${invoice.reason})`;
  }
}
