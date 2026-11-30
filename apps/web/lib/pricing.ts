// What's free and what's paid, in one place. Every page (and Leila) reads its wording from here so it stays consistent.
//   Free: interviews, wiki-style process docs, the waste and opportunity audit, and the videos.
//   Paid: (1) a complete AI agent-ready implementation guide, per remedy, to implement it yourself;
//         (2) help implementing the solution, scoped and quoted once it's agreed.
//
// Guide price: set NEXT_PUBLIC_VIDEO_PRICE_CENTS (e.g. 4900) in .env. The name is historical (the paid item used to be
// the full video); the worker and Stripe checkout read the same variable.
const cents = Number(process.env.NEXT_PUBLIC_VIDEO_PRICE_CENTS ?? "");
export const GUIDE_PRICE_CENTS = Number.isFinite(cents) && cents > 0 ? cents : null;
export const GUIDE_PRICE = GUIDE_PRICE_CENTS
  ? `$${(GUIDE_PRICE_CENTS / 100).toFixed(GUIDE_PRICE_CENTS % 100 ? 2 : 0)}`
  : "[$ price]";
/** @deprecated the old name, still used by the portal and Stripe checkout. Same value as GUIDE_PRICE. */
export const VIDEO_PRICE_CENTS = GUIDE_PRICE_CENTS;
/** @deprecated see VIDEO_PRICE_CENTS. */
export const VIDEO_PRICE = GUIDE_PRICE;

export const GUIDE_NAME = "AI agent-ready implementation guide";
export const FREE_SUMMARY = "Interviews, process docs, the audit and the videos cost nothing.";
export const PAID_SUMMARY = `You pay only if you want help implementing a fix, or a complete ${GUIDE_NAME} to implement it yourself.`;
