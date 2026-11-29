import { test } from "node:test";
import assert from "node:assert/strict";
import { clean, ownEmail, parseTurn, MAX_TURNS, type Msg } from "./leilaCore.ts";
import { gather, heard, verifyBasic } from "./jambonz.ts";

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

const auth = (u: string, p: string) => "Basic " + Buffer.from(`${u}:${p}`).toString("base64");
test("jambonz: right basic auth passes", () => assert.equal(verifyBasic(auth("leila", "s3cret"), "leila", "s3cret"), true));
test("jambonz: wrong password fails", () => assert.equal(verifyBasic(auth("leila", "nope"), "leila", "s3cret"), false));
test("jambonz: missing header fails", () => assert.equal(verifyBasic(null, "leila", "s3cret"), false));
test("jambonz: reads the transcript only when speech was detected", () => {
  const speech = { alternatives: [{ transcript: " How much does it cost? " }] };
  assert.equal(heard({ reason: "speechDetected", speech }), "How much does it cost?");
  assert.equal(heard({ reason: "timeout", speech }), "");
  assert.equal(heard({}), "");
});
test("jambonz: gather nests the prompt and posts to the hook", () => {
  assert.deepEqual(gather("https://x/api/leila/voice?turn=1", "Hi"), { verb: "gather", input: ["speech"], actionHook: "https://x/api/leila/voice?turn=1", say: { text: "Hi" }, timeout: 10, bargein: true });
});
