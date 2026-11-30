import Link from "next/link";
import type { ReactNode } from "react";
import { Accent, BRAND } from "@/components/brand";
import { CtaBand, SERVICE, SiteFooter, SiteNav } from "@/components/site";
import { DEMO_NOTE } from "@/lib/demo";

export const DEMOS = [
  { k: "docs", href: SERVICE.demo("docs"), title: "Process docs", kicker: "Wiki", body: "Browse the school's flows and procedures, search them, approve a page and answer an open question to watch the doc update." },
  { k: "video", href: SERVICE.demo("video"), title: "Process videos", kicker: "Video", body: "Play the free preview and the full guide for the top finding, chapter by chapter." },
  { k: "audit", href: SERVICE.demo("audit"), title: "Waste and opportunity audit", kicker: "Audit", body: "Explore every finding on the impact/effort matrix: root causes, risk scores, quotes and the remedy." },
  { k: "after", href: SERVICE.after, title: "After the audit", kicker: "Implementation", body: "Step through how we implement the fix: an integration with your systems, or a new system with the guides to run it." },
] as const;

type Cta = { title: ReactNode; sub: ReactNode; label: string; href: string };

/** Frame for each demo page: breadcrumb, title, the "sample school" note, the demo itself, then the other demos.
 *  `laptop` adds a "best viewed on a laptop" subheader; `cta` replaces the default call-to-action band. */
export function DemoShell({ k, title, accent, intro, children, laptop, cta }: { k: (typeof DEMOS)[number]["k"]; title: string; accent: string; intro: ReactNode; children: ReactNode; laptop?: boolean; cta?: Cta }) {
  return (
    <main>
      <SiteNav />
      <header className="section" style={{ paddingTop: 28, paddingBottom: 26, maxWidth: 1180 }}>
        <nav aria-label="Breadcrumb" style={{ fontSize: 14, fontWeight: 600, marginBottom: 14 }}>
          <Link href={SERVICE.base}>{SERVICE.name}</Link> <span className="muted">/</span> <Link href={SERVICE.demos}>Demos</Link>
        </nav>
        <h1 className="h-hero" style={{ fontSize: "clamp(36px, 5vw, 58px)" }}>{title} <Accent>{accent}</Accent></h1>
        {laptop && <p style={{ margin: "10px 0 0", fontSize: 15, fontWeight: 700, color: BRAND.violet }}>Best viewed on a laptop or desktop.</p>}
        <p className="muted" style={{ fontSize: 19, maxWidth: 780, margin: "14px 0 12px" }}>{intro}</p>
        <p style={{ display: "inline-block", margin: 0, fontSize: 14, background: "#FFF0CC", color: BRAND.deep, borderRadius: 12, padding: "8px 12px" }}>{DEMO_NOTE}</p>
      </header>
      <section className="section" style={{ maxWidth: 1180 }}>{children}</section>
      <section className="section" style={{ paddingTop: 56, maxWidth: 1180 }}>
        <h2 style={{ fontSize: 24, fontWeight: 800, margin: "0 0 14px" }}>More demos</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
          {DEMOS.filter(d => d.k !== k).map(d => (
            <Link key={d.k} href={d.href} className="card" style={{ textDecoration: "none", color: "inherit", padding: 18 }}>
              <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: ".08em", textTransform: "uppercase", color: BRAND.violet }}>{d.kicker}</div>
              <b style={{ fontSize: 18 }}>{d.title} →</b>
            </Link>
          ))}
        </div>
      </section>
      {cta ? <CtaBand href={cta.href} label={cta.label} sub={cta.sub}>{cta.title}</CtaBand> : <CtaBand />}
      <SiteFooter />
    </main>
  );
}
