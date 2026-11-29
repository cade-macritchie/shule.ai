import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { clean, ownEmail, parseTurn, MAX_TURNS, type Msg } from "./leilaCore.ts";
import { verifyTwilio } from "./twilio.ts";

test("parseTurn reads say, lead and action", () => {
  const t = parseTurn(`<say>Happy to help.</say>\n<lead>{"name":"Ann","email":"ann@school.org"}</lead>\n<action>email_summary</action>`);
  assert.equal(t.say, "Happy to help.");
  assert.deepEqual(t.lead, { name: "Ann", email: "ann@school.org" });
  assert.equal(t.action, "email_summary");
});
test("parseTurn tolerates bad lead JSON and unknown actions", () => {
  const t = parseTurn(`<say>Hi</say><lead>{oops</lead><action>delete_everything</action>`);
  assert.deepEqual(t.lead, {});
  assert.equal(t.action, "none");
});
test("clean drops a leading assistant turn and bounds the history", () => {
  const h: Msg[] = [{ role: "assistant", content: "hello" }, ...Array.from({ length: 40 }, (_, i) => ({ role: (i % 2 ? "assistant" : "user") as Msg["role"], content: "x".repeat(3000) }))];
  const c = clean(h);
  assert.equal(c[0].role, "user");
  assert.ok(c.length <= MAX_TURNS);
  assert.ok(c.every(m => m.content.length <= 2000));
});
test("ownEmail only accepts an address the person wrote", () => {
  const h: Msg[] = [{ role: "user", content: "Send it to Ann@School.org please" }];
  assert.equal(ownEmail({ email: "ann@school.org" }, h), "ann@school.org");
  assert.equal(ownEmail({ email: "someone@else.org" }, h), null);
  assert.equal(ownEmail({ email: "not-an-email" }, h), null);
});
test("ownEmail understands a spoken address", () => {
  assert.equal(ownEmail({ email: "ann@school.org" }, [{ role: "user", content: "it's ann at school dot org" }]), "ann@school.org");
});

const token = "test-token", url = "https://shule.example/api/leila/voice?turn=1";
const params = { CallSid: "CA123", From: "+15550100", SpeechResult: "How much does it cost?" };
const sign = (u: string, p: Record<string, string>) =>
  createHmac("sha1", token).update(u + Object.keys(p).sort().map(k => k + p[k]).join("")).digest("base64");
test("twilio: valid signature passes", () => assert.equal(verifyTwilio(url, params, sign(url, params), token), true));
test("twilio: changed speech fails", () => assert.equal(verifyTwilio(url, { ...params, SpeechResult: "x" }, sign(url, params), token), false));
test("twilio: wrong URL fails", () => assert.equal(verifyTwilio(url + "&silence=1", params, sign(url, params), token), false));
test("twilio: missing header fails", () => assert.equal(verifyTwilio(url, params, null, token), false));
