import { DemoShell } from "@/components/demos/DemoShell";
import { VideoPlayer } from "@/components/demos/VideoPlayer";

export const metadata = {
  title: "Process video demo · Constraint Diagnosis · shule",
  description: "A short animated guide for one finding: current state, waste, root cause, then the fix and how to build it.",
};

export default function Page() {
  return (
    <DemoShell k="video" title="Process" accent="videos."
      intro="Each major finding gets a short animated guide. The free preview shows the problem and its root cause; the full guide teaches the fix step by step. This is the same video engine that renders your MP4, playing live in your browser.">
      <VideoPlayer />
    </DemoShell>
  );
}
