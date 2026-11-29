"use client";
// Wiki-style docs demo: the same page model as the portal (department → flow → steps → procedure),
// with open questions that write their answers back into the page.
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BRAND } from "@/components/brand";
import { WIKI, findingById, pageById, type WikiPage } from "@/lib/demo";

const AUDIT = "/diagnosis/demos/audit";

export function DocsDemo() {
  const [cur, setCur] = useState(WIKI[0].id);
  const [q, setQ] = useState("");
  const [answered, setAnswered] = useState<Record<string, boolean>>({});
  const [approved, setApproved] = useState<Record<string, boolean>>({});
  const [showFindings, setShowFindings] = useState(true);
  const [tab, setTab] = useState<"page" | "history">("page");

  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("page");
    if (p && pageById(p)) setCur(p);
  }, []);
  const open = (id: string) => { setCur(id); setTab("page"); document.getElementById("wiki-top")?.scrollIntoView({ behavior: "smooth", block: "start" }); };

  const page = pageById(cur)!;
  const hits = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return null;
    return WIKI.filter(p => JSON.stringify(p).toLowerCase().includes(t));
  }, [q]);
  const depts = [...new Set(WIKI.map(p => p.dept))];
  const status = approved[page.id] ? "Approved" : page.status;
  const openQs = (page.questions ?? []).filter(x => !answered[x.id]);
  const added = (page.questions ?? []).filter(x => answered[x.id]);

  return (
    <div id="wiki-top" className="card wiki" style={{ padding: 0, borderRadius: 24, overflow: "hidden", display: "grid", gridTemplateColumns: "270px 1fr", minHeight: 640, scrollMarginTop: 20 }}>
      <aside style={{ background: "#FBF4EE", borderRight: "1px solid var(--line)", padding: 18, display: "flex", flexDirection: "column", gap: 14 }}>
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search the docs…" aria-label="Search the docs" />
        {hits ? (
          <nav style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <div className="muted" style={{ fontSize: 13 }}>{hits.length} result{hits.length === 1 ? "" : "s"}</div>
            {hits.map(p => <NavItem key={p.id} p={p} cur={cur} onOpen={id => { open(id); setQ(""); }} />)}
          </nav>
        ) : depts.map(d => (
          <nav key={d} style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: ".08em", textTransform: "uppercase", color: BRAND.violet, margin: "4px 0" }}>{d}</div>
            {WIKI.filter(p => p.dept === d).map(p => <NavItem key={p.id} p={p} cur={cur} onOpen={open} />)}
          </nav>
        ))}
        <label style={{ display: "flex", gap: 8, alignItems: "center", fontWeight: 600, fontSize: 14, marginTop: "auto" }}>
          <input type="checkbox" checked={showFindings} onChange={e => setShowFindings(e.target.checked)} style={{ width: "auto" }} />
          Show Ryan's findings
        </label>
      </aside>

      <article style={{ padding: "26px 32px 34px", minWidth: 0 }}>
        <div className="muted" style={{ fontSize: 14, fontWeight: 600 }}>{page.dept} / {page.type === "flow" ? "Flows" : "Procedures"}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", margin: "6px 0 14px" }}>
          <h2 style={{ margin: 0, fontSize: 32, fontWeight: 800 }}>{page.title}</h2>
          <span className={`pill ${status === "Approved" ? "green" : "amber"}`}>{status}</span>
          {status !== "Approved" && <button className="btn ghost" style={{ padding: "6px 14px", fontSize: 13 }} onClick={() => setApproved(a => ({ ...a, [page.id]: true }))}>Approve page</button>}
        </div>
        <div className="tabs" style={{ margin: "0 0 16px" }}>
          <button className={tab === "page" ? "on" : ""} onClick={() => setTab("page")}>Page</button>
          <button className={tab === "history" ? "on" : ""} onClick={() => setTab("history")}>History</button>
        </div>

        {tab === "history" ? <History page={page} added={added.length} approved={!!approved[page.id]} /> : (<>
          <table className="t" style={{ marginBottom: 18, maxWidth: 640 }}>
            <tbody>
              <tr><th style={{ width: 120 }}>Owner</th><td>{page.owner}</td></tr>
              <tr><th>Systems</th><td>{page.systems.join(" · ")}</td></tr>
              <tr><th>Source</th><td>{page.updated}</td></tr>
            </tbody>
          </table>
          <p style={{ fontSize: 18, marginTop: 0 }}>{page.summary}</p>

          {page.steps && (<>
            <h3 style={{ fontSize: 20 }}>Steps</h3>
            <ol style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 8 }}>
              {page.steps.map((s, i) => {
                const fd = s.finding ? findingById(s.finding) : null;
                return (
                  <li key={s.label} style={{ display: "flex", gap: 12, alignItems: "center", border: "1px solid var(--line)", borderRadius: 14, padding: "10px 14px", background: s.who === "Nobody yet" ? "#FFF6F3" : "#fff", flexWrap: "wrap" }}>
                    <b style={{ width: 24, color: BRAND.violet }}>{i + 1}</b>
                    <div style={{ flex: 1, minWidth: 180 }}>
                      {s.link ? <a href="#" onClick={e => { e.preventDefault(); open(s.link!); }} style={{ fontWeight: 700 }}>{s.label}</a> : <b>{s.label}</b>}
                      <div className="muted" style={{ fontSize: 13 }}>{s.who}{s.link ? "" : " · no procedure yet"}</div>
                    </div>
                    {s.wait && <span className="pill amber">waits {s.wait}</span>}
                    {showFindings && fd && <Link href={`${AUDIT}?f=${fd.id}`} className={`pill ${fd.kind === "missing" ? "" : "red"}`} style={{ textDecoration: "none" }}>{fd.kind === "missing" ? "missing practice" : "finding"} #{fd.rank}</Link>}
                  </li>
                );
              })}
            </ol>
          </>)}

          {page.sections?.map(sec => (
            <section key={sec.h}>
              <h3 style={{ fontSize: 20 }}>{sec.h}</h3>
              <ul style={{ paddingLeft: 20, margin: 0, display: "flex", flexDirection: "column", gap: 4 }}>
                {sec.items.map(it => <li key={it}>{it}</li>)}
              </ul>
            </section>
          ))}

          {added.length > 0 && (
            <section>
              <h3 style={{ fontSize: 20 }}>From your team's answers</h3>
              <ul style={{ paddingLeft: 20, margin: 0 }}>
                {added.map(a => <li key={a.id} style={{ background: "#E9F6EF", borderRadius: 8, padding: "4px 8px", listStylePosition: "inside", marginLeft: -20 }}>{a.addTo} <span className="pill green">added</span></li>)}
              </ul>
            </section>
          )}

          {page.quote && (
            <blockquote style={{ margin: "22px 0", padding: "14px 18px", borderLeft: `4px solid ${BRAND.coral}`, background: BRAND.blush, borderRadius: "0 14px 14px 0" }}>
              <p className="accent" style={{ margin: 0, fontSize: 22, color: BRAND.deep }}>“{page.quote.text}”</p>
              <div className="muted" style={{ fontSize: 13, marginTop: 6 }}>{page.quote.who} · interview at {page.quote.at}</div>
            </blockquote>
          )}

          {showFindings && !!page.findings?.length && page.type === "procedure" && (
            <div style={{ border: `2px solid ${BRAND.coral}`, borderRadius: 16, padding: 16, margin: "18px 0" }}>
              <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: ".08em", textTransform: "uppercase", color: BRAND.coral }}>Ryan's findings on this page</div>
              {page.findings.map(id => { const fd = findingById(id)!; return (
                <p key={id} style={{ margin: "8px 0 0" }}><b>#{fd.rank} {fd.title}.</b> <span className="muted">{fd.summary}</span> <Link href={`${AUDIT}?f=${id}`}>See it in the audit →</Link></p>
              ); })}
            </div>
          )}

          {(page.questions?.length ?? 0) > 0 && (
            <div style={{ background: "#FFF0CC", borderRadius: 16, padding: 16, marginTop: 18 }}>
              <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: ".08em", textTransform: "uppercase", color: "#7A5200" }}>Open questions ({openQs.length})</div>
              {openQs.length === 0 && <p style={{ margin: "8px 0 0" }}>All answered. The page has been updated.</p>}
              {openQs.map(x => (
                <div key={x.id} style={{ display: "flex", gap: 12, alignItems: "center", justifyContent: "space-between", marginTop: 10, flexWrap: "wrap" }}>
                  <div><b>{x.q}</b><div className="muted" style={{ fontSize: 13 }}>Asked of: {x.ask}</div></div>
                  <button className="btn" style={{ padding: "8px 14px", fontSize: 14 }} onClick={() => setAnswered(a => ({ ...a, [x.id]: true }))}>Answer: “{x.answer.slice(0, 38)}…”</button>
                </div>
              ))}
            </div>
          )}
        </>)}
      </article>
    </div>
  );
}

function NavItem({ p, cur, onOpen }: { p: WikiPage; cur: string; onOpen: (id: string) => void }) {
  const on = p.id === cur;
  return (
    <a href="#" onClick={e => { e.preventDefault(); onOpen(p.id); }}
      style={{ padding: "7px 10px", borderRadius: 10, textDecoration: "none", fontWeight: on ? 800 : 600, fontSize: 15, background: on ? "#fff" : "transparent", boxShadow: on ? "var(--shadow)" : "none", paddingLeft: p.type === "procedure" ? 22 : 10 }}>
      {p.type === "flow" ? "▸ " : ""}{p.title}
    </a>
  );
}

function History({ page, added, approved }: { page: WikiPage; added: number; approved: boolean }) {
  const rows = [
    ["Drafted by Ryan", page.updated],
    ["Findings linked", `${page.findings?.length ?? 0} from the audit`],
    ...(added ? [["Updated from answers", `${added} answer${added > 1 ? "s" : ""} from your team`]] : []),
    ...(approved || page.status === "Approved" ? [["Approved", "by your team"]] : []),
  ];
  return (
    <ol style={{ paddingLeft: 20, display: "flex", flexDirection: "column", gap: 10 }}>
      {rows.map(([a, b]) => <li key={a}><b>{a}</b> <span className="muted">· {b}</span></li>)}
    </ol>
  );
}
