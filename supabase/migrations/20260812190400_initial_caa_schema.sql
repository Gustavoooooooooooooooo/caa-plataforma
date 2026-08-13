-- ============================================================================
-- CAA: estrutura inicial do banco
-- Esta migration traduz o DER oficial do Drive para PostgreSQL/Supabase e
-- adiciona somente as relações necessárias para frases, progresso e a nova IA.
-- ============================================================================

-- Funções internas ficam fora do schema exposto pela API.
create schema if not exists private;
revoke all on schema private from public;

-- O perfil complementa auth.users; a senha continua protegida no Supabase Auth.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null check (char_length(full_name) between 2 and 120),
  role text not null default 'guardian' check (role in ('guardian', 'educator', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Cada dependente pertence a um responsável autenticado.
create table public.dependents (
  id bigint generated always as identity primary key,
  guardian_id uuid not null references public.profiles (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 80),
  birth_year smallint check (birth_year between 1900 and 2100),
  avatar_url text,
  preferences jsonb not null default '{}'::jsonb check (jsonb_typeof(preferences) = 'object'),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- owner_id vazio identifica uma categoria inicial oferecida pelo CAA.
create table public.categories (
  id bigint generated always as identity primary key,
  owner_id uuid references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  slug text not null check (slug ~ '^[a-z0-9-]+$'),
  color text not null default 'green' check (color in ('green', 'blue', 'pink', 'yellow', 'purple')),
  position smallint not null default 0 check (position >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique nulls not distinct (owner_id, slug)
);

-- Cartões PECS podem usar imagem licenciada ou emoji enquanto estão em demonstração.
create table public.pecs_cards (
  id bigint generated always as identity primary key,
  category_id bigint not null references public.categories (id) on delete restrict,
  owner_id uuid references public.profiles (id) on delete cascade,
  label text not null check (char_length(label) between 1 and 80),
  speech_text text not null check (char_length(speech_text) between 1 and 160),
  image_url text,
  emoji text,
  grammar_role text not null default 'object' check (grammar_role in ('person', 'verb', 'object', 'place', 'feeling')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique nulls not distinct (owner_id, category_id, label)
);

-- Uma trilha global é modelo do CAA; uma trilha com guardian_id é personalizada.
create table public.learning_trails (
  id bigint generated always as identity primary key,
  guardian_id uuid references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 2 and 100),
  description text not null default '' check (char_length(description) <= 500),
  cover_emoji text,
  difficulty text not null default 'beginner' check (difficulty in ('beginner', 'intermediate', 'advanced')),
  estimated_minutes smallint not null default 5 check (estimated_minutes between 1 and 120),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Tabela de ligação: guarda quais cartões formam cada trilha e sua ordem.
create table public.trail_cards (
  trail_id bigint not null references public.learning_trails (id) on delete cascade,
  card_id bigint not null references public.pecs_cards (id) on delete restrict,
  position smallint not null check (position >= 0),
  instruction text check (char_length(instruction) <= 240),
  primary key (trail_id, card_id),
  unique (trail_id, position)
);

-- Uma frase é criada somente quando a criança conclui a composição PECS.
create table public.sentences (
  id bigint generated always as identity primary key,
  dependent_id bigint not null references public.dependents (id) on delete cascade,
  guardian_id uuid not null references public.profiles (id) on delete cascade,
  phrase_text text not null check (char_length(phrase_text) between 1 and 500),
  source text not null default 'communication_board' check (source in ('communication_board', 'trail', 'ai_guided')),
  completed_at timestamptz not null default now()
);

-- Os itens preservam os cartões e a ordem usada para montar a frase.
create table public.sentence_items (
  sentence_id bigint not null references public.sentences (id) on delete cascade,
  card_id bigint references public.pecs_cards (id) on delete set null,
  position smallint not null check (position >= 0),
  label_snapshot text not null check (char_length(label_snapshot) between 1 and 80),
  primary key (sentence_id, position)
);

-- Histórico oficial do DER: registra contexto e eventos mensuráveis.
create table public.communication_events (
  id bigint generated always as identity primary key,
  dependent_id bigint not null references public.dependents (id) on delete cascade,
  guardian_id uuid not null references public.profiles (id) on delete cascade,
  sentence_id bigint references public.sentences (id) on delete set null,
  event_type text not null check (event_type in ('sentence_completed', 'card_selected', 'speech_played', 'trail_step_completed')),
  context text,
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object'),
  occurred_at timestamptz not null default now()
);

-- Uma única linha resume o progresso de um dependente em determinada trilha.
create table public.trail_progress (
  id bigint generated always as identity primary key,
  dependent_id bigint not null references public.dependents (id) on delete cascade,
  trail_id bigint not null references public.learning_trails (id) on delete cascade,
  guardian_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'not_started' check (status in ('not_started', 'in_progress', 'completed')),
  current_step smallint not null default 0 check (current_step >= 0),
  score smallint check (score between 0 and 100),
  last_practiced_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (dependent_id, trail_id)
);

-- Cada conversa pertence a uma família e pode ser encerrada pelo responsável.
create table public.ai_conversations (
  id bigint generated always as identity primary key,
  dependent_id bigint not null references public.dependents (id) on delete cascade,
  guardian_id uuid not null references public.profiles (id) on delete cascade,
  title text not null default 'Estudo guiado' check (char_length(title) between 1 and 100),
  status text not null default 'active' check (status in ('active', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- As mensagens guardam somente o necessário para continuar o estudo guiado.
create table public.ai_messages (
  id bigint generated always as identity primary key,
  conversation_id bigint not null references public.ai_conversations (id) on delete cascade,
  role text not null check (role in ('child', 'assistant')),
  content text not null check (char_length(content) between 1 and 2000),
  suggested_card_ids bigint[] not null default '{}'::bigint[],
  created_at timestamptz not null default now()
);

-- Índices de chaves estrangeiras evitam varreduras completas em relações e exclusões.
create index dependents_guardian_id_idx on public.dependents (guardian_id);
create index categories_owner_id_idx on public.categories (owner_id) where owner_id is not null;
create index pecs_cards_category_id_idx on public.pecs_cards (category_id);
create index pecs_cards_owner_id_idx on public.pecs_cards (owner_id) where owner_id is not null;
create index learning_trails_guardian_id_idx on public.learning_trails (guardian_id) where guardian_id is not null;
create index trail_cards_card_id_idx on public.trail_cards (card_id);
create index sentences_dependent_completed_idx on public.sentences (dependent_id, completed_at desc);
create index sentences_guardian_completed_idx on public.sentences (guardian_id, completed_at desc);
create index sentence_items_card_id_idx on public.sentence_items (card_id) where card_id is not null;
create index communication_events_dependent_occurred_idx on public.communication_events (dependent_id, occurred_at desc);
create index communication_events_guardian_occurred_idx on public.communication_events (guardian_id, occurred_at desc);
create index communication_events_sentence_id_idx on public.communication_events (sentence_id) where sentence_id is not null;
create index trail_progress_guardian_status_idx on public.trail_progress (guardian_id, status);
create index trail_progress_trail_id_idx on public.trail_progress (trail_id);
create index ai_conversations_guardian_dependent_idx on public.ai_conversations (guardian_id, dependent_id);
create index ai_messages_conversation_created_idx on public.ai_messages (conversation_id, created_at);

-- Cria o perfil automaticamente após cadastro confirmado no Supabase Auth.
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'full_name', ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      'Responsável CAA'
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function private.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function private.handle_new_user();

-- A mesma função atualiza a data sempre que um registro editável muda.
create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke all on function private.set_updated_at() from public, anon, authenticated;

create trigger profiles_set_updated_at before update on public.profiles for each row execute function private.set_updated_at();
create trigger dependents_set_updated_at before update on public.dependents for each row execute function private.set_updated_at();
create trigger pecs_cards_set_updated_at before update on public.pecs_cards for each row execute function private.set_updated_at();
create trigger learning_trails_set_updated_at before update on public.learning_trails for each row execute function private.set_updated_at();
create trigger trail_progress_set_updated_at before update on public.trail_progress for each row execute function private.set_updated_at();
create trigger ai_conversations_set_updated_at before update on public.ai_conversations for each row execute function private.set_updated_at();

-- ============================================================================
-- Segurança por linha (RLS)
-- O banco aplica estas regras mesmo se alguém tentar chamar a API fora do site.
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.dependents enable row level security;
alter table public.categories enable row level security;
alter table public.pecs_cards enable row level security;
alter table public.learning_trails enable row level security;
alter table public.trail_cards enable row level security;
alter table public.sentences enable row level security;
alter table public.sentence_items enable row level security;
alter table public.communication_events enable row level security;
alter table public.trail_progress enable row level security;
alter table public.ai_conversations enable row level security;
alter table public.ai_messages enable row level security;

create policy profiles_select_own on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy profiles_insert_own on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy profiles_update_own on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy dependents_select_own on public.dependents for select to authenticated using ((select auth.uid()) = guardian_id);
create policy dependents_insert_own on public.dependents for insert to authenticated with check ((select auth.uid()) = guardian_id);
create policy dependents_update_own on public.dependents for update to authenticated using ((select auth.uid()) = guardian_id) with check ((select auth.uid()) = guardian_id);
create policy dependents_delete_own on public.dependents for delete to authenticated using ((select auth.uid()) = guardian_id);

create policy categories_select_visible on public.categories for select to authenticated using (owner_id is null or (select auth.uid()) = owner_id);
create policy categories_insert_own on public.categories for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy categories_update_own on public.categories for update to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy categories_delete_own on public.categories for delete to authenticated using ((select auth.uid()) = owner_id);

create policy pecs_cards_select_visible on public.pecs_cards for select to authenticated using (owner_id is null or (select auth.uid()) = owner_id);
create policy pecs_cards_insert_own on public.pecs_cards for insert to authenticated with check (
  (select auth.uid()) = owner_id
  and exists (select 1 from public.categories c where c.id = category_id and (c.owner_id is null or c.owner_id = (select auth.uid())))
);
create policy pecs_cards_update_own on public.pecs_cards for update to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy pecs_cards_delete_own on public.pecs_cards for delete to authenticated using ((select auth.uid()) = owner_id);

create policy learning_trails_select_visible on public.learning_trails for select to authenticated using (guardian_id is null or (select auth.uid()) = guardian_id);
create policy learning_trails_insert_own on public.learning_trails for insert to authenticated with check ((select auth.uid()) = guardian_id);
create policy learning_trails_update_own on public.learning_trails for update to authenticated using ((select auth.uid()) = guardian_id) with check ((select auth.uid()) = guardian_id);
create policy learning_trails_delete_own on public.learning_trails for delete to authenticated using ((select auth.uid()) = guardian_id);

create policy trail_cards_select_visible on public.trail_cards for select to authenticated using (
  exists (select 1 from public.learning_trails t where t.id = trail_id and (t.guardian_id is null or t.guardian_id = (select auth.uid())))
);
create policy trail_cards_insert_own on public.trail_cards for insert to authenticated with check (
  exists (select 1 from public.learning_trails t where t.id = trail_id and t.guardian_id = (select auth.uid()))
  and exists (select 1 from public.pecs_cards p where p.id = card_id and (p.owner_id is null or p.owner_id = (select auth.uid())))
);
create policy trail_cards_update_own on public.trail_cards for update to authenticated using (
  exists (select 1 from public.learning_trails t where t.id = trail_id and t.guardian_id = (select auth.uid()))
) with check (
  exists (select 1 from public.learning_trails t where t.id = trail_id and t.guardian_id = (select auth.uid()))
  and exists (select 1 from public.pecs_cards p where p.id = card_id and (p.owner_id is null or p.owner_id = (select auth.uid())))
);
create policy trail_cards_delete_own on public.trail_cards for delete to authenticated using (
  exists (select 1 from public.learning_trails t where t.id = trail_id and t.guardian_id = (select auth.uid()))
);

create policy sentences_select_own on public.sentences for select to authenticated using ((select auth.uid()) = guardian_id);
create policy sentences_insert_own on public.sentences for insert to authenticated with check (
  (select auth.uid()) = guardian_id
  and exists (select 1 from public.dependents d where d.id = dependent_id and d.guardian_id = (select auth.uid()))
);
create policy sentences_update_own on public.sentences for update to authenticated using ((select auth.uid()) = guardian_id) with check ((select auth.uid()) = guardian_id);
create policy sentences_delete_own on public.sentences for delete to authenticated using ((select auth.uid()) = guardian_id);

create policy sentence_items_select_own on public.sentence_items for select to authenticated using (
  exists (select 1 from public.sentences s where s.id = sentence_id and s.guardian_id = (select auth.uid()))
);
create policy sentence_items_insert_own on public.sentence_items for insert to authenticated with check (
  exists (select 1 from public.sentences s where s.id = sentence_id and s.guardian_id = (select auth.uid()))
  and (card_id is null or exists (select 1 from public.pecs_cards p where p.id = card_id and (p.owner_id is null or p.owner_id = (select auth.uid()))))
);
create policy sentence_items_update_own on public.sentence_items for update to authenticated using (
  exists (select 1 from public.sentences s where s.id = sentence_id and s.guardian_id = (select auth.uid()))
) with check (
  exists (select 1 from public.sentences s where s.id = sentence_id and s.guardian_id = (select auth.uid()))
  and (card_id is null or exists (select 1 from public.pecs_cards p where p.id = card_id and (p.owner_id is null or p.owner_id = (select auth.uid()))))
);
create policy sentence_items_delete_own on public.sentence_items for delete to authenticated using (
  exists (select 1 from public.sentences s where s.id = sentence_id and s.guardian_id = (select auth.uid()))
);

create policy communication_events_select_own on public.communication_events for select to authenticated using ((select auth.uid()) = guardian_id);
create policy communication_events_insert_own on public.communication_events for insert to authenticated with check (
  (select auth.uid()) = guardian_id
  and exists (select 1 from public.dependents d where d.id = dependent_id and d.guardian_id = (select auth.uid()))
);
create policy communication_events_update_own on public.communication_events for update to authenticated using ((select auth.uid()) = guardian_id) with check ((select auth.uid()) = guardian_id);
create policy communication_events_delete_own on public.communication_events for delete to authenticated using ((select auth.uid()) = guardian_id);

create policy trail_progress_select_own on public.trail_progress for select to authenticated using ((select auth.uid()) = guardian_id);
create policy trail_progress_insert_own on public.trail_progress for insert to authenticated with check (
  (select auth.uid()) = guardian_id
  and exists (select 1 from public.dependents d where d.id = dependent_id and d.guardian_id = (select auth.uid()))
  and exists (select 1 from public.learning_trails t where t.id = trail_id and (t.guardian_id is null or t.guardian_id = (select auth.uid())))
);
create policy trail_progress_update_own on public.trail_progress for update to authenticated using ((select auth.uid()) = guardian_id) with check ((select auth.uid()) = guardian_id);
create policy trail_progress_delete_own on public.trail_progress for delete to authenticated using ((select auth.uid()) = guardian_id);

create policy ai_conversations_select_own on public.ai_conversations for select to authenticated using ((select auth.uid()) = guardian_id);
create policy ai_conversations_insert_own on public.ai_conversations for insert to authenticated with check (
  (select auth.uid()) = guardian_id
  and exists (select 1 from public.dependents d where d.id = dependent_id and d.guardian_id = (select auth.uid()))
);
create policy ai_conversations_update_own on public.ai_conversations for update to authenticated using ((select auth.uid()) = guardian_id) with check ((select auth.uid()) = guardian_id);
create policy ai_conversations_delete_own on public.ai_conversations for delete to authenticated using ((select auth.uid()) = guardian_id);

create policy ai_messages_select_own on public.ai_messages for select to authenticated using (
  exists (select 1 from public.ai_conversations c where c.id = conversation_id and c.guardian_id = (select auth.uid()))
);
create policy ai_messages_insert_own on public.ai_messages for insert to authenticated with check (
  exists (select 1 from public.ai_conversations c where c.id = conversation_id and c.guardian_id = (select auth.uid()))
);
create policy ai_messages_update_own on public.ai_messages for update to authenticated using (
  exists (select 1 from public.ai_conversations c where c.id = conversation_id and c.guardian_id = (select auth.uid()))
) with check (
  exists (select 1 from public.ai_conversations c where c.id = conversation_id and c.guardian_id = (select auth.uid()))
);
create policy ai_messages_delete_own on public.ai_messages for delete to authenticated using (
  exists (select 1 from public.ai_conversations c where c.id = conversation_id and c.guardian_id = (select auth.uid()))
);

-- As permissões explícitas são necessárias nos projetos Supabase atuais.
grant usage on schema public to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.dependents to authenticated;
grant select, insert, update, delete on public.categories to authenticated;
grant select, insert, update, delete on public.pecs_cards to authenticated;
grant select, insert, update, delete on public.learning_trails to authenticated;
grant select, insert, update, delete on public.trail_cards to authenticated;
grant select, insert, update, delete on public.sentences to authenticated;
grant select, insert, update, delete on public.sentence_items to authenticated;
grant select, insert, update, delete on public.communication_events to authenticated;
grant select, insert, update, delete on public.trail_progress to authenticated;
grant select, insert, update, delete on public.ai_conversations to authenticated;
grant select, insert, update, delete on public.ai_messages to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- ============================================================================
-- Supabase Storage para figuras PECS privadas de cada família
-- O primeiro segmento do caminho deve ser o UUID do responsável.
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('pecs-assets', 'pecs-assets', false, 5242880, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy pecs_assets_select_own on storage.objects for select to authenticated using (
  bucket_id = 'pecs-assets' and (storage.foldername(name))[1] = (select auth.uid())::text
);
create policy pecs_assets_insert_own on storage.objects for insert to authenticated with check (
  bucket_id = 'pecs-assets' and (storage.foldername(name))[1] = (select auth.uid())::text
);
create policy pecs_assets_update_own on storage.objects for update to authenticated using (
  bucket_id = 'pecs-assets' and (storage.foldername(name))[1] = (select auth.uid())::text
) with check (
  bucket_id = 'pecs-assets' and (storage.foldername(name))[1] = (select auth.uid())::text
);
create policy pecs_assets_delete_own on storage.objects for delete to authenticated using (
  bucket_id = 'pecs-assets' and (storage.foldername(name))[1] = (select auth.uid())::text
);

-- ============================================================================
-- Conteúdo inicial para a demonstração e primeiro acesso
-- IDs são descobertos por nome; nenhum número gerado é fixado no código.
-- ============================================================================

insert into public.categories (name, slug, color, position) values
  ('Pessoas', 'pessoas', 'green', 1),
  ('Ações', 'acoes', 'pink', 2),
  ('Alimentos', 'alimentos', 'yellow', 3),
  ('Lugares', 'lugares', 'blue', 4),
  ('Sentimentos', 'sentimentos', 'purple', 5),
  ('Objetos', 'objetos', 'green', 6);

insert into public.pecs_cards (category_id, label, speech_text, emoji, grammar_role)
select c.id, seed.label, seed.speech_text, seed.emoji, seed.grammar_role
from (
  values
    ('pessoas', 'Eu', 'Eu', '🙋', 'person'),
    ('pessoas', 'Mamãe', 'Mamãe', '👩', 'person'),
    ('pessoas', 'Papai', 'Papai', '👨', 'person'),
    ('acoes', 'Quero', 'Quero', '👉', 'verb'),
    ('acoes', 'Comer', 'Comer', '🍽️', 'verb'),
    ('acoes', 'Beber', 'Beber', '🥤', 'verb'),
    ('alimentos', 'Água', 'Água', '💧', 'object'),
    ('alimentos', 'Suco', 'Suco', '🧃', 'object'),
    ('alimentos', 'Lanche', 'Lanche', '🥪', 'object'),
    ('lugares', 'Banheiro', 'Banheiro', '🚻', 'place'),
    ('lugares', 'Casa', 'Casa', '🏠', 'place'),
    ('sentimentos', 'Feliz', 'Feliz', '😊', 'feeling'),
    ('sentimentos', 'Triste', 'Triste', '😢', 'feeling'),
    ('objetos', 'Ajuda', 'Ajuda', '🤝', 'object')
) as seed(category_slug, label, speech_text, emoji, grammar_role)
join public.categories c on c.slug = seed.category_slug and c.owner_id is null;

insert into public.learning_trails (title, description, cover_emoji, estimated_minutes) values
  ('Ir ao banheiro', 'Praticar uma sequência simples para pedir o banheiro.', '🚻', 5),
  ('Pedir comida', 'Montar uma frase funcional para pedir um alimento.', '🍲', 7),
  ('Pedir bebida', 'Montar uma frase funcional para pedir uma bebida.', '🥤', 5),
  ('Vestir-se', 'Reconhecer cartões usados no momento de se vestir.', '👕', 8),
  ('Na escola', 'Praticar palavras frequentes no ambiente escolar.', '🏫', 10),
  ('Sentimentos', 'Reconhecer e comunicar sentimentos básicos.', '😊', 7);

insert into public.trail_cards (trail_id, card_id, position)
select t.id, p.id, seed.position
from (
  values
    ('Ir ao banheiro', 'Eu', 1), ('Ir ao banheiro', 'Quero', 2), ('Ir ao banheiro', 'Banheiro', 3),
    ('Pedir comida', 'Eu', 1), ('Pedir comida', 'Quero', 2), ('Pedir comida', 'Lanche', 3),
    ('Pedir bebida', 'Eu', 1), ('Pedir bebida', 'Quero', 2), ('Pedir bebida', 'Água', 3),
    ('Sentimentos', 'Eu', 1), ('Sentimentos', 'Feliz', 2), ('Sentimentos', 'Triste', 3)
) as seed(trail_title, card_label, position)
join public.learning_trails t on t.title = seed.trail_title and t.guardian_id is null
join public.pecs_cards p on p.label = seed.card_label and p.owner_id is null;

comment on table public.profiles is 'Perfil público mínimo ligado ao usuário protegido do Supabase Auth.';
comment on table public.dependents is 'Dependentes vinculados a um responsável; não armazena diagnóstico clínico.';
comment on table public.pecs_cards is 'Vocabulário visual global ou personalizado de cada família.';
comment on table public.communication_events is 'Histórico de interações usado no painel de evolução.';
comment on table public.ai_messages is 'Mensagens curtas do estudo guiado por IA, isoladas por família via RLS.';
