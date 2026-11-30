"use client";
// Site notes: tap "Add note", tap anything on the page (or write a note about the whole page), and keep going
// across pages. Notes stay on this device until you send them; "Send to GitHub" opens one issue with all of them.
// On/off lives in lib/siteNotesConfig.ts.
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { SITE_NOTES_ENABLED, SITE_NOTES_LABEL, SITE_NOTES_REPO, SITE_NOTES_SKIP, SITE_NOTES_UNLOCK_PARAM } from "@/lib/siteNotesConfig";

type Kind = "Copy" | "Design" | "Bug" | "Idea";
type Note = { id: string; page: string; selector: string | null; target: string; kind: Kind; text: string; at: string; sent?: string };

const KINDS: Kind[] = ["Copy", "Design", "Bug", "Idea"];
const STORE = "shule-site-notes";
const UNLOCK = "shule-site-notes-on";
const MAX_URL = 7500; // GitHub's new-issue URL starts failing a little past 8k characters
const ROOT_ID = "site-notes-root";

const load = (): Note[] => { try { return JSON.parse(localStorage.getItem(STORE) ?? "[]"); } catch { return []; } };
const save = (n: Note[]) => { try { localStorage.setItem(STORE, JSON.stringify(n)); } catch { /* storage full or blocked */ } };
const uid = () => Math.random().toString(36).slice(2, 10);

/** A selector that finds the element again: the nearest id, then tag:nth-of-type steps down to it. */
function selectorFor(el: Element): string {
  const parts: string[] = [];
  let e: Element | null = el;
  while (e && e !== document.body && parts.length < 12) {
    if (e.id && !e.id.startsWith(ROOT_ID)) { parts.unshift(`#${CSS.escape(e.id)}`); break; }
    const tag = e.tagName.toLowerCase();
    const sibs = e.parentElement ? [...e.parentElement.children].filter(c => c.tagName === e!.tagName) : [];
    parts.unshift(sibs.length > 1 ? `${tag}:nth-of-type(${sibs.indexOf(e) + 1})` : tag);
    e = e.parentElement;
  }
  return parts.join(" > ");
}

/** A human description of what was tapped, for the issue: `<h2> "Meet Ryan."` */
function describe(el: Element): string {
  const tag = el.tagName.toLowerCase();
  const text = (el.textContent ?? "").replace(/\s+/g, " ").trim();
  const alt = el.getAttribute("aria-label") || el.getAttribute("alt") || el.getAttribute("placeholder");
  const label = text || alt || "";
  return `<${tag}>${label ? ` "${label.length > 90 ? label.slice(0, 90) + "…" : label}"` : ""}`;
}

function toMarkdown(notes: Note[], base: string) {
  const pages = [...new Set(notes.map(n => n.page))];
  return pages.map(p => {
    const items = notes.filter(n => n.page === p).map(n =>
      `- [ ] **${n.kind}** · ${n.selector ? `on ${n.target}` : "whole page"}\n  ${n.text.replace(/\n/g, "\n  ")}${n.selector ? `\n  <sub>\`${n.selector}\`</sub>` : ""}`);
    return `### ${p}\n${base}${p}\n\n${items.join("\n")}`;
  }).join("\n\n");
}

export function SiteNotes() {
  const path = usePathname() ?? "/";
  const [on, setOn] = useState(false);
  const [notes, setNotes] = useState<Note[]>([]);
  const [open, setOpen] = useState(false);
  const [picking, setPicking] = useState(false);
  const [draft, setDraft] = useState<{ selector: string | null; target: string } | null>(null);
  const [text, setText] = useState("");
  const [kind, setKind] = useState<Kind>("Copy");
  const [showSent, setShowSent] = useState(false);
  const [flash, setFlash] = useState("");
  const [link, setLink] = useState("");
  const [, setTick] = useState(0);

  // Unlock per device with ?notes, lock with ?notes=off.
  useEffect(() => {
    if (!SITE_NOTES_ENABLED) return;
    const q = new URLSearchParams(window.location.search).get(SITE_NOTES_UNLOCK_PARAM);
    try {
      if (q === "off") localStorage.removeItem(UNLOCK);
      else if (q !== null) localStorage.setItem(UNLOCK, "1");
      setOn(localStorage.getItem(UNLOCK) === "1");
    } catch { setOn(q !== null && q !== "off"); }
    setNotes(load());
  }, []);

  const toggle = (v: boolean) => {
    try { if (v) localStorage.setItem(UNLOCK, "1"); else localStorage.removeItem(UNLOCK); } catch { /* private mode: lasts this visit */ }
    setOn(v); setOpen(v); setPicking(false); setDraft(null);
  };

  const update = useCallback((fn: (n: Note[]) => Note[]) => setNotes(prev => { const next = fn(prev); save(next); return next; }), []);

  // Pick mode: the next tap on the page chooses the element instead of clicking it.
  useEffect(() => {
    if (!picking) return;
    let hovered: HTMLElement | null = null;
    const ours = (t: EventTarget | null) => t instanceof Element && !!t.closest(`#${ROOT_ID}`);
    const over = (e: MouseEvent) => {
      if (ours(e.target)) return;
      hovered?.style.removeProperty("outline");
      hovered = e.target as HTMLElement;
      hovered.style.outline = "3px solid #E8603C";
    };
    const pick = (e: MouseEvent) => {
      if (ours(e.target)) return;
      e.preventDefault(); e.stopPropagation();
      hovered?.style.removeProperty("outline");
      const el = e.target as Element;
      setDraft({ selector: selectorFor(el), target: describe(el) });
      setPicking(false); setOpen(true);
    };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setPicking(false); };
    document.addEventListener("mouseover", over, true);
    document.addEventListener("click", pick, true);
    document.addEventListener("keydown", esc);
    document.body.style.cursor = "crosshair";
    return () => {
      hovered?.style.removeProperty("outline");
      document.removeEventListener("mouseover", over, true);
      document.removeEventListener("click", pick, true);
      document.removeEventListener("keydown", esc);
      document.body.style.removeProperty("cursor");
    };
  }, [picking]);

  // Keep pins next to their elements as the page scrolls or resizes.
  useEffect(() => {
    if (!on) return;
    const bump = () => setTick(t => t + 1);
    window.addEventListener("scroll", bump, { passive: true });
    window.addEventListener("resize", bump);
    const iv = setInterval(bump, 1500);
    return () => { window.removeEventListener("scroll", bump); window.removeEventListener("resize", bump); clearInterval(iv); };
  }, [on]);

  const unsent = useMemo(() => notes.filter(n => !n.sent), [notes]);
  const here = unsent.filter(n => n.page === path);

  if (!SITE_NOTES_ENABLED || SITE_NOTES_SKIP.some(r => r.test(path))) return null;
  if (!on) return (
    <button id={ROOT_ID} onClick={() => toggle(true)} title="Turn on notes mode to leave review notes on this site"
      style={{ position: "fixed", left: 16, bottom: 16, zIndex: 75, border: "1px solid #E5D3C6", borderRadius: 999, padding: "7px 12px", background: "rgba(255,255,255,.92)", color: "#1B2B5B", font: "700 12px var(--sans)", cursor: "pointer", boxShadow: "0 4px 14px rgba(27,43,91,.15)" }}>
      ✎ Notes mode
    </button>
  );

  const base = window.location.origin + (process.env.NEXT_PUBLIC_BASE_PATH ?? "");
  const addNote = () => {
    if (!text.trim() || !draft) return;
    update(n => [...n, { id: uid(), page: path, selector: draft.selector, target: draft.target, kind, text: text.trim(), at: new Date().toISOString() }]);
    setText(""); setDraft(null);
    setFlash("Saved on this device"); setTimeout(() => setFlash(""), 1600);
  };

  const send = async () => {
    if (!unsent.length) return;
    const title = `Site notes: ${unsent.length} note${unsent.length > 1 ? "s" : ""} (${new Date().toLocaleDateString()})`;
    const body = `${toMarkdown(unsent, base)}\n\n<sub>Sent from the site notes tool.</sub>`;
    const url = (b: string) => `https://github.com/${SITE_NOTES_REPO}/issues/new?${new URLSearchParams({ title, labels: SITE_NOTES_LABEL, body: b })}`;
    let target = url(body);
    if (target.length > MAX_URL) {
      // Too long for a link: copy the notes and open a short issue to paste them into.
      target = url("All the notes are on your clipboard: paste them here.");
      try { await navigator.clipboard.writeText(body); setFlash("Too many for one link: notes copied, paste them into the issue"); }
      catch { setFlash("Too many for one link: use Copy all, then paste into the issue"); }
      setLink(target);   // a real link the person taps, since browsers block pop-ups after an await
    } else if (!window.open(target, "_blank", "noopener")) {
      setLink(target);
    }
    const sent = new Date().toISOString();
    update(n => n.map(x => (x.sent ? x : { ...x, sent })));
  };

  const copyAll = async () => {
    try { await navigator.clipboard.writeText(toMarkdown(unsent, base)); setFlash("Copied"); }
    catch { setFlash("Couldn't copy on this browser"); }
    setTimeout(() => setFlash(""), 1600);
  };

  const list = showSent ? notes : unsent;
  const pages = [...new Set(list.map(n => n.page))];

  return (
    <div id={ROOT_ID} style={{ fontSize: 14 }}>
      {/* pins on this page */}
      {here.map((n, i) => {
        const el = n.selector ? document.querySelector(n.selector) : null;
        const r = el?.getBoundingClientRect();
        if (!r) return null;
        return (
          <button key={n.id} title={n.text} onClick={() => { setOpen(true); setShowSent(false); }}
            style={{ position: "fixed", left: Math.max(4, r.left - 10), top: Math.max(4, r.top - 10), zIndex: 70, width: 24, height: 24, borderRadius: "50%", border: "2px solid #fff", background: "#E8603C", color: "#fff", font: "800 12px var(--sans)", cursor: "pointer", boxShadow: "0 2px 8px rgba(0,0,0,.25)" }}>
            {i + 1}
          </button>
        );
      })}

      {picking && (
        <div style={{ position: "fixed", top: 12, left: "50%", transform: "translateX(-50%)", zIndex: 80, background: "#1B2B5B", color: "#fff", padding: "10px 16px", borderRadius: 999, fontWeight: 700, boxShadow: "0 8px 24px rgba(0,0,0,.25)" }}>
          Tap the thing your note is about · <button onClick={() => setPicking(false)} style={{ background: "none", border: 0, color: "#FFD27A", fontWeight: 800, cursor: "pointer" }}>Cancel</button>
        </div>
      )}

      {open && (
        <section aria-label="Site notes" style={{ position: "fixed", left: 20, bottom: 76, zIndex: 75, width: "min(380px, calc(100vw - 40px))", maxHeight: "min(620px, calc(100vh - 110px))", overflowY: "auto", background: "#fff", borderRadius: 18, boxShadow: "0 18px 48px rgba(27,43,91,.28)", padding: 16, color: "#1B2B5B" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <b style={{ fontSize: 16 }}>Site notes</b>
            <span style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <button onClick={() => toggle(false)} title="Hide the notes tool on this device (your notes are kept)"
                style={{ border: "1px solid #E5D3C6", background: "#fff", borderRadius: 999, padding: "4px 10px", cursor: "pointer", font: "700 12px var(--sans)", color: "#1B2B5B" }}>Notes mode: on · turn off</button>
              <button onClick={() => setOpen(false)} aria-label="Close notes" style={{ background: "none", border: 0, fontSize: 20, cursor: "pointer" }}>×</button>
            </span>
          </div>

          {draft ? (
            <div style={{ background: "#FFF8F3", borderRadius: 12, padding: 12, marginBottom: 12 }}>
              <div style={{ fontSize: 12, color: "#44507A", marginBottom: 6 }}>{draft.selector ? <>On {draft.target}</> : "About this whole page"}</div>
              <div style={{ display: "flex", gap: 6, marginBottom: 8, flexWrap: "wrap" }}>
                {KINDS.map(k => (
                  <button key={k} onClick={() => setKind(k)} style={{ border: 0, borderRadius: 999, padding: "4px 10px", cursor: "pointer", font: "700 12px var(--sans)", background: k === kind ? "#1B2B5B" : "#F1E6DD", color: k === kind ? "#fff" : "#1B2B5B" }}>{k}</button>
                ))}
              </div>
              <textarea autoFocus value={text} onChange={e => setText(e.target.value)} rows={4} placeholder="What should change?"
                onKeyDown={e => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) addNote(); }}
                style={{ width: "100%", boxSizing: "border-box", borderRadius: 10, border: "1px solid #E5D3C6", padding: 8, font: "14px var(--sans)" }} />
              <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                <button className="btn" onClick={addNote} disabled={!text.trim()} style={{ padding: "8px 14px" }}>Save note</button>
                <button className="btn ghost" onClick={() => { setDraft(null); setText(""); }} style={{ padding: "8px 14px" }}>Cancel</button>
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
              <button className="btn" onClick={() => { setPicking(true); setOpen(false); }} style={{ padding: "8px 14px" }}>+ Note on something</button>
              <button className="btn ghost" onClick={() => setDraft({ selector: null, target: "" })} style={{ padding: "8px 14px" }}>+ Page note</button>
            </div>
          )}

          {flash && <p style={{ margin: "0 0 10px", fontWeight: 700, color: "#1E7A4C" }}>{flash}</p>}
          {link && <p style={{ margin: "0 0 10px" }}><a href={link} target="_blank" rel="noopener" onClick={() => setLink("")} style={{ fontWeight: 800 }}>Open the GitHub issue →</a></p>}

          {pages.length === 0 && <p style={{ color: "#44507A", margin: "0 0 10px" }}>No notes yet. They're kept on this device until you send them.</p>}
          {pages.map(p => (
            <div key={p} style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: ".06em", textTransform: "uppercase", color: "#5B3E8F" }}>{p === path ? `${p} (this page)` : p}</div>
              {list.filter(n => n.page === p).map(n => (
                <div key={n.id} style={{ borderBottom: "1px solid #F1E6DD", padding: "6px 0", opacity: n.sent ? .55 : 1 }}>
                  <div style={{ fontSize: 12, color: "#44507A" }}><b>{n.kind}</b> · {n.selector ? n.target : "whole page"}{n.sent ? " · sent" : ""}</div>
                  <div style={{ whiteSpace: "pre-wrap" }}>{n.text}</div>
                  <div style={{ display: "flex", gap: 12, fontSize: 12, marginTop: 2 }}>
                    {p !== path && <a href={(process.env.NEXT_PUBLIC_BASE_PATH ?? "") + p}>Go to page</a>}
                    {!n.sent && <button onClick={() => update(all => all.filter(x => x.id !== n.id))} style={{ background: "none", border: 0, padding: 0, color: "#C8402B", cursor: "pointer", font: "600 12px var(--sans)" }}>Delete</button>}
                  </div>
                </div>
              ))}
            </div>
          ))}

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", borderTop: "1px solid #F1E6DD", paddingTop: 12 }}>
            <button className="btn violet" onClick={send} disabled={!unsent.length} style={{ padding: "8px 14px" }}>Send {unsent.length || ""} to GitHub</button>
            <button className="btn ghost" onClick={copyAll} disabled={!unsent.length} style={{ padding: "8px 14px" }}>Copy all</button>
          </div>
          <label style={{ display: "flex", gap: 6, alignItems: "center", fontSize: 12, marginTop: 10, color: "#44507A" }}>
            <input type="checkbox" checked={showSent} onChange={e => setShowSent(e.target.checked)} style={{ width: "auto" }} /> Show sent notes
            {notes.some(n => n.sent) && <button onClick={() => update(all => all.filter(n => !n.sent))} style={{ marginLeft: "auto", background: "none", border: 0, color: "#C8402B", cursor: "pointer", font: "600 12px var(--sans)" }}>Clear sent</button>}
          </label>
        </section>
      )}

      <button onClick={() => setOpen(o => !o)} aria-expanded={open}
        style={{ position: "fixed", left: 20, bottom: 20, zIndex: 75, border: 0, borderRadius: 999, padding: "12px 16px", background: "#1B2B5B", color: "#fff", font: "800 14px var(--sans)", cursor: "pointer", boxShadow: "0 10px 26px rgba(27,43,91,.3)", display: "flex", gap: 8, alignItems: "center" }}>
        ✎ Notes{unsent.length ? <span style={{ background: "#E8603C", borderRadius: 999, padding: "1px 8px" }}>{unsent.length}</span> : null}
      </button>
    </div>
  );
}
