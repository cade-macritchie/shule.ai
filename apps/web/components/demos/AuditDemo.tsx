"use client";
// Waste and opportunity audit demo: the portal's Findings tab with the sample school's findings.
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BRAND } from "@/components/brand";
import { FindingsMatrix, WasteHeat } from "@/components/FindingsMatrix";
import { DEMO_CONSTRAINT, FINDINGS, findingById, pageById } from "@/lib/demo";

type Filter = "all" | "broken" | "missing";

export function AuditDemo() {
  const [filter, setFilter] = useState<Filter>("all");
  const [pick, setPick] = useState(FINDINGS[0].id);
  const [showMatrix, setShowMatrix] = useState(false);   // phones only: the charts start collapsed
  const [detailOpen, setDetailOpen] = useState(true);    // phones: root causes, whys and risk start collapsed
  useEffect(() => {
    const f = new URLSearchParams(window.location.search).get("f");
    if (f && findingById(f)) setPick(f);
    if (window.matchMedia("(max-width: 760px)").matches) setDetailOpen(false);
  }, []);
  const rows = useMemo(() => FINDINGS.filter(f => filter === "all" || f.kind === filter), [filter]);
  const fd = findingById(pick)!;
  const select = (id: string) => { setPick(id); document.getElementById("finding")?.scrollIntoView({ behavior: "smooth", block: "start" }); };

  const stats = [
    ["Findings", FINDINGS.length],
    ["Waste (broken)", FINDINGS.filter(f => f.kind === "broken").length],
    ["Opportunities (missing)", FINDINGS.filter(f => f.kind === "missing").length],
    ["Quick wins", FINDINGS.filter(f => f.quadrant === "Quick win").length],
  ] as const;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div className="card" style={{ padding: 22, display: "flex", gap: 18, flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: ".08em", textTransform: "uppercase", color: BRAND.violet }}>Constraint</div>
          <div style={{ fontSize: 24, fontWeight: 800 }}>{DEMO_CONSTRAINT}</div>
        </div>
        <div style={{ display: "flex", gap: 22, flexWrap: "wrap" }}>
          {stats.map(([k, v]) => <div key={k}><div style={{ fontSize: 30, fontWeight: 800, lineHeight: 1 }}>{v}</div><div className="muted" style={{ fontSize: 13 }}>{k}</div></div>)}
        </div>
      </div>

      <div className="tabs" style={{ margin: 0 }} role="group" aria-label="Filter findings">
        {([["all", "All findings"], ["broken", "Waste: what's broken"], ["missing", "Opportunities: what's missing"]] as const).map(([k, l]) => (
          <button key={k} className={filter === k ? "on" : ""} onClick={() => setFilter(k)}>{l}</button>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(320px, 100%), 1fr))", gap: 20 }}>
        <button className="btn ghost audit-charts-toggle" onClick={() => setShowMatrix(v => !v)} aria-expanded={showMatrix}>
          {showMatrix ? "Hide the charts" : "Show the impact/effort matrix and waste map"}
        </button>
        <div className={`card audit-charts${showMatrix ? " show" : ""}`}>
          <h3 style={{ margin: "0 0 4px" }}>Impact vs effort</h3>
          <p className="muted" style={{ margin: "0 0 10px", fontSize: 14 }}>Bubble size is the risk score; red is a major finding. Click a bubble.</p>
          <FindingsMatrix rows={rows} onPick={select} />
          <h4 style={{ margin: "18px 0 8px" }}>Where the waste is</h4>
          <WasteHeat rows={FINDINGS.filter(f => f.kind === "broken")} />
        </div>
        <div className="card audit-ranked" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <h3 style={{ margin: 0 }}>Ranked by how much each frees the constraint</h3>
          {rows.map(r => (
            <button key={r.id} onClick={() => select(r.id)} style={{ textAlign: "left", border: r.id === pick ? `2px solid ${BRAND.coral}` : "1px solid var(--line)", background: "#fff", borderRadius: 14, padding: "10px 14px", cursor: "pointer", font: "inherit", color: "inherit" }}>
              <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                <b>#{r.rank}</b> <span style={{ fontWeight: 700 }}>{r.title}</span>
              </div>
              <div style={{ marginTop: 4, display: "flex", flexWrap: "wrap", gap: 4 }}>
                <span className={`pill ${r.kind === "missing" ? "" : "red"}`}>{r.kind === "missing" ? "missing practice" : "waste"}</span>
                <span className="pill amber">{r.quadrant}</span>
                <span className="pill">risk {r.rpn}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <section id="finding" className="card audit-finding" style={{ padding: 28, scrollMarginTop: 20 }}>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <span className={`pill ${fd.kind === "missing" ? "" : "red"}`}>{fd.kind === "missing" ? "Opportunity: something's missing" : "Waste: something's broken"}</span>
          <span className="pill amber">{fd.quadrant}</span>
          <span className="pill">confidence: {fd.confidence}</span>
        </div>
        <h2 style={{ margin: "10px 0 6px", fontSize: 30, fontWeight: 800 }}>#{fd.rank} {fd.title}</h2>
        <p style={{ fontSize: 18, margin: "0 0 18px", maxWidth: 820 }}>{fd.summary}</p>

        {!detailOpen && <button className="btn ghost" style={{ marginBottom: 14 }} onClick={() => setDetailOpen(true)}>Show root causes, “why?” and risk score</button>}
        {detailOpen && <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(260px, 100%), 1fr))", gap: 18 }}>
          <div>
            <h4 style={{ margin: "0 0 8px" }}>Root causes</h4>
            <ul style={{ margin: 0, paddingLeft: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 6 }}>
              {fd.causes.map(c => (
                <li key={c.cause} style={{ background: c.root ? BRAND.blush : "#F7F2EE", borderRadius: 10, padding: "8px 10px" }}>
                  <span className="muted" style={{ fontSize: 12, fontWeight: 700 }}>{c.m}</span><br />{c.cause} {c.root && <span className="pill red">root cause</span>}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 style={{ margin: "0 0 8px" }}>Asking “why?”</h4>
            <ol style={{ margin: 0, paddingLeft: 20, display: "flex", flexDirection: "column", gap: 4 }}>{fd.whys.map(w => <li key={w}>{w}</li>)}</ol>
          </div>
          <div>
            <h4 style={{ margin: "0 0 8px" }}>Risk score {fd.rpn}</h4>
            <div style={{ display: "flex", gap: 8 }}>
              {(["Severity", "Occurrence", "Detection"] as const).map((k, i) => (
                <div key={k} style={{ flex: 1, background: "#EDE6F6", borderRadius: "18px 18px 8px 8px", padding: "10px 6px", textAlign: "center" }}>
                  <div style={{ fontSize: 24, fontWeight: 800 }}>{fd.sod[i]}</div><div style={{ fontSize: 12 }}>{k}</div>
                </div>
              ))}
            </div>
            <p className="muted" style={{ fontSize: 13, margin: "8px 0 0" }}>How bad it is × how often it happens × how hard it is to catch (each out of 10).</p>
            {fd.waste.length > 0 && fd.kind === "broken" && <p style={{ margin: "10px 0 0" }}>{fd.waste.map(w => <span key={w} className="pill red">{w}</span>)}</p>}
          </div>
        </div>}

        <blockquote style={{ margin: "22px 0", padding: "12px 16px", borderLeft: `4px solid ${BRAND.coral}`, background: "#FFF8F3", borderRadius: "0 12px 12px 0" }}>
          <span className="accent" style={{ fontSize: 22, color: BRAND.deep }}>“{fd.quote.text}”</span>
          <div className="muted" style={{ fontSize: 13 }}>{fd.quote.who}</div>
        </blockquote>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(260px, 100%), 1fr))", gap: 18 }}>
          {fd.metric && (
            <div style={{ background: "#FFF0CC", borderRadius: 16, padding: 18 }}>
              <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: ".08em", textTransform: "uppercase", color: "#7A5200" }}>{fd.metric.label} ({fd.metric.source})</div>
              <div style={{ fontSize: 26, fontWeight: 800, marginTop: 6 }}>{fd.metric.baseline} → {fd.metric.target}</div>
            </div>
          )}
          <div style={{ background: BRAND.deep, color: "#fff", borderRadius: 16, padding: 18 }}>
            <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: ".08em", textTransform: "uppercase", color: BRAND.butter }}>
              Remedy · {fd.remedy.path === "integration" ? "constraint-solving integration" : "new constraint-solving system"}
            </div>
            <div style={{ fontSize: 20, fontWeight: 800, margin: "6px 0" }}>{fd.remedy.title}</div>
            <p style={{ margin: 0, color: "#D9DEEC" }}>{fd.remedy.what}</p>
          </div>
        </div>

        <p style={{ marginTop: 20, display: "flex", gap: 20, flexWrap: "wrap", fontWeight: 700 }}>
          {fd.pages.map(p => <Link key={p} href={`/diagnosis/demos/docs?page=${p}`}>Open “{pageById(p)?.title}” in the docs →</Link>)}
          {fd.id === "f1" && <Link href="/diagnosis/demos/video">Watch the process video →</Link>}
          <Link href={`/diagnosis/after-the-audit?path=${fd.remedy.path}`}>How we'd implement it →</Link>
        </p>
      </section>
    </div>
  );
}
