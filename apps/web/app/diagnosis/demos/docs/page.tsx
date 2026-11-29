import { DemoShell } from "@/components/demos/DemoShell";
import { DocsDemo } from "@/components/demos/DocsDemo";

export const metadata = {
  title: "Process docs demo · Constraint Diagnosis · shule",
  description: "Wiki-style process docs written from AI interviews: flows, procedures, open questions and findings.",
};

export default function Page() {
  return (
    <DemoShell k="docs" title="Process docs, wiki" accent="style."
      intro="After each interview, Ryan writes up how the work really runs: one page per flow and procedure, with owners, systems, waits and the quotes behind them. Anything he couldn't confirm becomes a question, and your team's answers are written back into the page.">
      <DocsDemo />
    </DemoShell>
  );
}
