-- 社内クレジットカード管理アプリ スキーマ
-- Supabase の SQL Editor でそのまま実行してください。

create extension if not exists pgcrypto;

create table if not exists public.cards (
  id uuid primary key default gen_random_uuid(),

  -- カード情報
  card_no text not null,
  expiry_month int,
  expiry_year int,
  cvv text,
  brand text not null default 'other',

  -- 名義・連絡先
  holder text,
  email text,
  phone text,

  -- 住所（構造化 + 表示用）
  zip text,
  state text,
  city text,
  street text,
  address text,

  -- 明細情報
  ip_address text,
  status text,

  -- 管理ステータス（有効/無効/有効期限切れ/残高不足/その他）
  card_status text,
  status_checked_at timestamptz,

  amount numeric,
  descriptor text,
  issuer text,
  country text,
  country_code text,

  -- メモ（手入力）
  memo text,

  -- 元データ識別子
  source_id text,
  order_id text,

  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists cards_card_no_idx on public.cards (card_no);
create index if not exists cards_brand_idx on public.cards (brand);
create index if not exists cards_created_at_idx on public.cards (created_at desc);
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

-- 権限付与（Supabase のデフォルト権限が効かない場合の保険）
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.cards to authenticated;
grant select, insert, update, delete on public.card_status_history to authenticated;
grant select on public.cards to anon;
grant select on public.card_status_history to anon;

-- Row Level Security
alter table public.cards enable row level security;

drop policy if exists "cards_select_authenticated" on public.cards;
create policy "cards_select_authenticated" on public.cards
  for select to authenticated using (true);

drop policy if exists "cards_insert_authenticated" on public.cards;
create policy "cards_insert_authenticated" on public.cards
  for insert to authenticated with check (true);

drop policy if exists "cards_update_authenticated" on public.cards;
create policy "cards_update_authenticated" on public.cards
  for update to authenticated using (true) with check (true);

drop policy if exists "cards_delete_authenticated" on public.cards;
create policy "cards_delete_authenticated" on public.cards
  for delete to authenticated using (true);

-- 履歴テーブルの RLS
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

-- updated_at 自動更新トリガー
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists cards_set_updated_at on public.cards;
create trigger cards_set_updated_at
  before update on public.cards
  for each row execute function public.set_updated_at();

-- 有効期限が過ぎたカードを自動で「有効期限切れ」にする関数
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
