# shule

An agentic service that runs from intake to finished deliverables: outreach and booking → **Ryan**, the AI constraint consultant, in **your own browser interview room** (Zoom + Recall optional) → wiki-style ops docs → a waste and opportunity audit → animated implementation videos. **Leila**, the sales assistant, answers prospects by website chat, phone (jambonz) and email. Agent names and roles live in `apps/web/lib/agents.ts`. The full design is in **[SPEC.md](SPEC.md)**.

```
apps/web          Next.js: intake, client portal, interview room (/room), webhooks (Cal.com, Recall), live interviewer turn loop
services/worker   Python: job queue + agents (outreach, plan, post-interview media/PII, docs, LSS audit, storyboard, TTS, render)
packages/video    Remotion explainer (11 data-driven scene types), render.mjs, stills.mjs, validate.mjs
packages/shared   zod schemas (storyboard, LSS), computed metrics (RPN, quadrant, PCE, DPMO → sigma)
prompts/          interviewer, interview_plan, outline, draft, handbook (shared rules), lss_audit, storyboard
supabase/         schema + RLS + queue RPCs + storage buckets
```

## Preview on GitHub Pages

The landing page and intake form are published as a static preview at **https://cade-macritchie.github.io/shule.ai/**, rebuilt on every push to `main` (`.github/workflows/pages.yml` → `gh-pages` branch). The form is disabled there; the room, portal and APIs need the real app. Build it locally with `scripts/build-pages.sh`.

## Site map (marketing)

`/` company · `/about` the human behind the agents · `/diagnosis` service · `/diagnosis/how-it-works` · `/diagnosis/pricing` · `/diagnosis/after-the-audit` · `/diagnosis/demos` (+ `/docs`, `/video`, `/audit`) · `/diagnosis/constraints/<id>` · `/start`.
The demos all draw on one fictional engagement in `apps/web/lib/demo.ts`; the video demo plays the real Remotion explainer in the browser via `@remotion/player`.

## Run it

```bash
cp .env.example .env            # fill in the keys
npm install
npm run dev                     # web on :3000 (it needs a public URL for webhooks: deploy it, or use a tunnel)
cd services/worker && pip install -r requirements.txt && python worker.py
```

**Offline dry run** (needs only `ANTHROPIC_API_KEY`): `python simulate.py tests/fixtures/sample_transcript.json --render` goes from transcript → pages → audit → storyboard → MP4.

**Preview the video**: `npm run studio`, or `node --experimental-strip-types stills.mjs sample-storyboard.json out/stills` (one PNG per scene). On boxes that can't download Remotion's Chrome, set `BROWSER_EXECUTABLE=/usr/bin/google-chrome`.

## What's verified here

- `npm run typecheck` and `next build`: web, shared and video all compile clean.
- **Interview room in a real browser**: headless Chrome with a fake mic against a mock API. Greeting plays, the voice detector catches each answer, WAVs are posted, replies play back, recording chunks upload, the interviewer's `end` closes the room and flushes the last chunks.
- `npm test -w apps/web` (6): voice detector start/end, short pauses not splitting, blips ignored, strict mode during speech plus barge-in, force-cuts, resample/WAV.
- Worker room tests: stitching out-of-order byte-sliced WebM chunks gives a valid 12 s file; screenshots land on the interview clock (`offset`).
- `npm test -w packages/shared` (4) and `pytest services/worker` (27): LSS schemas and math (RPN, quadrants, PCE gating, sigma at 2σ/3σ/6σ), the fixture audit and storyboard validate under both zod and pydantic, PII classify/column rule/blur, SRT cues, tag parsing.
- Remotion: the sample storyboard renders (a 59 s, 3-scene clip took about 2.5 min on 4 CPU cores; a full guide runs 4–5 min of video).

## Site notes (review tool)

Leave notes on any page of the site, then send them all as one GitHub issue (label `site-notes`). On/off is `SITE_NOTES_ENABLED` in `apps/web/lib/siteNotesConfig.ts`; change it and push. While it's enabled, a small **✎ Notes mode** button sits at the bottom left of every page; tap it to turn notes mode on for that device, and use the switch in the panel to turn it off (`?notes` / `?notes=off` on a URL do the same). Notes are kept in that browser until sent.

## Going live

Everything that needs real accounts, with a test for each step, is in **[GO_LIVE.md](GO_LIVE.md)**.
