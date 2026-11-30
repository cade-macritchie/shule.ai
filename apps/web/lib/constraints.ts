// The business constraints shule is marketed and scoped around (Theory of Constraints framing:
// find the one thing limiting the school, fix that first). Shared by the site, intake and portal.
// Anything else goes to Leila: see SOMETHING_ELSE and openLeila() in components/LeilaChat.tsx.
export const CONSTRAINTS = [
  {
    id: "enrollment",
    title: "Not enough students",
    symptom: "Inquiries come in, but too few become enrolled students.",
    lookAt: "Marketing, advertising and outreach, then inquiry follow-up, visits, applications, admission decisions, deposits and the first day: every touchpoint and handoff a family goes through.",
    know: "The highest-priority areas to reach and enroll more students: where families come from, where they drop off, and what each new student costs to win.",
    broken: "Inquiries wait days for a first reply",
    missing: "No follow-up after tours, and no ambassador families telling their friends",
  },
  {
    id: "office",
    title: "Slow and ineffective office processes",
    symptom: "The office is always busy, but work still waits, gets lost or gets done twice.",
    lookAt: "Front-office and business-office work: admissions paperwork, billing and tuition, aid, records, scheduling and parent communication, and the systems and spreadsheets in between.",
    know: "The highest-priority fixes to free up staff time: where work waits, gets redone or slips through, and how many hours a week it costs.",
    broken: "The same family details are typed into three different systems",
    missing: "No written procedures, so the work stops when one person is out",
  },
  {
    id: "teachers",
    title: "Attracting and retaining quality staff and faculty",
    symptom: "Roles stay open for months, and good people leave tired.",
    lookAt: "Recruiting and the hiring pipeline from posting to first day, onboarding, and the admin work that pulls teachers and staff away from their real work.",
    know: "The highest-priority areas to attract and keep good people: time to hire, offer acceptance, and the hours a week staff and faculty lose to admin.",
    broken: "Applications sit in an inbox for two weeks",
    missing: "Hiring runs on word of mouth: no LinkedIn presence, no Christian-college pipeline, no referral program",
  },
] as const;

export type ConstraintId = (typeof CONSTRAINTS)[number]["id"];
export const CONSTRAINT_IDS = CONSTRAINTS.map(c => c.id) as [ConstraintId, ...ConstraintId[]];
export const constraintTitle = (id: string) => CONSTRAINTS.find(c => c.id === id)?.title ?? id;

/** The fourth choice everywhere the constraints are listed: not a constraint, a conversation with Leila. */
export const SOMETHING_ELSE = {
  title: "Something else",
  symptom: "Not sure, or it's none of these? Talk it through with Leila and she'll help you name it.",
  prompt: "Our biggest problem isn't on your list. Can you help me work out what's holding our school back?",
};
