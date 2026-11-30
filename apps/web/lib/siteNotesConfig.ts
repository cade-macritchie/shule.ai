// Site notes: Cade's review tool for leaving notes on any page of the site.
// Turn it on or off here and push. Nothing else turns it on.
export const SITE_NOTES_ENABLED = true;

// Notes are sent to this repo as one GitHub issue per batch, so they can be reviewed in one place.
export const SITE_NOTES_REPO = "cade-macritchie/shule.ai";
export const SITE_NOTES_LABEL = "site-notes";

// Even when enabled, the tool stays hidden from ordinary visitors. Open any page once with ?notes on the URL
// to show it on that device (and ?notes=off to hide it again).
export const SITE_NOTES_UNLOCK_PARAM = "notes";

// Pages where a floating button would get in the way of a live interview.
export const SITE_NOTES_SKIP = [/^\/room\//, /^\/agent\//];
