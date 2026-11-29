// Phone line for Leila. Point your Twilio number's "A call comes in" webhook (HTTP POST) at /api/leila/voice.
// Each turn: Twilio transcribes the caller (<Gather input="speech">), we ask Leila, and Twilio speaks the reply.
import { act, leilaTurn, loadConversation, saveConversation, type Msg } from "@/lib/leila";
import { dial, gather, say, twiml, verifyTwilio } from "@/lib/twilio";

export const runtime = "nodejs";
export const maxDuration = 30;

const GREETING = "Hi, this is Leila, shule's AI assistant. I can answer questions about our Constraint Diagnosis service for Christian schools. What would you like to know?";
const MAX_SILENCE = 2;

export async function POST(req: Request) {
  const base = process.env.PUBLIC_BASE_URL?.replace(/\/$/, "");
  const token = process.env.TWILIO_AUTH_TOKEN;
  if (!base || !token) return new Response("phone line not configured", { status: 503 });

  const u = new URL(req.url);
  const path = `/api/leila/voice${u.search}`;
  const params = Object.fromEntries([...(await req.formData()).entries()].map(([k, v]) => [k, String(v)]));
  if (!verifyTwilio(base + path, params, req.headers.get("x-twilio-signature"), token)) return new Response("forbidden", { status: 403 });

  const callSid = params.CallSid;
  const silence = Number(u.searchParams.get("silence") ?? 0);
  const next = (s = 0) => `${base}/api/leila/voice?turn=1${s ? `&silence=${s}` : ""}`;

  // First hit: greet and listen.
  if (!u.searchParams.get("turn")) {
    await saveConversation("voice", callSid, [], { phone: params.From });
    return twiml(gather(next(), say(GREETING)), say("Sorry, I didn't catch anything. Please call back any time. Goodbye."));
  }

  const heard = (params.SpeechResult ?? "").trim();
  if (!heard) {
    if (silence + 1 >= MAX_SILENCE) return twiml(say("I'll let you go. You can also chat with me on shule's website. Goodbye."));
    return twiml(gather(next(silence + 1), say("Are you still there? What can I help you with?")));
  }

  const prev = await loadConversation("voice", callSid);
  const history: Msg[] = [...prev.messages, { role: "user", content: heard }];
  const turn = await leilaTurn("voice", history);
  const contact = { ...prev.contact, ...turn.lead, phone: prev.contact.phone ?? params.From };
  await saveConversation("voice", callSid, [...history, { role: "assistant", content: turn.say }], contact);
  await act("voice", { ...turn, lead: contact }, history).catch(e => console.error("leila act", e));

  const handoff = process.env.LEILA_HANDOFF_PHONE;
  if (turn.action === "handoff" && handoff) return twiml(say(turn.say), say("Connecting you now."), dial(handoff));
  return twiml(gather(next(), say(turn.say)), say("Thanks for calling shule. Goodbye."));
}
