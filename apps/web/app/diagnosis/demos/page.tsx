import Link from "next/link";
import { Accent, BRAND } from "@/components/brand";
import { DELIVERABLE_ART } from "@/components/DeliverableArt";
import { DEMOS } from "@/components/demos/DemoShell";
import { CtaBand, RyanByDesign, SERVICE, SiteFooter, SiteNav } from "@/components/site";
import { DEMO_CONSTRAINT, DEMO_NOTE, DEMO_SCHOOL } from "@/lib/demo";

export const metadata = {
  title: "Demos · Constraint Diagnosis · shule",
  description: "Try every deliverable hands-on: wiki-style process docs, process videos, the waste and opportunity audit, and how we implement the fix.",
};

const ART = [DELIVERABLE_ART[0], DELIVERABLE_ART[2], DELIVERABLE_ART[1], DELIVERABLE_ART[3]];
const TINT = [BRAND.blush, BRAND.violet, BRAND.butter, BRAND.deep];
const INK = [BRAND.deep, "#fff", BRAND.deep, "#fff"];

export default function Demos() {
  return (
    <main>
      <SiteNav />
      <header className="section" style={{ paddingTop: 32, paddingBottom: 32, maxWidth: 960 }}>
        <span className="eyebrow">Demos</span>
        <h1 className="h-hero" style={{ marginTop: 20 }}>Get your hands on the <Accent>deliverables.</Accent></h1>
        <p className="muted" style={{ fontSize: 20, maxWidth: 720 }}>
          Everything here comes from one sample engagement: {DEMO_SCHOOL}, whose constraint is “{DEMO_CONSTRAINT.toLowerCase()}”.
          Click around the way your team would in its portal.
        </p>
        <RyanByDesign style={{ maxWidth: 720, fontSize: 17 }} />
      </header>
      <section className="section" style={{ maxWidth: 1180 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: 18 }}>
          {DEMOS.map((d, i) => { const Art = ART[i]; return (
            <Link key={d.k} href={d.href} style={{ background: TINT[i], color: INK[i], borderRadius: "120px 120px 24px 24px", padding: "46px 20px 26px", textDecoration: "none", display: "flex", flexDirection: "column", gap: 10, textAlign: "center" }}>
              <div style={{ borderRadius: 16, overflow: "hidden", boxShadow: "0 8px 20px rgba(27,43,91,.14)", marginBottom: 6 }}><Art /></div>
              <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: ".1em", textTransform: "uppercase", opacity: .8 }}>{i + 1} · {d.kicker}</div>
              <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>{d.title}</h2>
              <p style={{ margin: 0, opacity: .85 }}>{d.body}</p>
              <span style={{ fontWeight: 800, marginTop: "auto" }}>Try it →</span>
            </Link>
          ); })}
        </div>
        <p className="muted" style={{ textAlign: "center", fontSize: 14, marginTop: 18 }}>{DEMO_NOTE} <Link href={SERVICE.how}>How it works →</Link></p>
      </section>
      <CtaBand />
      <SiteFooter />
    </main>
  );
}
