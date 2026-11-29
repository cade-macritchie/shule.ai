// Leila: shule's sales assistant. One brain for three channels: web chat, phone (jambonz) and email (Resend).
// Conversations are kept in `leila_conversations` when Supabase is configured; chat still works without it.
import Anthropic from "@anthropic-ai/sdk";
import { db } from "./db";
import { env } from "./env";
import { siteFacts } from "./leilaKnowledge";
import { prompt } from "./prompts";
import { clean, ownEmail, parseTurn, type Channel, type Lead, type LeilaTurn, type Msg } from "./leilaCore.ts";

export { clean, ownEmail, parseTurn, MAX_CHARS, MAX_TURNS } from "./leilaCore.ts";
export type { Channel, Lead, LeilaAction, LeilaTurn, Msg } from "./leilaCore.ts";

const STYLE: Record<Channel, string> = {
  chat: "A chat bubble on the website. Short paragraphs, no headings, no markdown tables. Links as plain paths like /start.",
  voice: "A phone call. Everything you write in <say> is read aloud, so use one to three short spoken sentences, no lists, no URLs (say \"the Start free page on shule's website\"), and spell back any email address you are given to confirm it.",
  email: "An email reply. A greeting with their first name if you know it, two short paragraphs at most, and sign off as \"Leila, shule's AI assistant\". Plain text, full URLs on the shule website.",
};

let client: Anthropic | null = null;
const claude = () => (client ??= new Anthropic({ apiKey: env.anthropicKey }));

export async function leilaTurn(channel: Channel, history: Msg[]): Promise<LeilaTurn> {
  const messages = clean(history);
  if (!messages.length) return { say: "Hi, I'm Leila, shule's AI assistant. What would you like to know?", lead: {}, action: "none" };
  const msg = await claude().messages.create({
    model: env.modelLive,
    max_tokens: channel === "voice" ? 300 : 600,
    system: prompt("leila", { channel: { chat: "the website chat", voice: "the phone", email: "email" }[channel], facts: siteFacts(), style: STYLE[channel] }),
    messages,
  });
  return parseTurn(msg.content.map(b => (b.type === "text" ? b.text : "")).join(""));
}

// ---------- persistence (optional) ----------
const hasDb = () => Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);

export async function loadConversation(channel: Channel, externalId: string): Promise<{ messages: Msg[]; contact: Lead }> {
  if (!hasDb()) return { messages: [], contact: {} };
  const { data } = await db().from("leila_conversations").select("messages, contact").eq("channel", channel).eq("external_id", externalId).maybeSingle();
  return { messages: (data?.messages as Msg[]) ?? [], contact: (data?.contact as Lead) ?? {} };
}

export async function saveConversation(channel: Channel, externalId: string, messages: Msg[], contact: Lead) {
  if (!hasDb()) return;
  const { error } = await db().from("leila_conversations").upsert(
    { channel, external_id: externalId, messages: messages.slice(-60), contact, updated_at: new Date().toISOString() },
    { onConflict: "channel,external_id" },
  );
  if (error) console.error("leila save", error.message);
}

// ---------- email ----------
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
export const leilaFrom = () => process.env.LEILA_EMAIL_FROM ?? process.env.EMAIL_FROM ?? "shule <leila@example.com>";

export async function sendEmail(to: string, subject: string, text: string, opts: { replyTo?: string; inReplyTo?: string } = {}) {
  if (!process.env.RESEND_API_KEY) { console.log(`[email skipped] ${to}: ${subject}`); return; }
  const html = text.split(/\n{2,}/).map(p => `<p>${esc(p).replace(/\n/g, "<br>")}</p>`).join("");
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: leilaFrom(), to: [to], subject, text, html,
      ...(opts.replyTo ? { reply_to: opts.replyTo } : {}),
      ...(opts.inReplyTo ? { headers: { "In-Reply-To": opts.inReplyTo, References: opts.inReplyTo } } : {}),
    }),
  });
  if (!r.ok) throw new Error(`resend ${r.status}: ${await r.text()}`);
}

const transcript = (h: Msg[]) => h.map(m => `${m.role === "user" ? "Them" : "Leila"}: ${m.content}`).join("\n\n");

/** Run the side effects of a turn: email the summary they asked for, and tell Cade about handoffs and leads. */
export async function act(channel: Channel, turn: LeilaTurn, history: Msg[]) {
  const base = process.env.PUBLIC_BASE_URL?.replace(/\/$/, "") ?? "";
  if (turn.action === "email_summary") {
    const to = ownEmail(turn.lead, history);
    if (to) {
      const summary = await claude().messages.create({
        model: env.modelLive, max_tokens: 500,
        system: `Write a short, friendly follow-up email from Leila, shule's AI assistant, summarising what this person asked and the answers they were given. Use only facts from the conversation and these:\n${siteFacts()}\nEnd with a link to start free: ${base}/start and to the demos: ${base}/diagnosis/demos. Plain text, no subject line.`,
        messages: [{ role: "user", content: transcript(history) }],
      });
      await sendEmail(to, "Your shule summary", summary.content.map(b => (b.type === "text" ? b.text : "")).join(""), { replyTo: process.env.LEILA_EMAIL_REPLY_TO });
    }
  }
  const staff = process.env.STAFF_EMAIL;
  if (staff && (turn.action === "handoff" || (turn.action === "email_summary" && turn.lead.email))) {
    const who = [turn.lead.name, turn.lead.role, turn.lead.school].filter(Boolean).join(", ") || "Someone";
    await sendEmail(staff, `Leila ${turn.action === "handoff" ? "handoff" : "lead"} (${channel}): ${who}`,
      `${who} ${turn.action === "handoff" ? "asked for a person" : "asked for an email summary"}.\nContact: ${JSON.stringify(turn.lead)}\n\n${transcript(history)}`);
  }
}
