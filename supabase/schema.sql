-- CodeMaster user table.
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> Run.

create table if not exists public.users (
  id uuid primary key,
  name text not null,
  email text not null unique,
  password_hash text not null,
  created_at timestamptz not null default now()
);

-- Keep the table closed. The site writes with the service role key,
-- which bypasses these rules. The public key cannot read or write.
alter table public.users enable row level security;

create index if not exists users_email_idx on public.users (lower(email));
