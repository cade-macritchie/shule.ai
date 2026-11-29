// Twilio voice helpers: request signature check and a tiny TwiML builder.
import { createHmac, timingSafeEqual } from "node:crypto";

/** X-Twilio-Signature = base64(HMAC-SHA1(auth token, full URL + each POST param name+value, sorted by name)). */
export function verifyTwilio(url: string, params: Record<string, string>, sig: string | null, authToken: string) {
  if (!sig) return false;
  const data = url + Object.keys(params).sort().map(k => k + params[k]).join("");
  const expected = createHmac("sha1", authToken).update(data).digest("base64");
  const a = Buffer.from(expected), b = Buffer.from(sig);
  return a.length === b.length && timingSafeEqual(a, b);
}

const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]!);
const voice = () => process.env.LEILA_TWILIO_VOICE ?? "Polly.Joanna-Neural";

export const say = (text: string) => `<Say voice="${esc(voice())}">${esc(text)}</Say>`;
export const gather = (action: string, inner = "") =>
  `<Gather input="speech" action="${esc(action)}" method="POST" speechTimeout="auto" speechModel="phone_call" enhanced="true" actionOnEmptyResult="true">${inner}</Gather>`;
export const dial = (number: string) => `<Dial>${esc(number)}</Dial>`;
export const twiml = (...parts: string[]) =>
  new Response(`<?xml version="1.0" encoding="UTF-8"?><Response>${parts.join("")}</Response>`, { headers: { "Content-Type": "text/xml" } });
