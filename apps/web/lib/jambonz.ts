// jambonz (open-source voice platform) helpers for Leila's phone line: webhook auth and a small verb builder.
// jambonz POSTs JSON to our webhooks and we answer with a JSON array of verbs. Docs: https://docs.jambonz.org
import { timingSafeEqual } from "node:crypto";

/** HTTP Basic auth, which jambonz supports on application webhooks (self-hosted and jambonz.cloud). */
export function verifyBasic(header: string | null, user: string, pass: string) {
  if (!header?.startsWith("Basic ")) return false;
  const a = Buffer.from(header.slice(6).trim()), b = Buffer.from(Buffer.from(`${user}:${pass}`).toString("base64"));
  return a.length === b.length && timingSafeEqual(a, b);
}

export type Verb = Record<string, unknown> & { verb: string };

export const say = (text: string): Verb => ({ verb: "say", text });
/** Speak a prompt, then listen for speech and POST what was heard to `actionHook`. */
export const gather = (actionHook: string, prompt: string): Verb => ({
  verb: "gather", input: ["speech"], actionHook, say: { text: prompt }, timeout: 10, bargein: true,
});
export const dial = (number: string): Verb => ({ verb: "dial", target: [{ type: "phone", number }] });
export const hangup = (): Verb => ({ verb: "hangup" });
export const respond = (...verbs: Verb[]) => Response.json(verbs);

/** What the caller said, from a gather actionHook payload ("" if nothing was heard). */
export function heard(body: { reason?: string; speech?: { alternatives?: { transcript?: string }[] } }) {
  if (body.reason !== "speechDetected") return "";
  return (body.speech?.alternatives?.[0]?.transcript ?? "").trim();
}
