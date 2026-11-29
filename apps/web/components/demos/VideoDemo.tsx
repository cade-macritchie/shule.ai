"use client";
// Process video demo: the real Remotion explainer (packages/video) playing the sample storyboard in the browser.
// Same component the worker renders to MP4; here it runs live with captions and no narration audio.
import { Player, type PlayerRef } from "@remotion/player";
import { useEffect, useMemo, useRef, useState } from "react";
import { estimateSeconds, PREVIEW_KINDS, type RenderProps, type RenderScene } from "@ps/shared";
import { Explainer } from "@ps/video/src/Explainer";
import { BRAND } from "@/components/brand";
import { DEMO_LOCKED, DEMO_STORYBOARD } from "@/lib/demo";
import { VIDEO_PRICE } from "@/lib/pricing";

const FPS = 30;
const CHAPTER: Record<string, string> = {
  title: "Intro", current_state: "Today's flow", waste: "The waste", fishbone: "Root cause", metric: "Baseline → target",
  future_state: "After the fix", implementation: "Build steps", architecture: "How it connects", control: "Control plan", outro: "Next actions", locked: "Unlock",
};

function build(mode: "preview" | "full"): RenderProps {
  const src = mode === "full"
    ? DEMO_STORYBOARD.scenes
    : [...DEMO_STORYBOARD.scenes.filter(s => (PREVIEW_KINDS as readonly string[]).includes(s.kind)), { ...DEMO_LOCKED, data: { ...DEMO_LOCKED.data, price: VIDEO_PRICE } }];
  const scenes = src.map(s => ({ ...s, durationInFrames: Math.round((estimateSeconds(s.narration) + 0.8) * FPS) })) as RenderScene[];
  return { title: DEMO_STORYBOARD.title, engagement: DEMO_STORYBOARD.engagement, fps: FPS, scenes };
}

export function VideoDemo() {
  const [mode, setMode] = useState<"preview" | "full">("preview");
  const props = useMemo(() => build(mode), [mode]);
  const total = props.scenes.reduce((a, s) => a + s.durationInFrames, 0);
  const starts = props.scenes.reduce<number[]>((a, s, i) => [...a, i ? a[i - 1] + props.scenes[i - 1].durationInFrames : 0], []);
  const player = useRef<PlayerRef>(null);
  const [scene, setScene] = useState(0);
  useEffect(() => {   // keep the chapter list in step with playback
    const p = player.current;
    if (!p) return;
    const onFrame = (e: { detail: { frame: number } }) => {
      let i = 0; while (i + 1 < starts.length && starts[i + 1] <= e.detail.frame) i++;
      setScene(i);
    };
    p.addEventListener("frameupdate", onFrame);
    return () => p.removeEventListener("frameupdate", onFrame);
  }, [mode]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 260px", gap: 20 }} className="video-demo">
      <div>
        <div className="tabs" style={{ margin: "0 0 12px" }} role="group" aria-label="Which version">
          <button className={mode === "preview" ? "on" : ""} onClick={() => { setMode("preview"); setScene(0); }}>Free preview</button>
          <button className={mode === "full" ? "on" : ""} onClick={() => { setMode("full"); setScene(0); }}>Full guide (unlocked)</button>
        </div>
        <div style={{ borderRadius: 20, overflow: "hidden", boxShadow: "0 18px 40px rgba(27,43,91,.22)" }}>
          <Player key={mode} ref={player} component={Explainer as any} inputProps={props as any}
            durationInFrames={total} fps={FPS} compositionWidth={1920} compositionHeight={1080}
            style={{ width: "100%", aspectRatio: "16 / 9" }} controls clickToPlay acknowledgeRemotionLicense
            initiallyShowControls />
        </div>
        <p className="muted" style={{ fontSize: 14, marginTop: 10 }}>
          {mode === "preview"
            ? "The free preview shows the problem through to its root cause, then lists what the full guide covers."
            : `The full guide adds the fix: future state, build steps, architecture and the control plan. Real guides are narrated and run 3–6 minutes${VIDEO_PRICE.startsWith("$") ? `, ${VIDEO_PRICE} each` : ""}.`}
        </p>
      </div>
      <aside className="card" style={{ padding: 16, alignSelf: "start" }}>
        <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: ".08em", textTransform: "uppercase", color: BRAND.violet, marginBottom: 8 }}>Chapters</div>
        <ol style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 4 }}>
          {props.scenes.map((s, i) => (
            <li key={i}>
              <button onClick={() => { player.current?.seekTo(starts[i]); player.current?.play(); setScene(i); }}
                style={{ width: "100%", textAlign: "left", border: 0, borderRadius: 10, padding: "8px 10px", cursor: "pointer", font: "600 14px var(--sans)",
                  background: i === scene ? BRAND.deep : "transparent", color: i === scene ? "#fff" : BRAND.deep }}>
                {i + 1}. {CHAPTER[s.kind] ?? s.kind}
                <span style={{ float: "right", opacity: .6, fontWeight: 500 }}>{Math.floor(starts[i] / FPS / 60)}:{String(Math.floor(starts[i] / FPS) % 60).padStart(2, "0")}</span>
              </button>
            </li>
          ))}
        </ol>
      </aside>
    </div>
  );
}
