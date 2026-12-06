-- CrossTraining Coach — Schema Completo do Banco Supabase (PostgreSQL)
-- Execute este script no SQL Editor do seu projeto Supabase

-- 1. Tabela de Alunos e Treinos Habilitados pelo Treinador
create table if not exists public.students (
  id text primary key,
  name text not null,
  username text not null default '',
  password text not null default '1234',
  trainer_id text not null default 'trainer-1',
  gender text not null default 'male',
  avatar_url text,
  goal text not null default 'Hipertrofia',
  level text not null default 'Iniciante',
  notes text not null default '',
  body_weight_kg numeric not null default 72,
  custom_workout_title text not null default 'Treino Personalizado',
  enabled_exercises jsonb not null default '[]'::jsonb,
  weight_history jsonb not null default '[]'::jsonb,
  injuries jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- Migração segura para bancos já existentes
alter table public.students add column if not exists username text not null default '';
alter table public.students add column if not exists password text not null default '1234';
alter table public.students add column if not exists trainer_id text not null default 'trainer-1';
alter table public.students add column if not exists avatar_url text;
alter table public.students add column if not exists must_change_password boolean not null default false;

-- 1B. Tabela de Treinadores da Academia
create table if not exists public.trainers (
  id text primary key,
  name text not null,
  username text not null unique,
  password text not null default '123456',
  specialty text not null default 'Personal Trainer',
  cref text,
  avatar_url text,
  must_change_password boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.trainers add column if not exists must_change_password boolean not null default false;

alter table public.trainers enable row level security;
drop policy if exists "Allow public read/write trainers" on public.trainers;
create policy "Allow public read/write trainers"
  on public.trainers for all
  using (true)
  with check (true);
alter publication supabase_realtime add table public.trainers;

-- 2. Tabela de Sessões de Treino Concluídas (Histórico, Volume e 1RM)
create table if not exists public.workout_sessions (
  id text primary key,
  student_id text not null references public.students(id) on delete cascade,
  date_iso timestamptz not null default now(),
  plan_name text not null default 'Treino Personalizado',
  day_title text not null default 'Treino',
  duration_seconds integer not null default 0,
  total_volume_kg numeric not null default 0,
  exercises jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- 3. Tabela de Exercícios Personalizados e Mídias Reais dos Aparelhos da Academia
create table if not exists public.exercise_overrides (
  id text primary key,
  is_custom boolean not null default false,
  payload jsonb,
  custom_media_url text,
  custom_media_type text,
  updated_at timestamptz not null default now()
);

-- 4. Habilitar RLS com acesso da aplicação (pronto para evoluir com Auth individual)
alter table public.students enable row level security;
alter table public.workout_sessions enable row level security;
alter table public.exercise_overrides enable row level security;

drop policy if exists "Allow public read/write students" on public.students;
create policy "Allow public read/write students"
  on public.students for all
  using (true)
  with check (true);

drop policy if exists "Allow public read/write workout_sessions" on public.workout_sessions;
create policy "Allow public read/write workout_sessions"
  on public.workout_sessions for all
  using (true)
  with check (true);

drop policy if exists "Allow public read/write exercise_overrides" on public.exercise_overrides;
create policy "Allow public read/write exercise_overrides"
  on public.exercise_overrides for all
  using (true)
  with check (true);

-- 5. Habilitar Realtime (Sincronização ao vivo Treinador <-> Aluno)
alter publication supabase_realtime add table public.students;
alter publication supabase_realtime add table public.workout_sessions;
alter publication supabase_realtime add table public.exercise_overrides;

-- 6. Bucket de Storage para Fotos e Vídeos Reais dos Aparelhos da Academia
insert into storage.buckets (id, name, public)
values ('exercise-media', 'exercise-media', true)
on conflict (id) do nothing;

drop policy if exists "Public read exercise media" on storage.objects;
create policy "Public read exercise media"
  on storage.objects for select
  using (bucket_id = 'exercise-media');

drop policy if exists "Public upload exercise media" on storage.objects;
create policy "Public upload exercise media"
  on storage.objects for insert
  with check (bucket_id = 'exercise-media');

drop policy if exists "Public update exercise media" on storage.objects;
create policy "Public update exercise media"
  on storage.objects for update
  using (bucket_id = 'exercise-media');
