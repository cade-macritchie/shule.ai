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
  // Leila is ancillary: the chat/phone/email assistant for prospects, not part of the service itself.
  leila: {
    name: "Leila",
    role: "AI assistant for questions about shule",
  },
} as const;

export type AgentId = keyof typeof AGENTS;

/** How Ryan introduces himself in the room, on Zoom and in emails. */
export const RYAN_INTRO = `${AGENTS.ryan.name}, shule's ${AGENTS.ryan.role}`;
