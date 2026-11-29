// Phone line for Leila, on jambonz. In the jambonz portal, create an application whose calling webhook is
// POST {PUBLIC_BASE_URL}/api/leila/voice with HTTP Basic auth (JAMBONZ_WEBHOOK_USER / JAMBONZ_WEBHOOK_PASSWORD),
// attach your carrier's phone number to it, and pick the speech vendors for text-to-speech and recognition there.
// Each turn: jambonz transcribes the caller (gather), we ask Leila, and jambonz speaks the reply.
import { act, leilaTurn, loadConversation, saveConversation, type Msg } from "@/lib/leila";
import { dial, gather, hangup, heard, respond, say, verifyBasic } from "@/lib/jambonz";

export const runtime = "nodejs";
export const maxDuration = 30;

const GREETING = "Hi, this is Leila, shule's AI assistant. I can answer questions about our Constraint Diagnosis service for Christian schools. What would you like to know?";
const MAX_SILENCE = 2;

type Payload = { call_sid?: string; from?: string; reason?: string; speech?: { alternatives?: { transcript?: string }[] } };

export async function POST(req: Request) {
  const base = process.env.PUBLIC_BASE_URL?.replace(/\/$/, "");
  const user = process.env.JAMBONZ_WEBHOOK_USER, pass = process.env.JAMBONZ_WEBHOOK_PASSWORD;
  if (!base || !user || !pass) return new Response("phone line not configured", { status: 503 });
  if (!verifyBasic(req.headers.get("authorization"), user, pass)) return new Response("forbidden", { status: 401 });

  const body = (await req.json().catch(() => ({}))) as Payload;
  const callSid = body.call_sid;
  if (!callSid) return new Response("bad request", { status: 400 });
  const u = new URL(req.url);
  const silence = Number(u.searchParams.get("silence") ?? 0);
  const next = (s = 0) => `${base}/api/leila/voice?turn=1${s ? `&silence=${s}` : ""}`;

  // Calling webhook: greet and listen.
  if (!u.searchParams.get("turn")) {
    await saveConversation("voice", callSid, [], { phone: body.from });
    return respond(gather(next(), GREETING), say("Sorry, I didn't catch anything. Please call back any time. Goodbye."), hangup());
  }

  const text = heard(body);
  if (!text) {
    if (silence + 1 >= MAX_SILENCE) return respond(say("I'll let you go. You can also chat with me on shule's website. Goodbye."), hangup());
    return respond(gather(next(silence + 1), "Are you still there? What can I help you with?"));
  }

  const prev = await loadConversation("voice", callSid);
  const history: Msg[] = [...prev.messages, { role: "user", content: text }];
  const turn = await leilaTurn("voice", history);
  const contact = { ...prev.contact, ...turn.lead, phone: prev.contact.phone ?? body.from };
  await saveConversation("voice", callSid, [...history, { role: "assistant", content: turn.say }], contact);
  await act("voice", { ...turn, lead: contact }, history).catch(e => console.error("leila act", e));

  const handoff = process.env.LEILA_HANDOFF_PHONE;
  if (turn.action === "handoff" && handoff) return respond(say(turn.say), say("Connecting you now."), dial(handoff));
  return respond(gather(next(), turn.say), say("Thanks for calling shule. Goodbye."), hangup());
}
