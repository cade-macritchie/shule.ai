import Link from "next/link";
import { Accent, BRAND } from "@/components/brand";
import { CtaBand, H2, MeetRyan, SERVICE, SiteFooter, SiteNav } from "@/components/site";
import { AGENTS } from "@/lib/agents";

export const metadata = {
  title: "The human behind the agents · shule",
  description: "Cade designed every step shule's AI agents take, and reads every audit himself. Here's who he is and how the work is designed.",
};

const BACKGROUND = [
  { t: "Admissions and enrollment", b: "Cade works in admissions and enrollment intelligence at a seminary: funnels, CRMs, dashboards and the handoffs between offices. Most of the constraints shule looks for, he has worked inside." },
  { t: "Pastoral ministry", b: "He serves as a pastor to families and students at his local church, across teaching, youth programs and the executive and financial side of church life, and is studying theology toward a pastoral calling." },
  { t: "Systems and automation", b: "Before shule, he worked as a freelance systems integrator, building AI, n8n, Make.com and Airtable automations for marketing and document processing." },
];

const DESIGN = [
  { t: "Every question", b: `${AGENTS.ryan.name}'s interview plan, the order he covers a process in, and the follow-ups he asks were written on purpose: trigger, steps, handoffs, waits, defects, exceptions, then pain.` },
  { t: "Every finding", b: "A finding only counts if it is tied to your constraint, scored for risk and backed by a quote from the interview. Anything unconfirmed becomes a question for your team, not a guess." },
  { t: "Every handoff", b: "What the agents may do on their own, and what waits for a person, is decided up front. Consent, solutions and anything touching your systems always wait for a person." },
  { t: "Every audit", b: "Cade reads each audit and its videos himself before any solution is proposed, and leads the conversation where you agree on one." },
];

export default function About() {
  return (
    <main>
      <SiteNav area="company" />

      <header className="section hero" style={{ paddingTop: 32, paddingBottom: 48 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <span className="eyebrow" style={{ alignSelf: "flex-start" }}>About shule</span>
          <h1 className="h-hero" style={{ fontSize: "clamp(42px, 5.6vw, 70px)" }}>The human behind the <Accent>agents.</Accent></h1>
          <p className="muted" style={{ margin: 0, fontSize: 20, maxWidth: 620 }}>
            {AGENTS.ryan.name}, our AI constraint consultant, does the legwork. I'm Cade, and I designed every step he takes, so the work
            your school gets follows a method someone thought through on purpose, start to finish.
          </p>
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
            <Link className="btn lg" href={SERVICE.start()}>Free audit</Link>
            <Link className="btn ghost lg" href="#design">How the agents are designed</Link>
          </div>
        </div>
        <div style={{ display: "grid", placeItems: "center" }}>
          {/* Portrait goes here: swap this arch for <Image src={portrait} …/> once there's a photo. */}
          <div className="tex-chalk" aria-label="Portrait of Cade (placeholder)" role="img"
            style={{ width: "min(100%, 360px)", aspectRatio: "4 / 5", borderRadius: "180px 180px 28px 28px", boxShadow: "inset 0 0 0 10px #6B4226, inset 0 0 60px rgba(0,0,0,.45)", display: "grid", placeItems: "center" }}>
            <span style={{ fontFamily: "var(--serif)", fontStyle: "italic", fontSize: 140, color: "#F4F1EA", opacity: .9 }}>C</span>
          </div>
        </div>
      </header>

      <div className="section"><div className="beam-rule" /></div>

      <section className="section" style={{ paddingTop: 56, maxWidth: 1080 }}>
        <H2 center={false}>Where I <Accent>come from.</Accent></H2>
        <div className="cols3" style={{ marginTop: 18 }}>
          {BACKGROUND.map(x => (
            <div key={x.t} className="card" style={{ display: "flex", flexDirection: "column", gap: 8, padding: 26 }}>
              <h3 style={{ margin: 0, fontSize: 21, fontWeight: 800 }}>{x.t}</h3>
              <p className="muted" style={{ margin: 0 }}>{x.b}</p>
            </div>
          ))}
        </div>
        <p style={{ fontSize: 19, maxWidth: 820, marginTop: 28 }}>
          Christian schools carry a big mission on small staffs. The way the work really runs usually lives in a few people's heads,
          and the thing holding the school back is rarely the thing everyone is busy with. I started shule to find that one constraint
          and fix it, without asking a tired front office to fill in another spreadsheet.
        </p>
      </section>

      <section id="design" className="section" style={{ paddingTop: 64, maxWidth: 1080 }}>
        <H2 center={false}>A purposeful <Accent>human design.</Accent></H2>
        <p className="muted" style={{ fontSize: 18, maxWidth: 760, margin: "0 0 22px" }}>
          The agents are fast, patient and available at any hour. What they aren't is the author of the method. These parts are designed by a person:
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 16 }}>
          {DESIGN.map((d, i) => (
            <div key={d.t} style={{ background: [BRAND.blush, "#EDE6F6", "#FFF0CC", BRAND.blush][i], borderRadius: "28px 28px 12px 12px", padding: 24 }}>
              <h3 style={{ margin: "0 0 6px", fontSize: 19, fontWeight: 800 }}>{d.t}</h3>
              <p style={{ margin: 0, color: BRAND.ink2 }}>{d.b}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="ryan" className="section" style={{ paddingTop: 64 }}>
        <H2>Meet <Accent>Ryan.</Accent></H2>
        <p className="muted" style={{ textAlign: "center", margin: "0 auto 26px", maxWidth: 600, fontSize: 18 }}>He tells everyone he's an AI, every time.</p>
        <MeetRyan />
        <p style={{ textAlign: "center", marginTop: 22, fontWeight: 700 }}><Link href={SERVICE.after}>What I do personally after the audit →</Link></p>
      </section>

      <CtaBand>Let's find your school's <span className="accent" style={{ color: "#fff" }}>#1 constraint.</span></CtaBand>
      <SiteFooter />
    </main>
  );
}
