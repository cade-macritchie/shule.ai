import { Accent, BRAND } from "@/components/brand";
import { AfterAudit } from "@/components/demos/AfterAudit";
import { DemoShell } from "@/components/demos/DemoShell";
import { HumanDesign } from "@/components/site";

export const metadata = {
  title: "After the audit · Constraint Diagnosis · shule",
  description: "How we implement the fix: a constraint-solving integration with the systems you use, or a new constraint-solving system with the guides to run it.",
};

const FIRST = [
  { n: 1, t: "I read your audit", b: "I read through your audit documents and process videos myself, so the solution starts from what your people actually said." },
  { n: 2, t: "We agree on the solution", b: "We meet and solidify a solution together: which findings to tackle, what “done” looks like, and the number from your control plan that should move." },
];

export default function Page() {
  return (
    <DemoShell k="after" title="After the" accent="audit."
      intro={<>The diagnosis is free and yours to keep. If you want help with the fix, this is how we implement it. The agents move fast; the plan, the review and the handoff follow a <HumanDesign>purposeful human design</HumanDesign>.</>}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16, marginBottom: 26 }}>
        {FIRST.map(s => (
          <div key={s.n} className="card" style={{ display: "flex", gap: 16, alignItems: "flex-start", padding: 22 }}>
            <div style={{ width: 44, height: 54, flex: "none", borderRadius: "22px 22px 8px 8px", background: BRAND.coral, color: "#fff", fontWeight: 800, fontSize: 20, display: "grid", placeItems: "center" }}>{s.n}</div>
            <div><h2 style={{ margin: "0 0 4px", fontSize: 22, fontWeight: 800 }}>{s.t}</h2><p className="muted" style={{ margin: 0 }}>{s.b}</p></div>
          </div>
        ))}
      </div>
      <h2 style={{ fontSize: "clamp(26px, 3.4vw, 36px)", fontWeight: 800, margin: "0 0 6px" }}>Then the solution takes one of two <Accent>shapes.</Accent></h2>
      <p className="muted" style={{ fontSize: 18, margin: "0 0 18px", maxWidth: 760 }}>Pick one to step through it. Implementation is scoped and quoted once we've agreed on the solution.</p>
      <AfterAudit />
    </DemoShell>
  );
}
