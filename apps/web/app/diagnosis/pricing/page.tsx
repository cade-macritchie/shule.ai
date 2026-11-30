import Link from "next/link";
import { Accent, BRAND } from "@/components/brand";
import { CtaBand, SERVICE, SiteFooter, SiteNav } from "@/components/site";
import { FREE_SUMMARY, GUIDE_NAME, GUIDE_PRICE, PAID_SUMMARY } from "@/lib/pricing";

export const metadata = {
  title: "Pricing · Constraint Diagnosis · shule",
  description: "Interviews, process docs, the audit and the videos are free. Pay only for an AI agent-ready implementation guide or for help implementing the fix.",
};

const FREE = [
  "Outreach, scheduling and reminders for everyone you name",
  "AI interviews in the browser, with screen sharing",
  "Wiki-style process documentation: each flow and its procedures, with owners, systems and open questions",
  "A waste and opportunity audit: wastes, root causes, missing practices, risk scores and an impact/effort view of every finding",
  "A remedy for each cause, with an improvement roadmap and a control plan",
  "A short animated video for each major problem: current state, root cause, and what it looks like once it's fixed",
  "A questions board, and docs that update as your team answers",
  "Re-run the audit or focus an optimization on one finding",
];

const GUIDE = [
  "A complete, step-by-step build guide for one remedy",
  "The real systems, fields, rules and owners involved, filled in",
  "A ready-to-paste prompt so an AI agent or assistant can build it with your team",
  "A control plan so the gains stick",
  "Hand it to whoever does the work, in-house or a volunteer",
];

const HELP = [
  "Cade reads your audit and videos himself",
  "You agree on a solution together",
  "We connect to the systems you already use, or build a new one with the guides to run it",
  "Handed off for your testing and approval",
];

const FAQ = [
  ["Is the interview and audit really free?", `Yes. The interviews, process docs, audit and videos cost nothing. You only pay if you want a complete ${GUIDE_NAME} to fix something yourself, or our help implementing it.`],
  ["What if nothing is actually broken?", "Then the diagnosis says so, and looks for what's missing instead. Often the constraint comes from a practice the school never started: teachers found only by word of mouth, no follow-up after tours, no written procedures. Those get a remedy too."],
  [`What's in the ${GUIDE_NAME}?`, "Numbered build steps for one remedy, with your systems, fields and rules filled in, and a prompt written for that fix. Paste it into an AI agent or assistant and it walks your team through building it, step by step."],
  ["What's in the videos?", "The current state of the process, the wastes we found, the root cause, and what it looks like once it's fixed. They're free, and your team keeps them."],
  ["Can you implement the fix for us?", "Yes. After the audit, Cade reads your docs and videos and you agree on a solution together. We either securely connect to the systems you already use and implement an integration, or build a new system with the guides to run it, then hand it off for your testing and approval. It's scoped and quoted once the solution is agreed."],
  ["Who is Ryan?", "Ryan is our AI constraint consultant. He runs the interviews and writes the docs, audit and videos, following a method Cade designed step by step. He says he's an AI at the start of every interview."],
  ["Why an AI interviewer?", "It can meet each person when it suits them, ask patient follow-up questions, and turn the conversation into docs right away. People can end the interview at any time."],
  ["Who sees the recordings?", "Only the people in your organization you give portal access to. Personal details on screen are blurred automatically, and raw recordings are deleted after 30 days."],
  ["Can we edit the docs?", "Yes. Answer questions in the portal or approve pages as they are. Answers are written back into the docs."],
  ["What if someone isn't comfortable talking to an AI?", "That's completely fine. They agree on screen before starting and can stop at any time, and nothing is recorded unless they begin."],
];

const TIER = { borderRadius: "200px 200px 28px 28px", padding: "72px 28px 32px" } as const;
const KICK = { fontSize: 14, fontWeight: 700, letterSpacing: ".08em", textTransform: "uppercase" } as const;
const BIG = { fontSize: 52, fontWeight: 800, letterSpacing: "-.03em", margin: "8px 0 4px" } as const;
const LIST = { margin: "24px 0 28px", paddingLeft: 20, display: "flex", flexDirection: "column", gap: 8 } as const;

export default function Pricing() {
  return (
    <main>
      <SiteNav />

      <header className="section" style={{ paddingTop: 32, paddingBottom: 40, maxWidth: 960, textAlign: "center" }}>
        <span className="eyebrow">Pricing</span>
        <h1 className="h-hero" style={{ marginTop: 20, fontSize: "clamp(40px, 5.5vw, 66px)" }}>The audit is free. Pay only to <Accent>implement</Accent> the fix.</h1>
        <p className="muted" style={{ fontSize: 20, maxWidth: 700, margin: "18px auto 0" }}>
          {FREE_SUMMARY} {PAID_SUMMARY} <Link href={SERVICE.how}>How it works →</Link> · <Link href={SERVICE.demos}>Try the demos →</Link>
        </p>
      </header>

      <section id="pricing" className="section" style={{ paddingTop: 24, maxWidth: 1180 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(300px, 100%), 1fr))", gap: 24 }}>
          <div className="card" style={TIER}>
            <div style={{ textAlign: "center" }}>
              <div style={{ ...KICK, color: BRAND.violet }}>Interviews, docs, audit and videos</div>
              <div style={BIG}>Free</div>
              <div className="muted">for every process and person you name</div>
            </div>
            <ul style={LIST}>{FREE.map(f => <li key={f}>{f}</li>)}</ul>
            <div style={{ textAlign: "center" }}><Link className="btn lg" href={SERVICE.start()}>Start my free audit</Link></div>
          </div>
          <div style={{ ...TIER, background: BRAND.violet, color: "#fff" }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ ...KICK, color: BRAND.butter }}>Do it yourself</div>
              <div style={BIG}>{GUIDE_PRICE}</div>
              <div style={{ color: "#E4DAF5" }}>per remedy · an {GUIDE_NAME}</div>
            </div>
            <ul style={LIST}>{GUIDE.map(f => <li key={f}>{f}</li>)}</ul>
            <p style={{ margin: 0, textAlign: "center", color: "#E4DAF5", fontSize: 15 }}>Download it from your portal, only for the remedies you pick.</p>
          </div>
          <div style={{ ...TIER, background: BRAND.deep, color: "#fff" }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ ...KICK, color: BRAND.butter }}>Done with you</div>
              <div style={{ ...BIG, fontSize: 40, margin: "18px 0 10px" }}>Quoted</div>
              <div style={{ color: "#D9DEEC" }}>help implementing, scoped once the solution is agreed</div>
            </div>
            <ul style={LIST}>{HELP.map(f => <li key={f}>{f}</li>)}</ul>
            <div style={{ textAlign: "center" }}><Link className="btn lg" href={SERVICE.after} style={{ background: BRAND.warm, color: BRAND.deep }}>After the audit →</Link></div>
          </div>
        </div>
      </section>

      <section id="faq" className="section" style={{ paddingTop: 72, maxWidth: 820 }}>
        <h2 style={{ fontSize: "clamp(28px, 3.5vw, 40px)", fontWeight: 800, margin: "0 0 20px" }}>Common <Accent>questions.</Accent></h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {FAQ.map(([q, a]) => (
            <details key={q} className="card" style={{ padding: "18px 22px" }}>
              <summary style={{ fontWeight: 700, fontSize: 18, cursor: "pointer" }}>{q}</summary>
              <p className="muted" style={{ margin: "10px 0 0" }}>{a}</p>
            </details>
          ))}
        </div>
      </section>

      <CtaBand />
      <SiteFooter />
    </main>
  );
}
