create table if not exists assessments (
  id uuid primary key default gen_random_uuid(),
  subject text not null,
  title text not null,
  description text,
  due_date date not null,
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

alter table assessments enable row level security;

create policy "public read" on assessments for select using (true);
create policy "public insert" on assessments for insert with check (true);
create policy "public update" on assessments for update using (true);
create policy "public delete" on assessments for delete using (true);

alter publication supabase_realtime add table assessments;
