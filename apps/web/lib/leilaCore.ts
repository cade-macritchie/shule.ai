// Leila's pure helpers (no network, no env), so they can be unit-tested with plain node.
import { tag } from "@ps/shared";

export type Channel = "chat" | "voice" | "email";
export type Msg = { role: "user" | "assistant"; content: string };
export type Lead = { name?: string; email?: string; phone?: string; school?: string; role?: string; constraint?: string };
export type LeilaAction = "none" | "email_summary" | "handoff";
export type LeilaTurn = { say: string; lead: Lead; action: LeilaAction };

export const MAX_TURNS = 24;
export const MAX_CHARS = 2000;

/** Trim and bound a history so a client can't send a novel. Always starts with a user message, as the API requires. */
export function clean(history: Msg[]): Msg[] {
  const h = history
    .filter(m => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .map(m => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }))
    .slice(-MAX_TURNS);
  while (h.length && h[0].role !== "user") h.shift();
  return h;
}

export function parseTurn(text: string): LeilaTurn {
  let lead: Lead = {};
  try { lead = JSON.parse(tag(text, "lead") || "{}"); } catch { /* keep empty */ }
  const a = (tag(text, "action") ?? "none").trim();
  return {
    say: (tag(text, "say") ?? text).trim(),
    lead,
    action: a === "email_summary" || a === "handoff" ? a : "none",
  };
}

/** An email address only counts if the person wrote it themselves (or, on the phone, if it is the one they spelled out). */
export function ownEmail(lead: Lead, history: Msg[]): string | null {
  const e = lead.email?.trim().toLowerCase();
  if (!e || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return null;
  const said = history.filter(m => m.role === "user").map(m => m.content.toLowerCase().replace(/\s+at\s+/g, "@").replace(/\s+dot\s+/g, ".").replace(/\s+/g, ""));
  return said.some(s => s.includes(e)) ? e : null;
}
