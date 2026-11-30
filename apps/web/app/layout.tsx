import "./globals.css";
import type { ReactNode } from "react";
import { SiteNotes } from "@/components/SiteNotes";

export const metadata = {
  title: "shule · process interviews, docs and improvement",
  description: "Ryan, our AI constraint consultant, talks with the people who do the work. You get living process docs, a waste and opportunity audit, and video guides for every major fix.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet" />
      </head>
      <body>{children}<SiteNotes /></body>
    </html>
  );
}
