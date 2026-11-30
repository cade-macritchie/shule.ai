"use client";
// "Ask Leila": the sales assistant's chat bubble on every marketing page.
// Live: talks to /api/leila/chat. On the static preview (NEXT_PUBLIC_DEMO=1), or if the API fails, it answers
// from the built-in FAQ so the widget still helps.
import { useEffect, useRef, useState } from "react";
import { AGENTS } from "@/lib/agents";
import { FAQ, faqAnswer } from "@/lib/leilaKnowledge";

type Msg = { role: "user" | "assistant"; content: string };
const DEMO = process.env.NEXT_PUBLIC_DEMO === "1";
const PHONE = process.env.NEXT_PUBLIC_LEILA_PHONE;   // e.g. +1 555 010 2030
const EMAIL = process.env.NEXT_PUBLIC_LEILA_EMAIL;   // e.g. hello@shule.ai
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const HELLO = `Hi, I'm ${AGENTS.leila.name}, shule's AI assistant. Ask me anything about Constraint Diagnosis: how it works, what it costs, or which constraint sounds like your school.`;

const OPEN_EVENT = "leila:open";

/** Open Leila's chat from anywhere on the page, optionally sending a first message for the visitor. */
export function openLeila(prompt?: string) {
  window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: { prompt } }));
}

/** A button or card that opens Leila. `prompt` is sent as the visitor's first message. */
export function AskLeila({ prompt, children, className, style }: { prompt?: string; children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  return <button type="button" className={className} style={{ cursor: "pointer", font: "inherit", ...style }} onClick={() => openLeila(prompt)}>{children}</button>;
}

function newId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : "00000000-0000-4000-8000-" + String(Date.now()).padStart(12, "0").slice(-12);
}

/** Turn bare site paths (/start) into links inside Leila's replies. */
function Rich({ text }: { text: string }) {
  const parts = text.split(/(\s\/[a-z][a-z0-9/-]*)/g);
  return <>{parts.map((p, i) => /^\s\/[a-z]/.test(p) ? <span key={i}> <a href={BASE + p.trim()}>{p.trim()}</a></span> : <span key={i}>{p}</span>)}</>;
}

export function LeilaChat() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [offline, setOffline] = useState(DEMO);
  const id = useRef<string>("");
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try { id.current = sessionStorage.getItem("leila-id") ?? ""; } catch { /* private mode */ }
    if (!id.current) { id.current = newId(); try { sessionStorage.setItem("leila-id", id.current); } catch { /* ignore */ } }
  }, []);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [msgs, busy, open]);
  const sendRef = useRef<(q: string) => void>(() => {});
  useEffect(() => {   // openLeila() from a link elsewhere on the page; #leila in the URL does the same
    const onOpen = (e: Event) => {
      setOpen(true);
      const prompt = (e as CustomEvent<{ prompt?: string }>).detail?.prompt;
      if (prompt) setTimeout(() => sendRef.current(prompt), 0);
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    if (window.location.hash === "#leila") setOpen(true);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);

  async function send(q: string) {
    const content = q.trim();
    if (!content || busy) return;
    const next: Msg[] = [...msgs, { role: "user", content }];
    setMsgs(next); setText(""); setBusy(true);
    let reply = "";
    if (!offline) {
      try {
        const r = await fetch(`${BASE}/api/leila/chat`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: id.current, messages: next }) });
        if (r.ok) reply = (await r.json()).say; else setOffline(true);
      } catch { setOffline(true); }
    }
    if (!reply) { await new Promise(r => setTimeout(r, 450)); reply = faqAnswer(content); }
    setMsgs(m => [...m, { role: "assistant", content: reply }]);
    setBusy(false);
  }
  sendRef.current = send;

  return (
    <div style={{ position: "fixed", right: 20, bottom: 20, zIndex: 60, fontSize: 15 }}>
      {open && (
        <section role="dialog" aria-label={`Chat with ${AGENTS.leila.name}`} className="card"
          style={{ width: "min(380px, calc(100vw - 40px))", height: "min(560px, calc(100vh - 120px))", padding: 0, marginBottom: 12, display: "flex", flexDirection: "column", overflow: "hidden", borderRadius: 22 }}>
          <header style={{ background: "#5B3E8F", color: "#fff", padding: "14px 16px", display: "flex", alignItems: "center", gap: 12 }}>
            <div aria-hidden style={{ width: 34, height: 40, borderRadius: "17px 17px 6px 6px", background: "#FFD27A", color: "#1B2B5B", fontWeight: 800, display: "grid", placeItems: "center" }}>L</div>
            <div style={{ flex: 1, lineHeight: 1.25 }}>
              <b>{AGENTS.leila.name}</b>
              <div style={{ fontSize: 13, opacity: .85 }}>shule's AI assistant{offline ? " · quick answers" : ""}</div>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close chat" style={{ background: "transparent", border: 0, color: "#fff", fontSize: 22, cursor: "pointer" }}>×</button>
          </header>

          <div style={{ flex: 1, overflowY: "auto", padding: 14, display: "flex", flexDirection: "column", gap: 10, background: "#FFF8F3" }}>
            <Bubble who="assistant">{HELLO}</Bubble>
            {msgs.length === 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {FAQ.slice(0, 5).map(f => (
                  <button key={f.q} onClick={() => send(f.q)} style={{ border: "1px solid #E5D3C6", background: "#fff", borderRadius: 999, padding: "6px 12px", cursor: "pointer", font: "600 13px var(--sans)", color: "#1B2B5B" }}>{f.q}</button>
                ))}
              </div>
            )}
            {msgs.map((m, i) => <Bubble key={i} who={m.role}>{m.role === "assistant" ? <Rich text={m.content} /> : m.content}</Bubble>)}
            {busy && <Bubble who="assistant"><span className="muted">Leila is typing…</span></Bubble>}
            {offline && msgs.length > 0 && !busy && (
              <p className="muted" style={{ fontSize: 12, margin: "4px 2px" }}>
                {DEMO ? "This preview answers common questions only. On the live site Leila can answer anything about the service and email you a summary." : "Leila is answering common questions right now."}
              </p>
            )}
            <div ref={end} />
          </div>

          {(PHONE || EMAIL) && (
            <div style={{ display: "flex", gap: 14, padding: "8px 14px", fontSize: 13, borderTop: "1px solid #F1DFD3", background: "#fff" }}>
              {PHONE && <a href={`tel:${PHONE.replace(/[^\d+]/g, "")}`}>Call Leila: {PHONE}</a>}
              {EMAIL && <a href={`mailto:${EMAIL}`}>Email: {EMAIL}</a>}
            </div>
          )}
          <form onSubmit={e => { e.preventDefault(); send(text); }} style={{ display: "flex", gap: 8, padding: 10, background: "#fff", borderTop: "1px solid #F1DFD3" }}>
            <input value={text} onChange={e => setText(e.target.value)} placeholder="Ask a question…" maxLength={2000} aria-label="Your message" style={{ borderRadius: 999 }} />
            <button className="btn" disabled={busy || !text.trim()} style={{ padding: "10px 16px" }}>Send</button>
          </form>
          <p style={{ margin: 0, padding: "0 14px 10px", fontSize: 11, color: "#44507A", background: "#fff" }}>Leila is an AI. Please don't share student or financial details here.</p>
        </section>
      )}
      <button onClick={() => setOpen(o => !o)} aria-expanded={open} className="btn violet"
        style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 10, boxShadow: "0 12px 30px rgba(27,43,91,.25)", padding: "12px 18px 12px 12px" }}>
        <span aria-hidden style={{ width: 28, height: 32, borderRadius: "14px 14px 5px 5px", background: "#FFD27A", color: "#1B2B5B", fontWeight: 800, display: "grid", placeItems: "center" }}>L</span>
        {open ? "Close" : `Ask ${AGENTS.leila.name}`}
      </button>
    </div>
  );
}

function Bubble({ who, children }: { who: Msg["role"]; children: React.ReactNode }) {
  const me = who === "user";
  return (
    <div style={{ alignSelf: me ? "flex-end" : "flex-start", maxWidth: "86%", background: me ? "#1B2B5B" : "#fff", color: me ? "#fff" : "#1B2B5B",
      borderRadius: me ? "16px 16px 4px 16px" : "16px 16px 16px 4px", padding: "9px 13px", boxShadow: me ? "none" : "0 2px 8px rgba(27,43,91,.07)", lineHeight: 1.45, whiteSpace: "pre-wrap" }}>
      {children}
    </div>
  );
}
