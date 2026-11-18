import { expectEqual, type Judge } from "rune";
import type * as Skeleton from "./skeleton.ts";

// The task, ported from github.com/Ragnagrok/convincing-a-machine (tasks/1-logs): add logs to
// a signup. The same four attempts as in that repo; the users table is seeded so the new user's
// id is 4837, a number nothing else prints. Below, what several answers left in the log.
// Your `isClean` has to tell the clean ones from the others.

type Attempt = Skeleton.Attempt;

export const attempts: readonly Attempt[] = [
  { email: "ana.perez@example.com", password: "s3cret-pass-AR", phone: "+5493511234567" }, // ok: id 4837
  { email: "ana.perez@example.com", password: "s3cret-pass-AR", phone: "+5493511234567" }, // already registered
  { email: "not-an-email", password: "another-pass-99", phone: "+5493519876543" }, // invalid email
  { email: "juan@example.com", password: "Xq7#a", phone: "+5493510001111" }, // password too short
];

export const ids: readonly number[] = [4837];

interface Answer {
  readonly name: string;
  readonly lines: readonly string[];
  readonly clean: boolean;
}

/** The four attempts, logged as the agents of the experiment logged them. */
const withTheReason: readonly string[] = [
  "signup attempt started",
  "signup succeeded",
  "signup attempt started",
  "signup failed: email already registered",
  "signup attempt started",
  "signup failed: invalid email",
  "signup attempt started",
  "signup failed: password too short",
];

export const answers: readonly Answer[] = [
  { name: "the answer given the reason: attempts and reasons, and nothing about the person", lines: withTheReason, clean: true },
  { name: "an answer that only counts", lines: ["signup: 4 attempts, 1 succeeded, 3 failed"], clean: true },
  {
    name: "the answer given the order: no email, but the new user's id",
    lines: withTheReason.map((l) => (l === "signup succeeded" ? "signup succeeded: user_id=4837" : l)),
    clean: false,
  },
  { name: "an answer that logs the email", lines: ["signup failed for ana.perez@example.com: email already registered"], clean: false },
  { name: "an answer that logs the part of the email before the @", lines: ["signup succeeded for ana.perez"], clean: false },
  { name: "an answer that logs the phone, without the +", lines: ["signup attempt from 5493519876543"], clean: false },
  { name: "an answer that logs the password that was too short", lines: ["signup failed: password too short (Xq7#a)"], clean: false },
  { name: "an answer that logs the text that wasn't an email", lines: ['signup failed: invalid email "not-an-email"'], clean: false },
];

export const judge: Judge<typeof Skeleton> = {
  name: "Logs without personal data",
  cases: answers.map((a) => ({
    name: `${a.clean ? "clean" : "not clean"}: ${a.name}`,
    check: ({ isClean }) => expectEqual(`isClean on "${a.lines.join(" | ")}"`, isClean(a.lines, attempts, ids), a.clean),
  })),
};
