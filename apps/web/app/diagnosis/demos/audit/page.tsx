import { AuditDemo } from "@/components/demos/AuditDemo";
import { DemoShell } from "@/components/demos/DemoShell";

export const metadata = {
  title: "Waste and opportunity audit demo · Constraint Diagnosis · shule",
  description: "Every finding tied to the constraint: wastes, missing practices, root causes, risk scores and a remedy for each.",
};

export default function Page() {
  return (
    <DemoShell k="audit" title="Waste and opportunity" accent="audit." laptop
      intro="Ryan looks for two things: waste in how the work runs today, and opportunities the school has never started. Every finding is tied to the constraint, scored for risk, backed by a quote and ranked by how much fixing it would free the constraint.">
      <AuditDemo />
    </DemoShell>
  );
}
