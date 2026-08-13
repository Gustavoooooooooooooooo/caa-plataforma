-- ============================================================================
-- CAA: observações do responsável
-- Esta tabela é uma ampliação do DER original e existe para registrar contexto
-- da rotina sem transformar o acompanhamento em nota, ranking ou diagnóstico.
-- ============================================================================

-- Cada observação pertence ao responsável e, opcionalmente, a um dependente.
create table public.caregiver_notes (
  id bigint generated always as identity primary key,
  guardian_id uuid not null references public.profiles (id) on delete cascade,
  dependent_id bigint references public.dependents (id) on delete cascade,
  content text not null check (char_length(content) between 1 and 1000),
  observed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Os índices aceleram a linha do tempo e também as exclusões por chave estrangeira.
create index caregiver_notes_guardian_observed_idx
  on public.caregiver_notes (guardian_id, observed_at desc);
create index caregiver_notes_dependent_observed_idx
  on public.caregiver_notes (dependent_id, observed_at desc)
  where dependent_id is not null;

-- O gatilho reaproveita a função segura já criada na migration inicial.
create trigger caregiver_notes_set_updated_at
before update on public.caregiver_notes
for each row execute function private.set_updated_at();

-- RLS impede que uma família leia ou altere observações de outra família.
alter table public.caregiver_notes enable row level security;

create policy caregiver_notes_select_own
on public.caregiver_notes for select to authenticated
using ((select auth.uid()) = guardian_id);

create policy caregiver_notes_insert_own
on public.caregiver_notes for insert to authenticated
with check (
  (select auth.uid()) = guardian_id
  and (
    dependent_id is null
    or exists (
      select 1
      from public.dependents d
      where d.id = dependent_id
        and d.guardian_id = (select auth.uid())
    )
  )
);

create policy caregiver_notes_update_own
on public.caregiver_notes for update to authenticated
using ((select auth.uid()) = guardian_id)
with check (
  (select auth.uid()) = guardian_id
  and (
    dependent_id is null
    or exists (
      select 1
      from public.dependents d
      where d.id = dependent_id
        and d.guardian_id = (select auth.uid())
    )
  )
);

create policy caregiver_notes_delete_own
on public.caregiver_notes for delete to authenticated
using ((select auth.uid()) = guardian_id);

-- Só usuários autenticados recebem acesso; as políticas ainda filtram cada linha.
grant select, insert, update, delete on public.caregiver_notes to authenticated;
grant usage, select on sequence public.caregiver_notes_id_seq to authenticated;

comment on table public.caregiver_notes is
  'Observações contextuais do responsável; não armazena nota, ranking ou diagnóstico clínico.';
