"use client";
// After the audit: the two kinds of constraint-solving solution, as an interactive walkthrough.
import Link from "next/link";
import { useEffect, useState } from "react";
import { BRAND } from "@/components/brand";
import { findingById } from "@/lib/demo";

type Path = "integration" | "new";

export const PATHS: Record<Path, { name: string; tag: string; when: string; example: string; steps: { t: string; b: string; who: string }[] }> = {
  integration: {
    name: "Constraint-solving integration",
    tag: "Fix it inside the systems you already use",
    when: "The fix lives in tools you already have: your website form, enrollment system, SIS, tuition or HR system, email or calendar.",
    example: "f1",
    steps: [
      { t: "Connect securely", who: "You approve · Cade sets up", b: "We connect only to the systems the solution needs, with the narrowest access that does the job, credentials you can revoke at any time, and a test copy wherever your system offers one." },
      { t: "Agents implement it, fast", who: "Agents build · Cade reviews", b: "Agents build the integration to the agreed design: field mappings, automations, workflows, reports and alerts. Cade reviews every change before it reaches you." },
      { t: "You test and approve", who: "Your team", b: "Your team tries it with real cases. Nothing goes live until you approve it, and we fix anything that doesn't feel right." },
      { t: "Measure the constraint", who: "Ryan + your team", b: "The control plan from your audit becomes a weekly check, so you can see the constraint loosen, not just the task get faster." },
    ],
  },
  new: {
    name: "New constraint-solving system",
    tag: "Build what your school has never had",
    when: "The constraint comes from something missing: a practice, a program or a tool the school doesn't have yet.",
    example: "f2",
    steps: [
      { t: "Design it with you", who: "Cade + your team", b: "We shape the system around how your people really work, using what the interviews showed: who owns each step, what they need to see, and what counts as done." },
      { t: "Cade builds the system", who: "Cade, with agents", b: "Cade builds the software, using agents to move quickly, and keeps it as simple as the job allows so your team can own it." },
      { t: "Process guides to run it", who: "Ryan + Cade", b: "You get the guides needed to operate it: wiki-style docs for each procedure and short video guides, like the ones in the demos." },
      { t: "Handoff for testing and approval", who: "Your team", b: "We hand it to your team to test. It goes into daily use only once you've approved it." },
      { t: "Measure the constraint", who: "Ryan + your team", b: "The control plan becomes a weekly check on the number that matters, such as tour-to-application rate." },
    ],
  },
};

const QUESTIONS = [
  { q: "Does the fix mostly happen inside systems you already use?", yes: "integration" as Path },
  { q: "Is the problem that something has never been done at all?", yes: "new" as Path },
];

export function AfterAudit() {
  const [path, setPath] = useState<Path>("integration");
  const [step, setStep] = useState(0);
  const [ans, setAns] = useState<(boolean | null)[]>([null, null]);
  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("path");
    if (p === "integration" || p === "new") setPath(p);
  }, []);
  const choose = (p: Path) => { setPath(p); setStep(0); };
  const P = PATHS[path];
  const ex = findingById(P.example)!;
  const suggest: Path | null = ans[1] === true ? "new" : ans[0] === true ? "integration" : ans[0] === false && ans[1] === false ? "integration" : null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      <div role="tablist" aria-label="Solution type" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
        {(Object.keys(PATHS) as Path[]).map(k => {
          const on = k === path;
          return (
            <button key={k} role="tab" aria-selected={on} onClick={() => choose(k)}
              style={{ textAlign: "left", cursor: "pointer", font: "inherit", border: on ? `3px solid ${BRAND.coral}` : "3px solid transparent", borderRadius: "28px 28px 14px 14px", padding: 22,
                background: k === "integration" ? BRAND.blush : "#EDE6F6", color: BRAND.deep, boxShadow: on ? "0 12px 28px rgba(200,64,43,.18)" : "none" }}>
              <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: ".08em", textTransform: "uppercase", color: k === "integration" ? "#A8341F" : "#4A2F7A" }}>{k === "integration" ? "Path A" : "Path B"}</div>
              <div style={{ fontSize: 24, fontWeight: 800, margin: "4px 0" }}>{PATHS[k].name}</div>
              <div style={{ fontWeight: 600 }}>{PATHS[k].tag}</div>
              <p style={{ margin: "8px 0 0", color: BRAND.ink2, fontSize: 15 }}>{PATHS[k].when}</p>
            </button>
          );
        })}
      </div>

      <div className="card after-steps" style={{ padding: 26, display: "grid", gridTemplateColumns: "minmax(220px, 300px) 1fr", gap: 24 }}>
        <ol style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 6 }}>
          {P.steps.map((s, i) => (
            <li key={s.t}>
              <button onClick={() => setStep(i)} style={{ width: "100%", textAlign: "left", cursor: "pointer", border: 0, borderRadius: 14, padding: "10px 12px", font: "700 15px var(--sans)", display: "flex", gap: 10, alignItems: "center",
                background: i === step ? BRAND.deep : i < step ? "#E9F6EF" : "#FBF4EE", color: i === step ? "#fff" : BRAND.deep }}>
                <span style={{ width: 26, height: 30, flex: "none", borderRadius: "13px 13px 5px 5px", background: i === step ? BRAND.coral : "#fff", color: i === step ? "#fff" : BRAND.deep, display: "grid", placeItems: "center", fontSize: 13 }}>{i < step ? "✓" : i + 1}</span>
                {s.t}
              </button>
            </li>
          ))}
        </ol>
        <div>
          <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: ".08em", textTransform: "uppercase", color: BRAND.violet }}>Step {step + 1} · {P.steps[step].who}</div>
          <h3 style={{ margin: "6px 0 8px", fontSize: 26, fontWeight: 800 }}>{P.steps[step].t}</h3>
          <p style={{ margin: 0, fontSize: 18 }}>{P.steps[step].b}</p>
          <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
            <button className="btn ghost" disabled={step === 0} onClick={() => setStep(s => s - 1)}>← Back</button>
            {step < P.steps.length - 1 ? <button className="btn" onClick={() => setStep(s => s + 1)}>Next step →</button> : <Link className="btn" href="/start">Start with the free diagnosis</Link>}
          </div>
          <div style={{ marginTop: 22, background: "#FFF8F3", borderRadius: 16, padding: 16, border: "1px solid var(--line)" }}>
            <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: ".08em", textTransform: "uppercase", color: BRAND.coral }}>In the sample audit</div>
            <p style={{ margin: "6px 0 0" }}><b>Finding #{ex.rank}: {ex.title}.</b> {ex.remedy.what} <Link href={`/diagnosis/demos/audit?f=${ex.id}`}>See the finding →</Link></p>
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: 22 }}>
        <h3 style={{ margin: "0 0 10px" }}>Which path fits?</h3>
        {QUESTIONS.map((x, i) => (
          <div key={x.q} style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", margin: "8px 0" }}>
            <span style={{ flex: 1, minWidth: 240, fontWeight: 600 }}>{x.q}</span>
            {[true, false].map(v => (
              <button key={String(v)} onClick={() => setAns(a => a.map((y, j) => (j === i ? v : y)))} className={`btn ${ans[i] === v ? "" : "ghost"}`} style={{ padding: "8px 16px" }}>{v ? "Yes" : "No"}</button>
            ))}
          </div>
        ))}
        {suggest && (
          <p style={{ margin: "12px 0 0" }}>
            Sounds like a <b>{PATHS[suggest].name.toLowerCase()}</b>. {suggest !== path && <button className="btn violet" style={{ padding: "6px 14px", marginLeft: 6 }} onClick={() => choose(suggest)}>Show me that path</button>}
            <span className="muted"> Often it's both: an integration for what's broken and a new system for what's missing.</span>
          </p>
        )}
      </div>
    </div>
  );
}
