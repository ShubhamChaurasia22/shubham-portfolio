-- =====================================================================
-- SHUBHAM CHAURASIA — PAPER PORTFOLIO FULL CMS SCHEMA (Supabase Free)
-- Run this once inside Supabase Dashboard -> SQL Editor -> Run
-- =====================================================================

create extension if not exists "pgcrypto";

-- 1. Anonymous visitor tracking (hashed OSS FingerprintJS + first-party UUID)
create table if not exists public.visitors (
  id uuid primary key default gen_random_uuid(),
  visitor_key text unique not null,
  visit_count integer not null default 1,
  first_seen timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  last_path text not null default '/',
  referrer text,
  device_hint text,
  country text
);

-- 2. Editable Site Settings (profile, email, phone, bio, resume URL, metrics)
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- 3. Editable Projects CMS (all content, URLs, images, features, stack)
create table if not exists public.projects (
  slug text primary key,
  name text not null,
  subtitle text not null default '',
  ownership text not null default 'enterprise', -- personal | enterprise
  category text not null default 'sfcc',        -- sfcc | fullstack | ai | webgl
  client_or_org text not null default '',
  period text not null default '',
  role text not null default '',
  impact_badge text,
  image text,
  summary text not null default '',
  challenge text not null default '',
  solution text not null default '',
  highlights text[] not null default '{}',
  features text[] not null default '{}',
  metrics jsonb not null default '[]',
  stack text[] not null default '{}',
  live_url text not null default '',
  repo_url text,
  featured boolean not null default false,
  sort_order integer not null default 100,
  updated_at timestamptz not null default now()
);

-- 4. Custom Editorial Widgets (add/edit/toggle blocks anywhere on the site)
create table if not exists public.widgets (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text,
  stat_value text,
  body text,
  cta_label text,
  cta_href text,
  placement text not null default 'home_bottom', -- home_top | home_bottom | projects | about
  visible boolean not null default true,
  sort_order integer not null default 10,
  created_at timestamptz not null default now()
);

-- 5. Blogs / Thoughts / Ideas
create table if not exists public.ideas_posts (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  tag text not null default 'BUILDING NOW',
  excerpt text not null,
  content text not null,
  looking_for text[] default '{}',
  status text not null default 'published',
  likes_count integer not null default 0,
  views_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. Likes, Comments, Collab Requests, Contact Inquiries
create table if not exists public.idea_likes (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.ideas_posts(id) on delete cascade,
  visitor_key text not null,
  created_at timestamptz not null default now(),
  unique (post_id, visitor_key)
);

create table if not exists public.idea_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.ideas_posts(id) on delete cascade,
  visitor_key text not null,
  author_name text not null,
  author_link text,
  body text not null,
  approved boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.collab_requests (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.ideas_posts(id) on delete cascade,
  visitor_key text not null,
  name text not null,
  contact_link text not null,
  message text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.contact_inquiries (
  id uuid primary key default gen_random_uuid(),
  visitor_key text,
  name text not null,
  email text not null,
  subject text,
  message text not null,
  created_at timestamptz not null default now()
);

-- 7. Daily Games Fastest-Time Leaderboard (/games)
create table if not exists public.game_scores (
  id uuid primary key default gen_random_uuid(),
  game_id text not null,          -- crowns | path | sudoku | clues
  puzzle_date text not null,      -- YYYY-MM-DD
  player_name text not null,
  solve_seconds integer not null, -- for clues, stores clues_used * 10 + seconds
  created_at timestamptz not null default now()
);

alter table public.game_scores enable row level security;
drop policy if exists "Public read game_scores" on public.game_scores;
create policy "Public read game_scores" on public.game_scores for select using (true);
drop policy if exists "Public insert game_scores" on public.game_scores;
create policy "Public insert game_scores" on public.game_scores for insert with check (true);

-- =====================================================================
-- Row Level Security (RLS)
-- =====================================================================
alter table public.visitors enable row level security;
alter table public.site_settings enable row level security;
alter table public.projects enable row level security;
alter table public.widgets enable row level security;
alter table public.ideas_posts enable row level security;
alter table public.idea_likes enable row level security;
alter table public.idea_comments enable row level security;
alter table public.collab_requests enable row level security;
alter table public.contact_inquiries enable row level security;

-- Public read access for published portfolio data
drop policy if exists "Public read site_settings" on public.site_settings;
create policy "Public read site_settings" on public.site_settings for select using (true);

drop policy if exists "Public read projects" on public.projects;
create policy "Public read projects" on public.projects for select using (true);

drop policy if exists "Public read visible widgets" on public.widgets;
create policy "Public read visible widgets" on public.widgets for select using (visible = true);

drop policy if exists "Public read published ideas" on public.ideas_posts;
create policy "Public read published ideas" on public.ideas_posts for select using (status = 'published');

drop policy if exists "Public read approved comments" on public.idea_comments;
create policy "Public read approved comments" on public.idea_comments for select using (approved = true);

-- Public engagement inserts
drop policy if exists "Public insert contact_inquiries" on public.contact_inquiries;
create policy "Public insert contact_inquiries" on public.contact_inquiries for insert with check (true);

drop policy if exists "Public insert visitors" on public.visitors;
create policy "Public insert visitors" on public.visitors for insert with check (true);

drop policy if exists "Public update visitors" on public.visitors;
create policy "Public update visitors" on public.visitors for update using (true);

-- Authenticated Owner Full Control (restrict email inside Supabase Auth settings)
drop policy if exists "Admin all site_settings" on public.site_settings;
create policy "Admin all site_settings" on public.site_settings for all to authenticated using (true) with check (true);

drop policy if exists "Admin all projects" on public.projects;
create policy "Admin all projects" on public.projects for all to authenticated using (true) with check (true);

drop policy if exists "Admin all widgets" on public.widgets;
create policy "Admin all widgets" on public.widgets for all to authenticated using (true) with check (true);

drop policy if exists "Admin all ideas_posts" on public.ideas_posts;
create policy "Admin all ideas_posts" on public.ideas_posts for all to authenticated using (true) with check (true);

drop policy if exists "Admin read visitors" on public.visitors;
create policy "Admin read visitors" on public.visitors for select to authenticated using (true);

drop policy if exists "Admin read inquiries" on public.contact_inquiries;
create policy "Admin read inquiries" on public.contact_inquiries for select to authenticated using (true);

drop policy if exists "Admin read collabs" on public.collab_requests;
create policy "Admin read collabs" on public.collab_requests for select to authenticated using (true);

-- Storage Policies for public buckets: resumes & portfolio-media
drop policy if exists "Public read resumes" on storage.objects;
create policy "Public read resumes" on storage.objects for select using (bucket_id in ('resumes', 'portfolio-media'));

drop policy if exists "Admin write media" on storage.objects;
create policy "Admin write media" on storage.objects for all to authenticated
  using (bucket_id in ('resumes', 'portfolio-media'))
  with check (bucket_id in ('resumes', 'portfolio-media'));

-- 7. Interactive Ink-Stamp Guestbook
create table if not exists public.guestbook_stamps (
  id uuid primary key default gen_random_uuid(),
  visitor_key text,
  author_name text not null,
  role_or_city text,
  note text not null,
  svg_path text not null,
  approved boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.guestbook_stamps enable row level security;
drop policy if exists "Public read approved stamps" on public.guestbook_stamps;
create policy "Public read approved stamps"
  on public.guestbook_stamps for select using (approved = true);
drop policy if exists "Admin all guestbook_stamps" on public.guestbook_stamps;
create policy "Admin all guestbook_stamps"
  on public.guestbook_stamps for all to authenticated using (true) with check (true);

-- 8. Battleworld Job Radar (Global + GCC + Remote openings from JobSpy & Public APIs)
create table if not exists public.job_opportunities (
  id text primary key,
  title text not null,
  company text not null,
  location text not null default 'Remote',
  region_tag text not null default 'remote', -- sfcc | remote | gcc | enterprise
  source text not null default 'remotive',
  apply_url text not null,
  description text not null default '',
  salary text,
  posted_at timestamptz not null default now(),
  ats_score integer,
  tailored_json jsonb,
  status text not null default 'new', -- new | saved | applied | archived
  created_at timestamptz not null default now()
);

alter table public.job_opportunities enable row level security;
drop policy if exists "Admin all job_opportunities" on public.job_opportunities;
create policy "Admin all job_opportunities"
  on public.job_opportunities for all to authenticated using (true) with check (true);
