// Email channel for Leila. Resend inbound: add a receiving address (e.g. hello@ your domain), then a webhook for
// `email.received` → /api/leila/email. The webhook carries metadata only, so we fetch the body by email_id.
import { NextResponse } from "next/server";
import { act, leilaTurn, loadConversation, saveConversation, sendEmail, type Msg } from "@/lib/leila";
import { verifyRecall as verifySvix } from "@/lib/verify";

export const runtime = "nodejs";
export const maxDuration = 30;

type Received = { from?: string; subject?: string; text?: string; html?: string; message_id?: string; headers?: Record<string, string> };

async function fetchReceived(id: string): Promise<Received> {
  const r = await fetch(`https://api.resend.com/emails/receiving/${id}`, { headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}` } });
  if (!r.ok) throw new Error(`resend receiving ${r.status}`);
  return r.json();
}

/** Keep only the new part of a reply: drop quoted lines and everything after "On … wrote:". */
function newPart(text: string) {
  const cut = text.split(/\n(?:On .+wrote:|-{2,}\s*Original Message|From: .+)\s*\n/i)[0];
  return cut.split("\n").filter(l => !l.startsWith(">")).join("\n").trim().slice(0, 4000);
}

const addr = (s = "") => (s.match(/<([^>]+)>/)?.[1] ?? s).trim().toLowerCase();

export async function POST(req: Request) {
  const raw = await req.text();
  const secret = process.env.RESEND_WEBHOOK_SECRET;
  if (!secret || !verifySvix(raw, req.headers, secret)) return new NextResponse("forbidden", { status: 403 });
  const evt = JSON.parse(raw) as { type: string; data: { email_id: string; from: string; subject?: string } };
  if (evt.type !== "email.received") return NextResponse.json({ ignored: evt.type });

  const mail = await fetchReceived(evt.data.email_id);
  const from = addr(mail.from ?? evt.data.from);
  const self = addr(process.env.LEILA_EMAIL_FROM ?? process.env.EMAIL_FROM);
  // Don't answer ourselves, bounces or auto-replies (mail loops).
  if (!from || from === self || /mailer-daemon|no-?reply|postmaster/.test(from) || /auto-?(reply|submitted)/i.test(JSON.stringify(mail.headers ?? {})))
    return NextResponse.json({ skipped: true });

  const body = newPart(mail.text ?? (mail.html ?? "").replace(/<[^>]+>/g, " "));
  if (!body) return NextResponse.json({ skipped: "empty" });

  const prev = await loadConversation("email", from);
  const history: Msg[] = [...prev.messages, { role: "user", content: `Subject: ${mail.subject ?? evt.data.subject ?? ""}\n\n${body} (my email: ${from})` }];
  const turn = await leilaTurn("email", history);
  const contact = { ...prev.contact, ...turn.lead, email: from };
  await saveConversation("email", from, [...history, { role: "assistant", content: turn.say }], contact);

  const subject = (mail.subject ?? evt.data.subject ?? "Your question");
  await sendEmail(from, /^re:/i.test(subject) ? subject : `Re: ${subject}`, turn.say, { inReplyTo: mail.message_id, replyTo: process.env.LEILA_EMAIL_REPLY_TO });
  // The reply already went by email, so only the staff side of `act` matters here.
  if (turn.action === "handoff") await act("email", { ...turn, lead: contact }, history).catch(e => console.error("leila act", e));
  return NextResponse.json({ ok: true });
}
