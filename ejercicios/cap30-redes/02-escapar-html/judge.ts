import fc from "fast-check";
import { expectEqual, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

// The judge doesn't need a browser to know whether a text can break out: after escaping, none
// of the characters that open a tag or close an attribute can be left, and reading the
// entities back has to give the original text, letter by letter.

/** Reads the five entities back. The judge's own, to check the round trip. */
function unescape(html: string): string {
  return html.replace(/&(amp|lt|gt|quot|#39);/g, (_all, name: string) => {
    switch (name) {
      case "amp":
        return "&";
      case "lt":
        return "<";
      case "gt":
        return ">";
      case "quot":
        return '"';
      default:
        return "'";
    }
  });
}

/** Characters that can't be left after escaping, and an & that doesn't start one of the five entities. */
function leftover(html: string): string | undefined {
  const bare = html.replace(/&(amp|lt|gt|quot|#39);/g, "");
  return [...bare].find((ch) => ch === "<" || ch === ">" || ch === '"' || ch === "'" || ch === "&");
}

export const judge: Judge<typeof Skeleton> = {
  name: "Escape HTML",
  cases: [
    {
      name: "a text without special characters stays as it is",
      check: ({ escapeHtml }) => expectEqual('escapeHtml("Lucía passed flag")', escapeHtml("Lucía passed flag"), "Lucía passed flag"),
    },
    {
      name: "a tag doesn't open",
      check: ({ escapeHtml }) => expectEqual('escapeHtml("<b>hi</b>")', escapeHtml("<b>hi</b>"), "&lt;b&gt;hi&lt;/b&gt;"),
    },
    {
      name: "& becomes &amp;, once",
      check: ({ escapeHtml }) => {
        expectEqual('escapeHtml("Tom & Jerry")', escapeHtml("Tom & Jerry"), "Tom &amp; Jerry");
        expectEqual('escapeHtml("&lt;")', escapeHtml("&lt;"), "&amp;lt;");
      },
    },
    {
      name: "a double quote can't close an attribute",
      check: ({ escapeHtml }) => expectEqual(`escapeHtml('x" onmouseover="alert(1)')`, escapeHtml('x" onmouseover="alert(1)'), "x&quot; onmouseover=&quot;alert(1)"),
    },
    {
      name: "a single quote can't close an attribute either",
      check: ({ escapeHtml }) => expectEqual(`escapeHtml("D'Angelo")`, escapeHtml("D'Angelo"), "D&#39;Angelo"),
    },
    {
      name: "any text: nothing can break out, and it reads back the same",
      check: ({ escapeHtml }) => {
        const text = fc.string({ unit: fc.constantFrom("a", "b", " ", "&", "<", ">", '"', "'", ";", "l", "t", "#", "3", "9"), maxLength: 20 });
        fc.assert(
          fc.property(text, (t) => {
            const html = escapeHtml(t);
            const bad = leftover(html);
            if (bad !== undefined) throw new Error(`escapeHtml(${JSON.stringify(t)}) is ${JSON.stringify(html)}, which still has a bare ${bad}.`);
            expectEqual(`the entities of escapeHtml(${JSON.stringify(t)}), read back`, unescape(html), t);
          }),
        );
      },
    },
  ],
};
