# Go-live checklist

Work top to bottom: later sections depend on earlier ones. Tick boxes by editing this file on GitHub.
Each **Test** line is how you know a step is done. Environment variables are listed in `.env.example`.

## 1. Foundation

- [ ] Deploy the web app (`apps/web`) to a host with a public HTTPS URL, and set `PUBLIC_BASE_URL` to it exactly (no trailing slash). Every webhook below points here.
- [ ] Create the Supabase project and run every migration in order: `0001_init` → `0002_room` → `0003_paid_videos` → `0004_video_paywall` → `0005_leila`.
- [ ] Set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- [ ] Set `ANTHROPIC_API_KEY` (and the `CLAUDE_MODEL_*` defaults, unless you're changing models).
- [ ] Run the worker (`services/worker`, `python worker.py`) somewhere that stays on.
  - **Test:** offline dry run, `python simulate.py tests/fixtures/sample_transcript.json --render`, produces pages, an audit, a storyboard and an MP4.

## 2. Email (Resend)

- [ ] Verify your sending domain in Resend; set `RESEND_API_KEY`, `EMAIL_FROM`, `STAFF_EMAIL`.
  - **Test:** submit the intake form at `/start`; the invite emails arrive and don't land in spam.

## 3. Scheduling (Cal.com)

- [ ] Create the interview event type; set `CAL_BOOKING_URL`.
- [ ] Add a webhook to `POST /api/webhooks/cal` for booking created, rescheduled and cancelled; set `CAL_WEBHOOK_SECRET`.
  - **Test:** book, reschedule and cancel a test slot; the engagement in Supabase updates each time.

## 4. Ryan's interview room

- [ ] Speech-to-text: set `STT_PROVIDER` and its key (`DEEPGRAM_API_KEY` or `OPENAI_API_KEY`); add your clients' system names to `STT_VOCAB`.
- [ ] Voice: set `TTS_PROVIDER` and its keys (`ELEVENLABS_API_KEY` + `ELEVENLABS_VOICE_ID`, or OpenAI). Pick a voice that fits "Ryan".
- [ ] Run a full interview on a real laptop **with headphones**, then again **on laptop speakers**.
  - **Test:** Ryan introduces himself by name, gives the AI disclosure and asks for consent; he doesn't interrupt himself (tune `strict` in `lib/vad.ts` if he does); End closes the room.
- [ ] Share a screen in Chrome, Edge and Firefox (desktop only).
  - **Test:** after the interview, the docs and audit appear in the portal, and personal details on screen are blurred in the frames.
- [ ] Turn latency feels natural (about 1.5–3 s per reply). If not, see "Latency" in the reference notes below.

## 5. Leila: website chat

- [ ] Nothing extra to set up beyond `ANTHROPIC_API_KEY` and Supabase.
  - **Test:** open "Ask Leila" on the live site and ask about price, privacy and "which constraint fits my school". Answers match the site and she doesn't invent prices.
  - **Test:** ask her to email a summary and type your address; it arrives. Ask her to email a *different* address you never typed; she must not send it.
  - **Test:** ask for a person; `STAFF_EMAIL` gets the handoff with the transcript.
  - **Test:** a row appears in `leila_conversations` (channel `chat`).

## 6. Leila: phone (jambonz)

- [ ] Choose hosting: jambonz.cloud (simplest) or self-hosted.
- [ ] Pick a phone carrier that connects over SIP (for example Telnyx or VoIP.ms), buy a number, and add the carrier and number in the jambonz portal.
- [ ] In jambonz, choose the text-to-speech voice and the speech recognizer.
- [ ] Create a jambonz application:
  - Calling webhook: `POST {PUBLIC_BASE_URL}/api/leila/voice`
  - HTTP Basic auth: a username and a long random password
  - Attach the phone number to it
- [ ] Set `JAMBONZ_WEBHOOK_USER` and `JAMBONZ_WEBHOOK_PASSWORD` to the same values. Optionally set `LEILA_HANDOFF_PHONE` (your cell) and `NEXT_PUBLIC_LEILA_PHONE` (shown in the chat widget).
  - **Test:** call the number. Leila greets you, answers two or three questions, and her replies are short and spoken naturally.
  - **Test:** stay silent; she asks "Are you still there?", then says goodbye and hangs up.
  - **Test:** say "Can I talk to a person?"; she transfers you to `LEILA_HANDOFF_PHONE`.
  - **Test:** spell out an email address and ask for a summary; she reads it back and the email arrives.
  - **Test:** `curl -X POST {PUBLIC_BASE_URL}/api/leila/voice` with no password returns **401**.
- [ ] Watch reply time. jambonz.cloud waits 10 s for each reply by default; if turns feel slow, add filler audio ("One moment…") with gather's `actionHookDelayAction`.

## 7. Leila: email

- [ ] In Resend, add a receiving address (for example `hello@` your domain) and a webhook for `email.received` → `POST /api/leila/email`; set `RESEND_WEBHOOK_SECRET`, `LEILA_EMAIL_FROM`, and optionally `LEILA_EMAIL_REPLY_TO` and `NEXT_PUBLIC_LEILA_EMAIL`.
- [ ] Check the code against Resend's current docs: the body is fetched with `GET /emails/receiving/{id}` and reads `text`, `html` and `message_id`. Adjust `app/api/leila/email/route.ts` if the names differ.
  - **Test:** email a question from your personal account; Leila replies in the same thread.
  - **Test:** reply again; she remembers the earlier message.
  - **Test:** an auto-reply or no-reply sender gets no answer (no mail loops).

## 8. Payments (Stripe)

- [ ] Set `NEXT_PUBLIC_VIDEO_PRICE_CENTS`, `VIDEO_PRICE_CURRENCY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`.
- [ ] Add a webhook to `POST /api/webhooks/stripe` for `checkout.session.completed` and `checkout.session.async_payment_succeeded`.
  - **Test:** in test mode, unlock a full video guide from the portal; the guide unlocks. Also try `stripe trigger`.
  - **Test:** the price shows correctly on the pricing page, the video demo and in Leila's answers.

## 9. Website content

- [ ] Add your photo to `/about` (replace the "C" placeholder) and decide whether to name your employer and church there.
- [ ] Read every page once on your phone: `/`, `/about`, `/diagnosis`, how it works, pricing, after the audit, the four demos, each constraint page, `/start`.
- [ ] Turn off the site notes tool: set `SITE_NOTES_ENABLED = false` in `apps/web/lib/siteNotesConfig.ts` and push.
- [ ] Merge to `main` so GitHub Pages rebuilds, and check the preview at https://cade-macritchie.github.io/shule.ai/.

## 10. Legal and privacy

- [ ] Review the consent wording Ryan reads and the on-screen disclosure.
- [ ] Set `RETENTION_DAYS` (default 30) and confirm it matches what the site promises.
- [ ] Recording-consent rules: some states require every party's consent; Ryan's consent step covers this, but check each client's location.

## 11. Final end-to-end run

- [ ] With a friendly test school: intake → invites → booking → interview → docs and audit in the portal → free preview video → paid unlock.
- [ ] Ask Leila one question on each channel (chat, phone, email) about that test.

---

## Reference notes

- **Zoom medium only** (`INTERVIEW_MEDIUM=zoom`): set `RECALL_API_KEY`, `RECALL_REGION`, `RECALL_WEBHOOK_SECRET`; confirm the webhook signature scheme in `apps/web/lib/verify.ts` (written as Svix-style), the `transcript.data` payload in `api/webhooks/recall`, and the `media_shortcuts` keys in `ps/services.py`. If a client's Zoom blocks external bots or requires recording consent, the bot waits in the waiting room (`automatic_leave.waiting_room_timeout` is 10 min).
- **Serverless limits**: recording chunks are capped at 4 MB (5 s of 1.2 Mbps screen ≈ 0.75 MB). Interview turns need about 10–20 s of function time with a 30 s cap.
- **Latency**: each live turn is 0.85 s pause detection + Claude Haiku + TTS. If that feels slow, replace `lib/voice.ts` with a speech-to-speech model; the interviewer state and tags stay the same.
- **PII rules**: `ps/pii.py` is a re-implementation with a starter `NOT_NAME_WORDS`. Swap in your tuned `auto_blur.py` rules.
- **GitHub Pages**: the static preview has no APIs, so the intake form is disabled and Leila answers from the built-in FAQ only.
