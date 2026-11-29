// Website chat with Leila. The browser keeps the history and sends it each turn; we keep a copy by session id.
import { NextResponse } from "next/server";
import { z } from "zod";
import { act, clean, leilaTurn, loadConversation, saveConversation } from "@/lib/leila";

export const runtime = "nodejs";
export const maxDuration = 30;

const Body = z.object({
  id: z.string().uuid(),
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(4000) })).min(1).max(60),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "bad request" }, { status: 400 });
  const history = clean(parsed.data.messages);
  if (history.at(-1)?.role !== "user") return NextResponse.json({ error: "last message must be from the user" }, { status: 400 });

  const turn = await leilaTurn("chat", history);
  const all = [...history, { role: "assistant" as const, content: turn.say }];
  const prev = await loadConversation("chat", parsed.data.id);
  const contact = { ...prev.contact, ...turn.lead };
  await Promise.all([
    saveConversation("chat", parsed.data.id, all, contact),
    act("chat", { ...turn, lead: contact }, history).catch(e => console.error("leila act", e)),
  ]);
  return NextResponse.json({ say: turn.say, action: turn.action });
}
