import { expectEqual, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

type ParseEmail = typeof Skeleton.parseEmail;

function expectEmail(parseEmail: ParseEmail, text: string): void {
  const r = parseEmail(text);
  if (r.kind !== "ok") throw new Error(`parseEmail(${JSON.stringify(text)}) should be an email, and it gave an error: ${r.reason}`);
  expectEqual(`the email read from ${JSON.stringify(text)}`, r.email, text);
}

function expectNotEmail(parseEmail: ParseEmail, text: string): void {
  const r = parseEmail(text);
  if (r.kind !== "error") throw new Error(`parseEmail(${JSON.stringify(text)}) shouldn't be an email, and it gave one: ${JSON.stringify(r.email)}`);
}

export const judge: Judge<typeof Skeleton> = {
  name: "Read an email",
  cases: [
    { name: "the request's example is an email, and it comes back the same", check: ({ parseEmail }) => expectEmail(parseEmail, "ada@example.com") },
    { name: "the shortest email the rule allows", check: ({ parseEmail }) => expectEmail(parseEmail, "a@b.c") },
    { name: "a dot in the user part is fine, if the domain has one too", check: ({ parseEmail }) => expectEmail(parseEmail, "ada.lovelace@example.com") },
    { name: "a text with no @ isn't an email", check: ({ parseEmail }) => expectNotEmail(parseEmail, "not an email") },
    { name: "nothing before the @: not an email", check: ({ parseEmail }) => expectNotEmail(parseEmail, "@example.com") },
    {
      name: "two @: not an email",
      check: ({ parseEmail }) => {
        expectNotEmail(parseEmail, "ada@@example.com");
        expectNotEmail(parseEmail, "ada@example@com.ar");
      },
    },
    { name: "a domain with no dot: not an email", check: ({ parseEmail }) => expectNotEmail(parseEmail, "ada@example") },
    {
      name: "a dot only in the user part doesn't count for the domain",
      check: ({ parseEmail }) => expectNotEmail(parseEmail, "ada.lovelace@example"),
    },
    { name: "a domain that starts with its only dot: not an email", check: ({ parseEmail }) => expectNotEmail(parseEmail, "ada@.com") },
    { name: "the empty text isn't an email", check: ({ parseEmail }) => expectNotEmail(parseEmail, "") },
  ],
};
