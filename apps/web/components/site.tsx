import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { Accent, BRAND, Logo, VERSE } from "@/components/brand";
import { CONSTRAINTS } from "@/lib/constraints";
import { ABOUT_PATH, AGENTS } from "@/lib/agents";
import { LeilaChat } from "@/components/LeilaChat";

/** Site map: shule (company) → services. Constraint Diagnosis is the first service. */
export const SERVICE = {
  name: "Constraint Diagnosis",
  base: "/diagnosis",
  constraint: (id: string) => `/diagnosis/constraints/${id}`,
  how: "/diagnosis/how-it-works",
  pricing: "/diagnosis/pricing",
  demos: "/diagnosis/demos",
  demo: (k: "docs" | "video" | "audit") => `/diagnosis/demos/${k}`,
  after: "/diagnosis/after-the-audit",
  start: (id?: string) => (id ? `/start?constraint=${id}` : "/start"),
};

export const SERVE = ["Christian K–12 and classical schools", "Christian colleges and universities", "Seminaries", "Churches and ministry offices"];
export const TINTS = [[BRAND.blush, "#A8341F"], ["#EDE6F6", "#4A2F7A"], ["#FFF0CC", "#7A5200"], [BRAND.blush, "#A8341F"], ["#EDE6F6", "#4A2F7A"]];

function ConstraintMenu() {
  return (
    <details className="menu">
      <summary>Constraints</summary>
      <div className="menu-panel">
        {CONSTRAINTS.map(c => <Link key={c.id} href={SERVICE.constraint(c.id)}>{c.title}</Link>)}
      </div>
    </details>
  );
}

/** Top navigation. On the company page it points at services; inside a service it shows that service's pages. */
export function SiteNav({ area = "service" }: { area?: "company" | "service" }) {
  const links = area === "company"
    ? [["Services", "/#services"], ["Constraint Diagnosis", SERVICE.base], ["About", ABOUT_PATH]]
    : [["How it works", SERVICE.how], ["Demos", SERVICE.demos], ["After the audit", SERVICE.after], ["Pricing", SERVICE.pricing]];
  return (
    <nav className="section nav" style={{ paddingTop: 24, paddingBottom: 12 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <Logo />
        {area === "service" && (
          <Link href={SERVICE.base} className="service-tag">{SERVICE.name}</Link>
        )}
      </div>
      <div className="nav-links">
        {area === "service" && <ConstraintMenu />}
        {links.map(([t, h]) => <Link key={h} href={h}>{t}</Link>)}
        <Link className="btn" href={SERVICE.start()}>Start free</Link>
      </div>
      <details className="menu mobile-menu">
        <summary>Menu</summary>
        <div className="menu-panel right">
          <Link href="/">shule home</Link>
          <Link href={SERVICE.base}>{SERVICE.name}</Link>
          {CONSTRAINTS.map(c => <Link key={c.id} href={SERVICE.constraint(c.id)} className="sub">{c.title}</Link>)}
          <Link href={SERVICE.how}>How it works</Link>
          <Link href={SERVICE.demos}>Demos</Link>
          <Link href={SERVICE.after}>After the audit</Link>
          <Link href={SERVICE.pricing}>Pricing</Link>
          <Link href={ABOUT_PATH}>The human behind the agents</Link>
          <Link href={SERVICE.start()}>Start free</Link>
        </div>
      </details>
    </nav>
  );
}

export function SiteFooter() {
  return (
    <footer className="section" style={{ padding: "48px 24px 48px" }}>
      <div className="tex-wood" style={{ borderRadius: 24, padding: 22 }}>
        <div style={{ background: "rgba(255,248,243,.97)", borderRadius: 16, padding: "22px 24px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 20, fontSize: 14 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <Logo size={26} />
            <span className="muted">Process interviews, docs and improvement for Christian education and ministry.</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <b style={{ color: BRAND.deep }}>{SERVICE.name}</b>
            <Link href={SERVICE.how}>How it works</Link>
            <Link href={SERVICE.demos}>Demos</Link>
            <Link href={SERVICE.after}>After the audit</Link>
            <Link href={SERVICE.pricing}>Pricing</Link>
            <Link href={SERVICE.start()}>Start free</Link>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <b style={{ color: BRAND.deep }}>shule</b>
            <Link href={ABOUT_PATH}>The human behind the agents</Link>
            <Link href={`${ABOUT_PATH}#agents`}>Meet {AGENTS.ryan.name} and {AGENTS.leila.name}</Link>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <b style={{ color: BRAND.deep }}>Constraints</b>
            {CONSTRAINTS.map(c => <Link key={c.id} href={SERVICE.constraint(c.id)}>{c.title}</Link>)}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <b style={{ color: BRAND.deep }}>Who we serve</b>
            {SERVE.map(s => <span key={s} className="muted">{s}</span>)}
          </div>
        </div>
        <p className="accent" style={{ margin: "14px 0 0", textAlign: "center", fontSize: 20, color: "#FFF8F3", textShadow: "0 1px 6px rgba(0,0,0,.5)" }}>“{VERSE.text}” {VERSE.ref}</p>
      </div>
      <LeilaChat />
    </footer>
  );
}

/** Coral call-to-action band used at the bottom of every page. */
export function CtaBand({ href = SERVICE.start(), label = "Start free", children }: { href?: string; label?: string; children?: ReactNode }) {
  return (
    <section className="section" style={{ paddingTop: 64 }}>
      <div style={{ background: BRAND.coral, color: "#fff", borderRadius: 28, padding: 40, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 24, flexWrap: "wrap" }}>
        <div style={{ maxWidth: 780 }}>
          <h2 style={{ margin: 0, fontSize: "clamp(26px, 3.4vw, 38px)", fontWeight: 800 }}>
            {children ?? <>Take the next step on removing your <Accent color="#fff">#1 constraint.</Accent></>}
          </h2>
          <p style={{ margin: "10px 0 0", fontSize: 18, color: "#FFE4DC" }}>Not sure what it is? We can help you find it.</p>
        </div>
        <Link className="btn lg" href={href} style={{ background: BRAND.warm, color: BRAND.deep }}>{label}</Link>
      </div>
    </section>
  );
}

/** Compact row of the five constraints, each linking to its page. `current` is dimmed (used on constraint pages). */
export function ConstraintRow({ current }: { current?: string }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center" }}>
      {CONSTRAINTS.map((c, i) => (
        <Link key={c.id} href={SERVICE.constraint(c.id)} aria-current={c.id === current ? "page" : undefined}
          style={{ background: TINTS[i][0], color: TINTS[i][1], borderRadius: 999, padding: "12px 18px", fontWeight: 700, fontSize: 15, textDecoration: "none", opacity: c.id === current ? 0.45 : 1 }}>
          {c.title} →
        </Link>
      ))}
    </div>
  );
}

export const H2 = ({ children, center = true }: { children: ReactNode; center?: boolean }) => (
  <h2 style={{ fontSize: "clamp(30px, 4vw, 44px)", fontWeight: 800, margin: "0 0 10px", textAlign: center ? "center" : "left" }}>{children}</h2>
);
export { Accent };

/** "human design": Ryan's work follows a method a person laid out on purpose. Links to the About page. */
export function HumanDesign({ children = "human design" }: { children?: ReactNode }) {
  return <Link href={ABOUT_PATH} style={{ fontWeight: 700, textDecorationThickness: 2, textUnderlineOffset: 3 }}>{children}</Link>;
}

/** One line of framing used wherever Ryan is introduced. */
export function RyanByDesign({ style }: { style?: CSSProperties }) {
  return (
    <p className="muted" style={{ margin: 0, ...style }}>
      {AGENTS.ryan.name} performs every step of the service to a purposeful <HumanDesign />: each question he asks, each handoff
      and each finding follows a method a person laid out on purpose. Nothing is left to an AI improvising.
    </p>
  );
}

/** Agent avatar: an arch with the agent's initial (Ryan coral, Leila violet). */
export function AgentBadge({ id, size = 56 }: { id: keyof typeof AGENTS; size?: number }) {
  const bg = id === "ryan" ? BRAND.coral : BRAND.violet;
  return (
    <div aria-hidden style={{ width: size, height: size * 1.2, flex: "none", borderRadius: `${size / 2}px ${size / 2}px ${size / 7}px ${size / 7}px`, background: bg, color: "#fff", display: "grid", placeItems: "center", fontWeight: 800, fontSize: size * 0.42 }}>
      {AGENTS[id].name[0]}
    </div>
  );
}

/** "Meet the agents" cards: used on the company page and the About page. */
export function MeetAgents() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20 }}>
      {(Object.keys(AGENTS) as (keyof typeof AGENTS)[]).map(id => {
        const a = AGENTS[id];
        return (
          <article key={id} className="card" style={{ padding: 28, display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
              <AgentBadge id={id} />
              <div>
                <h3 style={{ margin: 0, fontSize: 26, fontWeight: 800 }}>{a.name}</h3>
                <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: ".08em", textTransform: "uppercase", color: BRAND.violet }}>{a.role}</div>
              </div>
            </div>
            <p className="muted" style={{ margin: 0 }}>{a.short}</p>
            <ul style={{ margin: 0, paddingLeft: 20, display: "flex", flexDirection: "column", gap: 4 }}>
              {a.does.map(d => <li key={d}>{d}</li>)}
            </ul>
            {id === "ryan"
              ? <RyanByDesign style={{ fontSize: 15 }} />
              : <p className="muted" style={{ margin: 0, fontSize: 15 }}>Look for the <b style={{ color: BRAND.violet }}>Ask {a.name}</b> button at the bottom of any page.</p>}
          </article>
        );
      })}
    </div>
  );
}
