-- 002: カード管理ステータス + 変更履歴
-- 既存プロジェクトで実行するマイグレーション。

-- 現在のステータスをカードに保持（高速表示用）
alter table public.cards
  add column if not exists card_status text,
  add column if not exists status_checked_at timestamptz;

create index if not exists cards_card_status_idx on public.cards (card_status);

-- ステータス変更履歴（全履歴を保持）
create table if not exists public.card_status_history (
  id uuid primary key default gen_random_uuid(),
  card_id uuid not null references public.cards (id) on delete cascade,
  status text not null,
  checked_at timestamptz not null default now(),
  note text,
  changed_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists card_status_history_card_id_idx
  on public.card_status_history (card_id, created_at desc);

-- 権限付与
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.card_status_history to authenticated;
grant select on public.card_status_history to anon;

-- RLS
alter table public.card_status_history enable row level security;

drop policy if exists "csh_select_authenticated" on public.card_status_history;
create policy "csh_select_authenticated" on public.card_status_history
  for select to authenticated using (true);

drop policy if exists "csh_insert_authenticated" on public.card_status_history;
create policy "csh_insert_authenticated" on public.card_status_history
  for insert to authenticated with check (true);

drop policy if exists "csh_update_authenticated" on public.card_status_history;
create policy "csh_update_authenticated" on public.card_status_history
  for update to authenticated using (true) with check (true);

drop policy if exists "csh_delete_authenticated" on public.card_status_history;
create policy "csh_delete_authenticated" on public.card_status_history
  for delete to authenticated using (true);

-- 有効期限が過ぎたカードを自動で「有効期限切れ」にする関数
-- 戻り値: 今回更新した件数
create or replace function public.mark_expired_cards()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  cnt integer;
begin
  with updated as (
    update public.cards
    set card_status = 'expired',
        status_checked_at = now(),
        updated_at = now()
    where expiry_year is not null
      and expiry_month is not null
      and (make_date(expiry_year, expiry_month, 1) + interval '1 month') <= current_date
      and card_status is distinct from 'expired'
    returning id
  )
  insert into public.card_status_history (card_id, status, checked_at, note)
  select id, 'expired', now(), '有効期限切れのため自動更新' from updated;

  get diagnostics cnt = row_count;
  return cnt;
end;
$$;

grant execute on function public.mark_expired_cards() to authenticated, anon;

-- 毎日 0:00 JST (15:00 UTC) に自動実行（pg_cron が使える場合）
do $$
begin
  begin
    create extension if not exists pg_cron;
  exception when others then
    raise notice 'pg_cron not available: %', sqlerrm;
  end;

  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    if exists (select 1 from cron.job where jobname = 'mark-expired-cards') then
      perform cron.unschedule('mark-expired-cards');
    end if;
    perform cron.schedule('mark-expired-cards', '0 15 * * *', 'select public.mark_expired_cards();');
  end if;
end;
$$;
