"use client";
// Load the Remotion player only in the browser (it measures the page and runs on requestAnimationFrame).
import dynamic from "next/dynamic";

export const VideoPlayer = dynamic(() => import("./VideoDemo").then(m => m.VideoDemo), {
  ssr: false,
  loading: () => <div className="card" style={{ aspectRatio: "16 / 9", display: "grid", placeItems: "center" }}><span className="muted">Loading the video…</span></div>,
});
