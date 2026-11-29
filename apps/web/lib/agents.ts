// shule's named agents. Every page that mentions an agent reads its name and role from here.
export const ABOUT_PATH = "/about";

export const AGENTS = {
  ryan: {
    name: "Ryan",
    role: "AI constraint consultant",
    short: "Interviews your people, documents the work and diagnoses the constraint.",
    does: [
      "Invites your people, books the interviews and sends the reminders",
      "Interviews each person in the browser, with screen sharing",
      "Writes the docs, the waste and opportunity audit, and the videos",
    ],
  },
  leila: {
    name: "Leila",
    role: "AI assistant for questions about shule",
    short: "Answers questions about the service by chat, phone or email, any time.",
    does: [
      "Answers questions about the service, pricing and privacy",
      "Helps you work out which constraint sounds like your school",
      "Emails you a summary, or passes you to Cade",
    ],
  },
} as const;

export type AgentId = keyof typeof AGENTS;

/** How Ryan introduces himself in the room, on Zoom and in emails. */
export const RYAN_INTRO = `${AGENTS.ryan.name}, shule's ${AGENTS.ryan.role}`;
