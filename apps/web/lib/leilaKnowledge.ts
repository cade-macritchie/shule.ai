// What Leila knows, in one place. Safe to import on the client: the chat widget uses FAQ as its
// fallback (and as the whole experience on the static GitHub Pages preview, which has no API).
import { AGENTS } from "./agents";
import { CONSTRAINTS, SOMETHING_ELSE } from "./constraints";
import { GUIDE_NAME, GUIDE_PRICE, GUIDE_PRICE_CENTS } from "./pricing";

const price = GUIDE_PRICE_CENTS ? `${GUIDE_PRICE} per remedy` : "a set price per remedy (Cade can confirm the current price)";
const NUM = ["zero", "one", "two", "three", "four", "five", "six"];

/** Plain-text facts about shule, fed to Leila's prompt. Keep it in step with the site copy. */
export function siteFacts() {
  return [
    "COMPANY: shule helps Christian schools, colleges, seminaries and ministry offices find what's holding their mission back and fix it.",
    `SERVICE: Constraint Diagnosis. ${AGENTS.ryan.name} (${AGENTS.ryan.role}) interviews the people who do the work in a browser room (no downloads, no Zoom, about 45 minutes each, screen sharing welcome), then produces: wiki-style process docs, a waste and opportunity audit (wastes, root causes, missing practices, risk scores, an impact/effort view, each finding backed by a quote), and short process videos.`,
    `HUMAN DESIGN: Ryan performs every step to a purposeful human design. Cade, the founder, designed each question, handoff and finding rule on purpose. Cade personally reads every audit before any solution is proposed.`,
    "CONSTRAINTS WE START FROM: " + CONSTRAINTS.map(c => `${c.title} (example broken: ${c.broken}; example missing: ${c.missing})`).join(" | ") + `. These are examples; the diagnosis finds the real causes. If a school's problem is none of these ("${SOMETHING_ELSE.title}"), help them describe it in their own words and name the constraint together; the service still applies.`,
    `PRICING: interviews, wiki-style process docs, the waste and opportunity audit and the videos are all free. Two things are paid, only if the school wants them: (1) a complete ${GUIDE_NAME} for one remedy (step-by-step build guide with their systems, fields and rules filled in, a ready-to-paste prompt for an AI agent or assistant, and a control plan), ${price}; (2) help implementing the solution, scoped and quoted after it's agreed. There are no paid videos.`,
    "AFTER THE AUDIT: Cade reads the audit docs and videos, then meets the school to agree on a solution. Two kinds: (1) a constraint-solving integration: we securely connect to the systems the school already uses, with access the school approves, and agents implement the automations quickly; (2) a new constraint-solving system: Cade builds the software and the process guides to run it, then hands it off for the school's testing and approval. Implementation is scoped and quoted after the solution is agreed; there is no fixed price.",
    "PRIVACY: clear AI disclosure and consent before every interview; anyone can stop at any time; personal details on screen are blurred automatically; raw recordings are deleted after 30 days; only people the school gives portal access see anything. Everything produced belongs to the school.",
    "TIME: about 5 minutes for the intake form, 45 minutes per interview, then a few short follow-up answers. Docs and audit appear in the portal after each interview.",
    "START: the free intake form at /start. Demos of every deliverable: /diagnosis/demos. About Cade: /about.",
  ].join("\n");
}

export type Faq = { q: string; keys: string[]; a: string };

export const FAQ: Faq[] = [
  { q: "What does Constraint Diagnosis cost?", keys: ["cost", "price", "pricing", "free", "pay", "fee", "charge"],
    a: `The interviews, process docs, audit and videos are free. You only pay if you want a complete ${GUIDE_NAME} to fix something yourself (${price}), or our help implementing it, which is quoted once you've agreed on a solution.` },
  { q: "How does the interview work?", keys: ["interview", "ryan", "zoom", "meeting", "talk", "long", "minutes"],
    a: `${AGENTS.ryan.name}, our AI constraint consultant, meets each person in a browser room: no downloads, no Zoom, about 45 minutes. He asks how the work really runs, where it waits and what goes wrong, and they can share their screen or stop at any time.` },
  { q: "Which constraint sounds like my school?", keys: ["constraint", "which", "enrollment", "students", "teachers", "staff", "faculty", "hire", "office", "admin", "process", "families", "else", "list"],
    a: `Most schools start from one of ${NUM[CONSTRAINTS.length] ?? CONSTRAINTS.length}: ` + CONSTRAINTS.map(c => c.title.toLowerCase()).join("; ") + ". If it's something else, that's fine too. Tell me what's hardest right now, in your own words, and we'll work out what's holding the school back." },
  { q: "What happens after the audit?", keys: ["after", "implement", "build", "fix", "solution", "integration", "software", "system"],
    a: "Cade reads your audit and videos himself, then you agree on a solution together. Either we securely connect to the systems you already use and implement an integration with agents, or Cade builds a new system with the guides to run it and hands it off for your testing and approval." },
  { q: "Is our data private?", keys: ["privacy", "private", "data", "record", "recording", "secure", "security", "consent", "safe"],
    a: "Everyone sees a clear AI disclosure and agrees before starting, and can stop at any time. Personal details on screen are blurred automatically, raw recordings are deleted after 30 days, and only people you give portal access see anything." },
  { q: "Who is behind shule?", keys: ["who", "cade", "founder", "human", "person", "behind", "about"],
    a: "Cade designs every step the agents follow and reads every audit himself. You can read his story on the About page: The human behind the agents." },
];

export function faqAnswer(text: string): string {
  const t = text.toLowerCase();
  let best: Faq | null = null, score = 0;
  for (const f of FAQ) {
    const s = f.keys.filter(k => t.includes(k)).length;
    if (s > score) { best = f; score = s; }
  }
  return best?.a ?? "Good question. I can answer the common ones here: pricing, how the interview works, privacy, which constraint fits your school, and what happens after the audit. For anything else, start free or email us, and Cade will reply.";
}
