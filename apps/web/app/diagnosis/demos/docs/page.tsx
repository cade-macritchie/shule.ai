import Link from "next/link";
import { Accent, BRAND } from "@/components/brand";
import { DemoShell } from "@/components/demos/DemoShell";
import { DocsDemo } from "@/components/demos/DocsDemo";
import { MobileDemo } from "@/components/demos/MobileDemo";
import { SERVICE } from "@/components/site";

export const metadata = {
  title: "Process docs demo · Constraint Diagnosis · shule",
  description: "Wiki-style process docs written from AI interviews: flows, procedures, open questions and findings.",
};

const DOCS_ONLY = `${SERVICE.start()}?want=docs`;

export default function Page() {
  return (
    <DemoShell k="docs" title="Process docs, wiki" accent="style." laptop
      intro="After each interview, Ryan writes up how the work really runs: one page per flow and procedure, with owners, systems, waits and the quotes behind them. Anything he couldn't confirm becomes a question, and your team's answers are written back into the page."
      cta={{ title: <>Just want your processes <Accent color="#fff">written down?</Accent></>, sub: "Get wiki-style process documentation for your school, free. The audit comes with it if you want it.", label: "Get my docs, free", href: DOCS_ONLY }}>
      <div className="card" style={{ display: "flex", gap: 16, alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", padding: "16px 20px", marginBottom: 18, background: BRAND.blush }}>
        <span style={{ fontWeight: 700 }}>Only need the docs? You can start with just this part, free.</span>
        <Link className="btn" href={DOCS_ONLY}>Get my docs, free</Link>
      </div>
      <MobileDemo video="demos/docs-walkthrough.mp4" poster="demos/docs-walkthrough.webp" label="A walkthrough of the process docs: browsing flows, opening a procedure, answering an open question and approving the page.">
        <DocsDemo />
      </MobileDemo>
    </DemoShell>
  );
}
