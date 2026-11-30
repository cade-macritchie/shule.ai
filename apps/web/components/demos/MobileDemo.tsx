"use client";
// Phones get a short recorded walkthrough instead of a desktop-sized interactive demo, with a button to open the
// real thing anyway. Wider screens see only the interactive demo. Both are in the page; CSS picks (.mobile-demo).
import { useEffect, useRef, useState, type ReactNode } from "react";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function MobileDemo({ video, poster, label, children }: { video: string; poster?: string; label: string; children: ReactNode }) {
  const [interactive, setInteractive] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {   // only phones play (and download) the walkthrough
    if (window.matchMedia("(max-width: 760px)").matches) ref.current?.play().catch(() => { /* autoplay blocked: controls show */ });
  }, []);
  return (
    <div className={`mobile-demo${interactive ? " show-live" : ""}`}>
      <div className="mobile-demo-alt">
        <video ref={ref} src={`${BASE}/${video}`} poster={poster ? `${BASE}/${poster}` : undefined} aria-label={label}
          muted loop playsInline controls preload="none"
          style={{ width: "100%", display: "block", borderRadius: 18, boxShadow: "0 12px 30px rgba(27,43,91,.18)", background: "#FBF4EE" }} />
        <p className="muted" style={{ fontSize: 14, margin: "10px 2px" }}>A quick walkthrough, recorded on a laptop. Tap full screen and turn your phone sideways for a closer look.</p>
        <button className="btn ghost" onClick={() => setInteractive(true)}>Open the interactive version anyway</button>
      </div>
      <div className="mobile-demo-live">{children}</div>
    </div>
  );
}
