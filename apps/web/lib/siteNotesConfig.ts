// Site notes: Cade's review tool for leaving notes on any page of the site.
// Turn it on or off here and push. Nothing else turns it on.
export const SITE_NOTES_ENABLED = true;

// Notes are sent to this repo as one GitHub issue per batch, so they can be reviewed in one place.
export const SITE_NOTES_REPO = "cade-macritchie/shule.ai";
export const SITE_NOTES_LABEL = "site-notes";

// When enabled, every page shows a small "Notes mode" button (bottom left) that turns the tool on for that device;
// the panel has a switch to turn it off again. ?notes / ?notes=off on any URL do the same.
export const SITE_NOTES_UNLOCK_PARAM = "notes";

// Pages where a floating button would get in the way of a live interview.
export const SITE_NOTES_SKIP = [/^\/room\//, /^\/agent\//];
