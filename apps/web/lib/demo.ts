// One fictional engagement that every demo on the site draws from, so the docs, audit, videos and
// "after the audit" pages tell the same story. Covenant Classical Academy is made up; so are its people.
import type { Storyboard } from "@ps/shared";
import type { FindingRow } from "@/components/FindingsMatrix";

export const DEMO_SCHOOL = "Covenant Classical Academy";
export const DEMO_CONSTRAINT = "Not enough students";
export const DEMO_NOTE = `A sample engagement for a fictional school, ${DEMO_SCHOOL}. The people, numbers and quotes are made up to show what you get.`;

// ---------------------------------------------------------------- wiki docs
export type WikiPage = {
  id: string; dept: string; type: "flow" | "procedure"; title: string;
  owner: string; systems: string[]; updated: string; status: "Draft" | "Approved";
  summary: string;
  steps?: { label: string; link?: string; who: string; wait?: string; finding?: string }[];
  sections?: { h: string; items: string[] }[];
  quote?: { text: string; who: string; at: string };
  questions?: { id: string; q: string; ask: string; answer: string; addTo: string }[];
  findings?: string[];
};

export const WIKI: WikiPage[] = [
  {
    id: "inquiry-to-enrollment", dept: "Admissions", type: "flow", title: "Inquiry to enrollment",
    owner: "Director of Admissions", systems: ["Website form", "Shared office inbox", "Tour sign-up sheet", "Enrollment system"], updated: "Interview 1 · Maria (Admissions)", status: "Draft",
    summary: "How a family goes from first question to signed enrollment contract. About 220 inquiries a year; roughly 1 in 6 becomes an enrolled student.",
    steps: [
      { label: "Answer a new inquiry", link: "answer-inquiry", who: "Front office", wait: "~3 days", finding: "f1" },
      { label: "Schedule a campus tour", link: "schedule-tour", who: "Admissions", wait: "2–4 days", finding: "f3" },
      { label: "Run the tour", who: "Admissions + a teacher" },
      { label: "Follow up after the tour", who: "Nobody yet", finding: "f2" },
      { label: "Review the application", link: "review-application", who: "Admissions + Head of School", wait: "1–2 weeks", finding: "f4" },
      { label: "Send the enrollment contract", link: "send-contract", who: "Business office", finding: "f6" },
    ],
    sections: [
      { h: "Funnel (stated)", items: ["Inquiries: about 220 a year", "Inquiry → tour: 41%", "Tour → application: 52%", "Application → enrolled: 74%"] },
    ],
    quote: { text: "Honestly, after the tour we just wait and hope they apply. Nobody owns that part.", who: "Maria, Admissions", at: "18:42" },
    questions: [
      { id: "q1", q: "Who should own the follow-up after a tour?", ask: "Director of Admissions", answer: "Admissions owns it; the teacher who joined the tour sends a personal note.", addTo: "Follow up after the tour: owned by Admissions, with a personal note from the tour teacher." },
    ],
    findings: ["f1", "f2", "f3", "f4", "f6"],
  },
  {
    id: "answer-inquiry", dept: "Admissions", type: "procedure", title: "Answer a new inquiry",
    owner: "Front office", systems: ["Website form", "Shared office inbox"], updated: "Interview 2 · Janet (Front office)", status: "Draft",
    summary: "What happens when a family fills in the website inquiry form.",
    sections: [
      { h: "Steps", items: [
        "The website form emails the shared office inbox (office@).",
        "Whoever has time reads it, usually between phone calls and the carpool line.",
        "If it looks like an admissions question, it is forwarded to Maria in Admissions.",
        "Maria replies with the information packet and asks the family to call to book a tour.",
      ] },
      { h: "Systems and fields", items: ["Website form: parent name, email, phone, grade of interest, how they heard about us", "Shared inbox: no labels, no assigned owner"] },
      { h: "Exceptions", items: ["Spanish-language inquiries wait for the one bilingual staff member.", "Inquiries in August sit longest: the office is handling re-enrollment."] },
    ],
    quote: { text: "The inbox gets maybe a hundred emails a day. An inquiry can sit under the lunch menu questions for a while.", who: "Janet, Front office", at: "06:15" },
    questions: [
      { id: "q2", q: "How long does the first reply take on a normal week?", ask: "Front office", answer: "Usually two to four days; the same day only if Maria sees it first.", addTo: "First reply: usually 2–4 days (stated by the front office)." },
      { id: "q3", q: "Is anyone told when an inquiry arrives?", ask: "Director of Admissions", answer: "No. Admissions only sees inquiries the office forwards.", addTo: "Notifications: none; Admissions sees only what the office forwards." },
    ],
    findings: ["f1"],
  },
  {
    id: "schedule-tour", dept: "Admissions", type: "procedure", title: "Schedule a campus tour",
    owner: "Admissions", systems: ["Phone", "Tour sign-up sheet"], updated: "Interview 1 · Maria (Admissions)", status: "Approved",
    summary: "Booking a family onto a Tuesday or Thursday morning tour.",
    sections: [
      { h: "Steps", items: [
        "The family calls the office (or replies to the info email asking to tour).",
        "Admissions checks the tour sign-up sheet and the teachers available that morning.",
        "If a time works, it is written on the sheet; if not, Admissions calls back.",
        "A reminder call goes out the day before, when there's time.",
      ] },
      { h: "Systems and fields", items: ["Tour sign-up sheet: family name, grade, date, teacher, notes"] },
    ],
    findings: ["f3"],
  },
  {
    id: "review-application", dept: "Admissions", type: "procedure", title: "Review the application",
    owner: "Admissions + Head of School", systems: ["Enrollment system", "Paper file", "Spreadsheet"], updated: "Interview 1 · Maria (Admissions)", status: "Draft",
    summary: "From a submitted application to an admission decision.",
    sections: [
      { h: "Steps", items: [
        "The application arrives in the enrollment system.",
        "Admissions prints it for the paper file and adds a row to the status spreadsheet.",
        "Teacher recommendations and records are requested by email.",
        "The Head of School reviews complete files on Fridays and decides.",
      ] },
    ],
    quote: { text: "Status lives in the system, the paper file and my spreadsheet. When a parent calls, I check all three.", who: "Maria, Admissions", at: "27:10" },
    findings: ["f4"],
  },
  {
    id: "send-contract", dept: "Business office", type: "procedure", title: "Send the enrollment contract",
    owner: "Business office", systems: ["Enrollment system", "Tuition management"], updated: "Interview 3 · Paul (Business office)", status: "Draft",
    summary: "Turning an accepted family into a signed contract and first tuition payment.",
    sections: [
      { h: "Steps", items: [
        "Admissions emails the business office that a family was accepted.",
        "The business office re-types the family's details into the tuition management system.",
        "The contract is emailed for e-signature; the deposit is collected online.",
      ] },
    ],
    findings: ["f6"],
  },
];

// ---------------------------------------------------------------- waste & opportunity audit
export type Finding = FindingRow & {
  kind: "broken" | "missing";
  summary: string;
  pages: string[];
  causes: { m: string; cause: string; root?: boolean }[];
  whys: string[];
  quote: { text: string; who: string };
  metric?: { label: string; baseline: string; target: string; source: "stated" | "estimated" };
  sod: [number, number, number];
  remedy: { title: string; path: "integration" | "new"; what: string };
};

const f = (x: Omit<Finding, "rpn" | "quadrant" | "major">): Finding => {
  const rpn = x.sod[0] * x.sod[1] * x.sod[2];
  const quadrant = x.impact >= 4 ? (x.effort <= 2 ? "Quick win" : "Major project") : x.effort <= 2 ? "Fill-in" : "Thankless";
  return { ...x, rpn, quadrant, major: rpn >= 300 };
};

export const FINDINGS: Finding[] = [
  f({
    id: "f1", rank: 1, kind: "broken", title: "Inquiries wait about 3 days for a first reply",
    summary: "Website inquiries land in a shared inbox with no owner and no alert, so families wait 2–4 days to hear back. Schools that reply the same day convert far more inquiries to tours.",
    pages: ["answer-inquiry", "inquiry-to-enrollment"], waste: ["Waiting", "Motion"], impact: 5, effort: 2, sod: [8, 9, 6], confidence: "high",
    causes: [{ m: "Method", cause: "Inquiries go to a shared inbox with no owner", root: true }, { m: "Machine", cause: "Form isn't connected to the enrollment system" }, { m: "Measurement", cause: "Response time isn't tracked" }, { m: "Man", cause: "Front office is covering phones and carpool" }],
    whys: ["Families wait days for a reply", "Admissions only sees inquiries the office forwards", "Inquiries arrive in the shared inbox", "The website form was set up to email office@", "Nobody decided where inquiries should go"],
    quote: { text: "An inquiry can sit under the lunch menu questions for a while.", who: "Janet, Front office" },
    metric: { label: "Inquiry → first reply", baseline: "2–4 days", target: "Same day (≤ 4 hours)", source: "stated" },
    remedy: { title: "Route inquiries straight to Admissions with an instant reply", path: "integration", what: "Connect the website form to the enrollment system: create the family record, send a same-minute personal reply with tour times, assign Admissions, and alert them if it isn't touched in 4 hours." },
  }),
  f({
    id: "f2", rank: 2, kind: "missing", title: "No follow-up after tours",
    summary: "Nothing happens after a tour unless the family calls. About half of touring families never apply, and nobody knows why.",
    pages: ["inquiry-to-enrollment"], waste: ["Skills"], impact: 5, effort: 4, sod: [7, 8, 7], confidence: "high",
    causes: [{ m: "Method", cause: "No follow-up step exists", root: true }, { m: "Man", cause: "No owner after the tour" }, { m: "Measurement", cause: "Tour → application rate isn't watched" }],
    whys: ["Touring families don't apply", "Nobody contacts them after the tour", "There is no follow-up step or owner", "The process was designed around the tour as the last step"],
    quote: { text: "After the tour we just wait and hope they apply. Nobody owns that part.", who: "Maria, Admissions" },
    metric: { label: "Tour → application", baseline: "52%", target: "70%", source: "estimated" },
    remedy: { title: "Start a tour follow-up and ambassador family program", path: "new", what: "A small new system: a 3-touch follow-up after every tour (teacher note, ambassador family call, application reminder), with a board that shows each touring family's next step." },
  }),
  f({
    id: "f3", rank: 3, kind: "broken", title: "Tours are booked by phone tag",
    summary: "Families have to call to book a tour, and times are checked against a paper sheet, so booking takes 2–4 days of calls back and forth.",
    pages: ["schedule-tour"], waste: ["Waiting", "Motion", "Transport"], impact: 4, effort: 1, sod: [6, 8, 5], confidence: "medium",
    causes: [{ m: "Method", cause: "Booking needs a phone call", root: true }, { m: "Material", cause: "Availability lives on a paper sheet" }],
    whys: ["Booking a tour takes days", "Each booking needs a call and a callback", "Availability is only on the paper sheet"],
    quote: { text: "Half my week is calling people back about tour times.", who: "Maria, Admissions" },
    remedy: { title: "Online tour booking", path: "integration", what: "Publish tour slots with teacher availability and let families book from the first reply email, with automatic reminders." },
  }),
  f({
    id: "f5", rank: 4, kind: "missing", title: "No ambassador families telling their friends",
    summary: "Word of mouth is the school's best source of families, but nothing invites happy families to share or host a visit.",
    pages: ["inquiry-to-enrollment"], waste: ["Skills"], impact: 4, effort: 4, sod: [6, 7, 6], confidence: "medium",
    causes: [{ m: "Method", cause: "No referral or ambassador practice", root: true }, { m: "Measurement", cause: "'How did you hear about us' isn't reviewed" }],
    whys: ["Referrals depend on chance", "Families are never asked to refer", "No program exists"],
    quote: { text: "Most of our families came because a friend brought them to the Christmas program.", who: "Maria, Admissions" },
    remedy: { title: "Ambassador family program", path: "new", what: "Recruit 8–10 ambassador families, pair each with touring families by grade, and track referrals from the inquiry form." },
  }),
  f({
    id: "f4", rank: 5, kind: "broken", title: "Application status lives in three places",
    summary: "Status is kept in the enrollment system, a paper file and a spreadsheet, so every parent call means checking all three, and they disagree.",
    pages: ["review-application"], waste: ["Over-processing", "Defects", "Inventory"], impact: 2, effort: 4, sod: [5, 7, 5], confidence: "high",
    causes: [{ m: "Method", cause: "Spreadsheet kept 'just in case'", root: true }, { m: "Machine", cause: "Checklist fields not set up in the enrollment system" }],
    whys: ["Status is out of date", "It's updated in three places", "The system's checklist was never set up"],
    quote: { text: "When a parent calls, I check all three.", who: "Maria, Admissions" },
    remedy: { title: "One application checklist in the enrollment system", path: "integration", what: "Turn on the checklist and status fields, migrate the spreadsheet, and retire the paper file." },
  }),
  f({
    id: "f6", rank: 6, kind: "broken", title: "Contracts are re-typed from the application",
    summary: "The business office re-types each accepted family into tuition management, which takes time and introduces errors in names and amounts.",
    pages: ["send-contract"], waste: ["Over-processing", "Defects"], impact: 2, effort: 2, sod: [5, 6, 4], confidence: "medium",
    causes: [{ m: "Machine", cause: "Enrollment and tuition systems aren't connected", root: true }],
    whys: ["Contract details have typos", "They are re-typed by hand", "The two systems don't talk"],
    quote: { text: "I catch a misspelled name about once a month, usually after the contract went out.", who: "Paul, Business office" },
    remedy: { title: "Sync accepted families into tuition management", path: "integration", what: "Push accepted families from the enrollment system into tuition management nightly." },
  }),
];

export const findingById = (id: string) => FINDINGS.find(x => x.id === id);
export const pageById = (id: string) => WIKI.find(x => x.id === id);

// ---------------------------------------------------------------- process video (storyboard for packages/video)
export const DEMO_STORYBOARD: Storyboard = {
  title: "Same-day replies to new inquiries",
  engagement: DEMO_SCHOOL,
  scenes: [
    { kind: "title", narration: "This guide covers the biggest thing holding enrollment back at Covenant Classical: families wait about three days to hear back after they inquire. We'll look at what happens today, why, and how to reply the same day.",
      data: { title: "Same-day replies to new inquiries", subtitle: "Front office · Admissions", stat: "Families wait 2–4 days for a first reply (stated)" } },
    { kind: "current_state", narration: "Here's the flow today. The website form emails the shared office inbox. Whoever has time reads it and forwards admissions questions to Maria, who replies and asks the family to call to book a tour. The red steps move the inquiry around without helping the family, and each one has a wait in front of it.",
      data: { lanes: [
        { owner: "Family", steps: [{ id: "c1", label: "Fills in website form", value: "VA" }] },
        { owner: "Front office", steps: [{ id: "c2", label: "Lands in shared inbox", value: "NVA", wait_label: "1–3 days" }, { id: "c3", label: "Forward to Admissions", value: "NVA" }] },
        { owner: "Admissions", steps: [{ id: "c4", label: "Reply with packet", value: "VA", wait_label: "~1 day" }, { id: "c5", label: "Ask family to call", value: "NVA" }] },
      ] } },
    { kind: "waste", narration: "Two wastes stand out. Waiting, because each inquiry sits until someone notices it. And motion, because the office has to read, sort and forward every message by hand while also covering the phones.",
      data: { present: ["Waiting", "Motion"], quote: "An inquiry can sit under the lunch menu questions for a while." } },
    { kind: "fishbone", narration: "Why? The root cause is under Method: inquiries go to a shared inbox that nobody owns. The form isn't connected to the enrollment system, and nobody tracks response time, so the delay stays invisible.",
      data: { effect: "Families wait days for a first reply", causes: [
        { m: "Method", cause: "Shared inbox with no owner", root: true }, { m: "Machine", cause: "Form not connected to enrollment system" },
        { m: "Measurement", cause: "Response time not tracked" }, { m: "Man", cause: "Office covering phones and carpool" } ] } },
    { kind: "metric", narration: "Today the first reply takes two to four days. The target is the same day, within four hours during school hours.",
      data: { label: "Inquiry → first reply", baseline: "2–4 days", target: "≤ 4 hours", source: "stated" } },
    { kind: "future_state", narration: "In the future state, the form creates the family record directly in the enrollment system, sends a personal reply with tour times in the same minute, and assigns Admissions. The shared-inbox steps disappear.",
      data: { lanes: [
        { owner: "Family", steps: [{ id: "c1", label: "Fills in website form", value: "VA" }] },
        { owner: "Front office", steps: [{ id: "c2", label: "Lands in shared inbox", removed: true }, { id: "c3", label: "Forward to Admissions", removed: true }] },
        { owner: "Admissions", steps: [{ id: "n1", label: "Instant reply + tour link", value: "VA", automated: true }, { id: "n2", label: "Personal call same day", value: "VA", wait_label: "≤ 4 hours" }] },
      ] } },
    { kind: "implementation", narration: "Here are the build steps. Point the form at the enrollment system, set up the instant reply, assign new inquiries to Admissions, and add an alert for anything untouched after four hours.",
      data: { steps: [
        { title: "Connect the form", system: "Website form", detail: "Send submissions to the enrollment system's inquiry endpoint instead of office@", owner: "Web admin" },
        { title: "Instant personal reply", system: "Enrollment system", detail: "Email from Maria's address with the grade-specific packet and a tour booking link", owner: "Admissions" },
        { title: "Assign and alert", system: "Enrollment system", detail: "New inquiries assigned to Admissions; alert if no call logged within 4 school hours", owner: "Admissions" },
        { title: "Track response time", system: "Enrollment system", detail: "Weekly report: median hours to first personal contact", owner: "Director of Admissions" },
      ] } },
    { kind: "architecture", narration: "This is how the pieces connect: the form feeds the enrollment system, which sends the reply, assigns Admissions and reports the response time each week.",
      data: { nodes: [
        { id: "form", label: "Website form", kind: "system" }, { id: "es", label: "Enrollment system", kind: "system" },
        { id: "reply", label: "Instant reply", kind: "automation" }, { id: "adm", label: "Admissions", kind: "person" }, { id: "rpt", label: "Weekly report", kind: "data" } ],
        edges: [{ from: "form", to: "es", label: "new inquiry" }, { from: "es", to: "reply" }, { from: "es", to: "adm", label: "assign + alert" }, { from: "es", to: "rpt" }] } },
    { kind: "control", narration: "To keep the gain, Admissions watches two numbers every week: the median time to first reply, and how many inquiries are still waiting after four hours.",
      data: { rows: [
        { metric: "Median hours to first reply", target: "≤ 4", owner: "Director of Admissions", frequency: "Weekly" },
        { metric: "Inquiries untouched after 4 hours", target: "0", owner: "Admissions", frequency: "Daily" } ], chart_label: "Median hours to first reply" } },
    { kind: "outro", narration: "Three next steps: connect the form, write the instant reply, and pull last term's response times as the baseline.",
      data: { actions: [{ action: "Connect the form to the enrollment system", owner: "Web admin" }, { action: "Write the instant reply", owner: "Admissions" }, { action: "Pull the response-time baseline", owner: "Director of Admissions" }] } },
  ],
};

/** The free preview stops after the root cause and ends on this scene. */
export const DEMO_LOCKED = {
  kind: "locked" as const,
  narration: "That's the problem and its root cause. The full guide walks through the future state, every build step, how the pieces connect, and the control plan that keeps the gain.",
  data: { headline: "Unlock the full guide", cta: "Unlock from your portal", items: [
    { label: "Future state", detail: "what the flow looks like after the fix" },
    { label: "Build steps", detail: "systems, fields, owners and the order to do them in" },
    { label: "How it connects", detail: "the architecture of the fix" },
    { label: "Control plan", detail: "the numbers to watch so it sticks" },
    { label: "AI build prompt", detail: "ready to paste" },
  ] },
};
