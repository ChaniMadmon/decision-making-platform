-- Decisio Database Schema

-- Profiles table (linked to auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text,
  email text,
  created_at timestamp with time zone default now()
);

alter table public.profiles enable row level security;

create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);
create policy "profiles_delete_own" on public.profiles for delete using (auth.uid() = id);

-- Decisions table
create table if not exists public.decisions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  status text not null default 'open' check (status in ('open', 'closed')),
  created_at timestamp with time zone default now(),
  created_by uuid not null references auth.users(id) on delete cascade
);

alter table public.decisions enable row level security;

-- Anyone authenticated can view decisions
create policy "decisions_select_authenticated" on public.decisions for select using (auth.uid() is not null);
-- Only creator can insert
create policy "decisions_insert_own" on public.decisions for insert with check (auth.uid() = created_by);
-- Only creator can update
create policy "decisions_update_own" on public.decisions for update using (auth.uid() = created_by);
-- Only creator can delete
create policy "decisions_delete_own" on public.decisions for delete using (auth.uid() = created_by);

-- Options table
create table if not exists public.options (
  id uuid primary key default gen_random_uuid(),
  decision_id uuid not null references public.decisions(id) on delete cascade,
  title text not null,
  description text,
  created_at timestamp with time zone default now()
);

alter table public.options enable row level security;

-- Anyone authenticated can view options
create policy "options_select_authenticated" on public.options for select using (auth.uid() is not null);
-- Anyone authenticated can insert options
create policy "options_insert_authenticated" on public.options for insert with check (auth.uid() is not null);
-- Anyone authenticated can update options
create policy "options_update_authenticated" on public.options for update using (auth.uid() is not null);
-- Anyone authenticated can delete options
create policy "options_delete_authenticated" on public.options for delete using (auth.uid() is not null);

-- Considerations table (pros and cons)
create table if not exists public.considerations (
  id uuid primary key default gen_random_uuid(),
  option_id uuid not null references public.options(id) on delete cascade,
  content text not null,
  type text not null check (type in ('pro', 'con')),
  created_at timestamp with time zone default now(),
  created_by uuid not null references auth.users(id) on delete cascade
);

alter table public.considerations enable row level security;

create policy "considerations_select_authenticated" on public.considerations for select using (auth.uid() is not null);
create policy "considerations_insert_authenticated" on public.considerations for insert with check (auth.uid() is not null);
create policy "considerations_update_own" on public.considerations for update using (auth.uid() = created_by);
create policy "considerations_delete_own" on public.considerations for delete using (auth.uid() = created_by);

-- Votes table
create table if not exists public.votes (
  id uuid primary key default gen_random_uuid(),
  option_id uuid not null references public.options(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  weight integer not null check (weight >= 1 and weight <= 5),
  created_at timestamp with time zone default now(),
  unique(option_id, user_id)
);

alter table public.votes enable row level security;

create policy "votes_select_authenticated" on public.votes for select using (auth.uid() is not null);
create policy "votes_insert_own" on public.votes for insert with check (auth.uid() = user_id);
create policy "votes_update_own" on public.votes for update using (auth.uid() = user_id);
create policy "votes_delete_own" on public.votes for delete using (auth.uid() = user_id);

-- Trigger to auto-create profile on user signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1)),
    new.email
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();
