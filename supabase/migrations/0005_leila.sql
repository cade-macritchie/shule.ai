-- Leila, the sales assistant: one row per conversation (web chat session, phone call or email sender).
create table leila_conversations (
  id uuid primary key default gen_random_uuid(),
  channel text not null check (channel in ('chat','voice','email')),
  external_id text not null,              -- chat session id, Twilio CallSid, or the sender's email address
  contact jsonb not null default '{}',    -- what they told Leila: name, email, phone, school, role, constraint
  messages jsonb not null default '[]',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (channel, external_id)
);
create index leila_conversations_updated on leila_conversations (updated_at desc);
-- Service role only (API routes). No client policies.
alter table leila_conversations enable row level security;
