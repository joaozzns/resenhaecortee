-- =============================================================================
-- Sistema de gestão (/gestao): comandas, caixa, comissões, despesas, estoque.
--
-- Acesso: RLS ligado e SEM policies. Só o servidor (service role) lê e grava,
-- sempre depois de requireRole(). Valores em centavos. Operações que mexem em
-- mais de uma tabela são funções, para não gravar pela metade.
-- =============================================================================

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique references public.profiles(id) on delete set null,
  name text not null check (length(trim(name)) between 2 and 120),
  phone text,
  phone_digits text generated always as (regexp_replace(coalesce(phone, ''), '\D', '', 'g')) stored,
  birthdate date,
  notes text,
  created_at timestamptz not null default now()
);
create index customers_phone_idx on public.customers (phone_digits);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  price_cents integer not null check (price_cents >= 0),
  cost_cents integer not null default 0 check (cost_cents >= 0),
  stock integer not null default 0,
  min_stock integer not null default 0 check (min_stock >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Separada de barbers porque barbers tem leitura pública no site.
create table public.barber_commissions (
  barber_id uuid primary key references public.barbers(id) on delete cascade,
  service_pct numeric(5,2) not null check (service_pct between 0 and 100),
  product_pct numeric(5,2) not null default 0 check (product_pct between 0 and 100)
);

create table public.cash_sessions (
  id uuid primary key default gen_random_uuid(),
  opened_at timestamptz not null default now(),
  opened_by uuid references public.profiles(id) on delete set null,
  opening_cents integer not null check (opening_cents >= 0),
  closed_at timestamptz,
  expected_cents integer,
  counted_cents integer check (counted_cents >= 0),
  notes text
);
-- No máximo um caixa aberto por vez.
create unique index cash_sessions_one_open on public.cash_sessions ((true)) where closed_at is null;

create table public.cash_moves (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.cash_sessions(id),
  kind text not null check (kind in ('in','out')),
  amount_cents integer not null check (amount_cents > 0),
  reason text not null,
  created_at timestamptz not null default now()
);
create index cash_moves_session_idx on public.cash_moves (session_id);

create table public.tabs (
  id uuid primary key default gen_random_uuid(),
  number bigint generated always as identity,
  status text not null default 'open' check (status in ('open','paid','cancelled')),
  customer_id uuid references public.customers(id) on delete set null,
  customer_name text not null default 'Cliente avulso',
  barber_id uuid not null references public.barbers(id),
  appointment_id uuid references public.appointments(id) on delete set null,
  subtotal_cents integer not null default 0,
  discount_cents integer not null default 0 check (discount_cents >= 0),
  tip_cents integer not null default 0 check (tip_cents >= 0),
  total_cents integer not null default 0,
  opened_at timestamptz not null default now(),
  closed_at timestamptz
);
create index tabs_closed_idx on public.tabs (closed_at desc) where status = 'paid';
create index tabs_customer_idx on public.tabs (customer_id);
-- Um agendamento do site vira no máximo uma comanda válida.
create unique index tabs_appointment_idx on public.tabs (appointment_id)
  where appointment_id is not null and status <> 'cancelled';

create table public.tab_items (
  id uuid primary key default gen_random_uuid(),
  tab_id uuid not null references public.tabs(id) on delete cascade,
  kind text not null check (kind in ('service','product')),
  service_id uuid references public.services(id),
  product_id uuid references public.products(id),
  name text not null,
  qty integer not null default 1 check (qty between 1 and 99),
  unit_cents integer not null check (unit_cents >= 0),
  cost_cents integer not null default 0,
  barber_id uuid not null references public.barbers(id),
  commission_pct numeric(5,2),
  commission_cents integer not null default 0,
  created_at timestamptz not null default now(),
  check ((kind = 'service') = (service_id is not null)),
  check ((kind = 'product') = (product_id is not null))
);
create index tab_items_tab_idx on public.tab_items (tab_id);
create index tab_items_barber_idx on public.tab_items (barber_id);

create table public.tab_payments (
  id uuid primary key default gen_random_uuid(),
  tab_id uuid not null references public.tabs(id) on delete cascade,
  method text not null check (method in ('pix','cash','debit','credit')),
  amount_cents integer not null check (amount_cents > 0),
  session_id uuid references public.cash_sessions(id),
  created_at timestamptz not null default now()
);
create index tab_payments_tab_idx on public.tab_payments (tab_id);
create index tab_payments_session_idx on public.tab_payments (session_id);

create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  description text not null,
  category text not null default 'Outros',
  amount_cents integer not null check (amount_cents > 0),
  due_date date not null,
  paid_at date,
  method text check (method in ('pix','cash','debit','credit')),
  monthly boolean not null default false,
  created_at timestamptz not null default now()
);
create index expenses_due_idx on public.expenses (due_date);

-- Vales e pagamentos de comissão. Saldo = comissões + gorjetas - payouts.
create table public.barber_payouts (
  id uuid primary key default gen_random_uuid(),
  barber_id uuid not null references public.barbers(id),
  kind text not null check (kind in ('advance','payment')),
  amount_cents integer not null check (amount_cents > 0),
  note text,
  paid_on date not null default (now() at time zone 'America/Sao_Paulo')::date,
  created_at timestamptz not null default now()
);
create index barber_payouts_barber_idx on public.barber_payouts (barber_id, paid_on desc);

create table public.stock_moves (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id),
  qty integer not null check (qty <> 0),
  reason text not null,
  tab_id uuid references public.tabs(id) on delete set null,
  created_at timestamptz not null default now()
);
create index stock_moves_product_idx on public.stock_moves (product_id, created_at desc);

-- Views ----------------------------------------------------------------------

create view public.barber_balances with (security_invoker = true) as
select b.id as barber_id,
  coalesce((select sum(i.commission_cents) from public.tab_items i
            join public.tabs t on t.id = i.tab_id
            where i.barber_id = b.id and t.status = 'paid'), 0)::int as commission_cents,
  coalesce((select sum(t.tip_cents) from public.tabs t
            where t.barber_id = b.id and t.status = 'paid'), 0)::int as tips_cents,
  coalesce((select sum(p.amount_cents) from public.barber_payouts p
            where p.barber_id = b.id), 0)::int as paid_cents
from public.barbers b;

-- last_visit_at considera também o histórico do site (horários não cancelados que
-- já passaram), para "clientes sumidos" funcionar desde o primeiro dia.
create view public.customer_stats with (security_invoker = true) as
with site as (
  select client_id, regexp_replace(coalesce(client_phone, ''), '\D', '', 'g') as digits, max(starts_at) as last_at
  from public.appointments
  where status not in ('cancelled','no_show') and starts_at < now()
  group by 1, 2
), by_profile as (
  select client_id, max(last_at) last_at from site where client_id is not null group by 1
), by_phone as (
  select digits, max(last_at) last_at from site where client_id is null and length(digits) >= 10 group by 1
), paid as (
  select customer_id, count(*) visits, sum(total_cents - tip_cents) spent, max(closed_at) last_at
  from public.tabs where status = 'paid' group by 1
)
select c.id, c.name, c.phone, c.birthdate, c.notes,
  coalesce(p.visits, 0)::int as visits,
  coalesce(p.spent, 0)::int as spent_cents,
  greatest(p.last_at, bp.last_at, bt.last_at) as last_visit_at
from public.customers c
left join paid p on p.customer_id = c.id
left join by_profile bp on bp.client_id = c.profile_id
left join by_phone bt on bt.digits = c.phone_digits;

-- Funções --------------------------------------------------------------------

create function public.gestao_open_session() returns uuid
language sql stable set search_path = public as
$$ select id from cash_sessions where closed_at is null $$;

create function public.gestao_open_tab(
  p_barber uuid, p_customer uuid default null, p_name text default null, p_appointment uuid default null
) returns uuid language plpgsql set search_path = public as $$
declare
  v_tab uuid; v_customer uuid := p_customer; v_name text := nullif(trim(p_name), '');
  v_barber uuid := p_barber; a appointments; v_digits text;
begin
  if p_appointment is not null then
    select * into a from appointments where id = p_appointment for update;
    if not found then raise exception 'Agendamento não encontrado.'; end if;
    if a.status in ('cancelled','no_show') then raise exception 'Este agendamento foi cancelado.'; end if;
    select id into v_tab from tabs where appointment_id = a.id and status <> 'cancelled';
    if found then return v_tab; end if;
    v_barber := a.barber_id; v_name := a.client_name;
    v_digits := regexp_replace(coalesce(a.client_phone, ''), '\D', '', 'g');
    if a.client_id is not null then
      select id into v_customer from customers where profile_id = a.client_id;
    end if;
    if v_customer is null and length(v_digits) >= 10 then
      select id into v_customer from customers
        where phone_digits = v_digits and (a.client_id is null or profile_id is null)
        order by created_at limit 1;
    end if;
    if v_customer is null and length(trim(a.client_name)) >= 2 then
      insert into customers (profile_id, name, phone)
        values (a.client_id, left(trim(a.client_name), 120), nullif(a.client_phone, '')) returning id into v_customer;
    end if;
  elsif v_customer is not null then
    select name into v_name from customers where id = v_customer;
    if not found then raise exception 'Cliente não encontrado.'; end if;
  end if;

  insert into tabs (barber_id, customer_id, customer_name, appointment_id)
    values (v_barber, v_customer, coalesce(v_name, 'Cliente avulso'), p_appointment) returning id into v_tab;

  if p_appointment is not null then
    insert into tab_items (tab_id, kind, service_id, name, unit_cents, barber_id)
      select v_tab, 'service', s.id, s.name, x.price_cents, v_barber
      from appointment_services x join services s on s.id = x.service_id
      where x.appointment_id = p_appointment;
  end if;
  return v_tab;
end $$;

create function public.gestao_add_item(p_tab uuid, p_kind text, p_ref uuid, p_qty int, p_barber uuid)
returns void language plpgsql set search_path = public as $$
declare v_status text; v_existing uuid; v_name text; v_price int; v_cost int := 0;
begin
  select status into v_status from tabs where id = p_tab for update;
  if v_status is distinct from 'open' then raise exception 'Esta comanda não está aberta.'; end if;
  if p_kind = 'service' then
    select name, price_cents into v_name, v_price from services where id = p_ref and active;
  else
    select name, price_cents, cost_cents into v_name, v_price, v_cost from products where id = p_ref and active;
  end if;
  if v_name is null then raise exception 'Item não encontrado ou inativo.'; end if;
  select id into v_existing from tab_items
    where tab_id = p_tab and barber_id = p_barber and unit_cents = v_price
      and coalesce(service_id, product_id) = p_ref limit 1;
  if v_existing is not null then
    update tab_items set qty = qty + p_qty where id = v_existing;
  else
    insert into tab_items (tab_id, kind, service_id, product_id, name, qty, unit_cents, cost_cents, barber_id)
    values (p_tab, p_kind, case when p_kind = 'service' then p_ref end, case when p_kind = 'product' then p_ref end,
            v_name, p_qty, v_price, v_cost, p_barber);
  end if;
end $$;

create function public.gestao_remove_item(p_item uuid) returns void
language plpgsql set search_path = public as $$
declare v_tab uuid;
begin
  select tab_id into v_tab from tab_items where id = p_item;
  if v_tab is null then return; end if;
  perform 1 from tabs where id = v_tab and status = 'open' for update;
  if not found then raise exception 'Esta comanda não está aberta.'; end if;
  update tab_items set qty = qty - 1 where id = p_item and qty > 1;
  if not found then delete from tab_items where id = p_item; end if;
end $$;

-- Fecha a comanda: confere valores, grava comissão, baixa estoque e conclui
-- o agendamento. A comissão é calculada sobre o valor já com desconto.
create function public.gestao_close_tab(p_tab uuid, p_discount int, p_tip int, p_payments jsonb)
returns void language plpgsql set search_path = public as $$
declare t tabs; v_sub int; v_total int; v_paid int; v_session uuid; v_missing text; r record;
begin
  select * into t from tabs where id = p_tab for update;
  if not found or t.status <> 'open' then raise exception 'Esta comanda não está aberta.'; end if;
  select coalesce(sum(qty * unit_cents), 0) into v_sub from tab_items where tab_id = p_tab;
  if not exists (select 1 from tab_items where tab_id = p_tab) then raise exception 'Adicione pelo menos um item.'; end if;
  if p_discount < 0 or p_discount > v_sub then raise exception 'Desconto maior que o valor da comanda.'; end if;
  if p_tip < 0 then raise exception 'Gorjeta inválida.'; end if;
  v_total := v_sub - p_discount + p_tip;
  select coalesce(sum((x->>'amount')::int), 0) into v_paid from jsonb_array_elements(p_payments) x;
  if v_paid <> v_total then raise exception 'O pagamento não bate com o total da comanda.'; end if;

  select string_agg(distinct b.name, ', ') into v_missing from tab_items i
    join barbers b on b.id = i.barber_id left join barber_commissions c on c.barber_id = b.id
    where i.tab_id = p_tab and c.barber_id is null;
  if v_missing is not null then raise exception 'Defina a comissão de % em Equipe antes de fechar.', v_missing; end if;

  -- Trava o caixa para não fechar no meio do recebimento.
  select id into v_session from cash_sessions where closed_at is null for update;
  if v_session is null and exists (select 1 from jsonb_array_elements(p_payments) x where x->>'method' = 'cash') then
    raise exception 'Abra o caixa para receber em dinheiro.';
  end if;

  update tab_items i set
    commission_pct = case i.kind when 'service' then c.service_pct else c.product_pct end,
    commission_cents = round(
      (i.qty * i.unit_cents)::numeric
      * (case when v_sub = 0 then 0 else (v_sub - p_discount)::numeric / v_sub end)
      * (case i.kind when 'service' then c.service_pct else c.product_pct end) / 100)
  from barber_commissions c where i.tab_id = p_tab and c.barber_id = i.barber_id;

  insert into tab_payments (tab_id, method, amount_cents, session_id)
    select p_tab, x->>'method', (x->>'amount')::int, v_session from jsonb_array_elements(p_payments) x;

  for r in select product_id, sum(qty)::int q from tab_items
           where tab_id = p_tab and kind = 'product' group by 1 order by 1 loop
    update products set stock = stock - r.q where id = r.product_id;
    insert into stock_moves (product_id, qty, reason, tab_id) values (r.product_id, -r.q, 'Venda', p_tab);
  end loop;

  update tabs set status = 'paid', subtotal_cents = v_sub, discount_cents = p_discount,
    tip_cents = p_tip, total_cents = v_total, closed_at = now() where id = p_tab;
  if t.appointment_id is not null then
    update appointments set status = 'completed' where id = t.appointment_id;
  end if;
end $$;

-- Cancela comanda aberta ou estorna uma paga (devolve estoque e comissão).
create function public.gestao_cancel_tab(p_tab uuid) returns void
language plpgsql set search_path = public as $$
declare t tabs; r record;
begin
  select * into t from tabs where id = p_tab for update;
  if not found or t.status = 'cancelled' then raise exception 'Esta comanda já foi cancelada.'; end if;
  if t.status = 'paid' then
    if exists (select 1 from tab_payments p join cash_sessions s on s.id = p.session_id
               where p.tab_id = p_tab and p.method = 'cash' and s.closed_at is not null) then
      raise exception 'O caixa em que esta comanda foi paga já fechou. Registre a devolução como saída no caixa atual.';
    end if;
    for r in select product_id, sum(qty)::int q from tab_items
             where tab_id = p_tab and kind = 'product' group by 1 order by 1 loop
      update products set stock = stock + r.q where id = r.product_id;
      insert into stock_moves (product_id, qty, reason, tab_id) values (r.product_id, r.q, 'Estorno', p_tab);
    end loop;
    if t.appointment_id is not null then
      update appointments set status = 'confirmed' where id = t.appointment_id;
    end if;
  end if;
  update tabs set status = 'cancelled' where id = p_tab;
end $$;

create function public.gestao_cash_expected(p_session uuid) returns int
language sql stable set search_path = public as $$
  select (s.opening_cents
    + coalesce((select sum(p.amount_cents) from tab_payments p join tabs t on t.id = p.tab_id
                where p.session_id = s.id and p.method = 'cash' and t.status = 'paid'), 0)
    + coalesce((select sum(case kind when 'in' then amount_cents else -amount_cents end)
                from cash_moves m where m.session_id = s.id), 0))::int
  from cash_sessions s where s.id = p_session
$$;

create function public.gestao_cash_move(p_kind text, p_amount int, p_reason text) returns void
language plpgsql set search_path = public as $$
declare v_session uuid;
begin
  select id into v_session from cash_sessions where closed_at is null for update;
  if v_session is null then raise exception 'Abra o caixa primeiro.'; end if;
  if p_kind = 'out' and p_amount > gestao_cash_expected(v_session) then
    raise exception 'Não há esse valor em dinheiro no caixa.';
  end if;
  insert into cash_moves (session_id, kind, amount_cents, reason) values (v_session, p_kind, p_amount, p_reason);
end $$;

create function public.gestao_close_cash(p_counted int, p_notes text) returns void
language plpgsql set search_path = public as $$
declare v_session uuid;
begin
  select id into v_session from cash_sessions where closed_at is null for update;
  if v_session is null then raise exception 'Não há caixa aberto.'; end if;
  update cash_sessions set closed_at = now(), counted_cents = p_counted,
    expected_cents = gestao_cash_expected(v_session), notes = nullif(trim(p_notes), '') where id = v_session;
end $$;

create function public.gestao_pay_expense(p_expense uuid, p_method text) returns void
language plpgsql set search_path = public as $$
declare e expenses;
begin
  select * into e from expenses where id = p_expense for update;
  if not found or e.paid_at is not null then raise exception 'Esta conta já foi paga.'; end if;
  if p_method = 'cash' then perform gestao_cash_move('out', e.amount_cents, 'Conta: ' || e.description); end if;
  update expenses set paid_at = (now() at time zone 'America/Sao_Paulo')::date, method = p_method where id = p_expense;
  -- Conta mensal: já deixa a do próximo mês lançada.
  if e.monthly then
    insert into expenses (description, category, amount_cents, due_date, monthly)
    values (e.description, e.category, e.amount_cents, (e.due_date + interval '1 month')::date, true);
  end if;
end $$;

create function public.gestao_payout(p_barber uuid, p_kind text, p_amount int, p_note text, p_cash boolean) returns void
language plpgsql set search_path = public as $$
declare v_name text;
begin
  select name into v_name from barbers where id = p_barber;
  if p_cash then
    perform gestao_cash_move('out', p_amount, (case p_kind when 'advance' then 'Vale: ' else 'Comissão: ' end) || v_name);
  end if;
  insert into barber_payouts (barber_id, kind, amount_cents, note) values (p_barber, p_kind, p_amount, nullif(trim(p_note), ''));
end $$;

create function public.gestao_stock_move(p_product uuid, p_qty int, p_reason text) returns void
language plpgsql set search_path = public as $$
begin
  update products set stock = stock + p_qty where id = p_product;
  if not found then raise exception 'Produto não encontrado.'; end if;
  insert into stock_moves (product_id, qty, reason) values (p_product, p_qty, p_reason);
end $$;

-- Permissões: tudo fechado para anon/authenticated --------------------------
do $$
declare x text;
begin
  foreach x in array array['customers','products','barber_commissions','cash_sessions','cash_moves','tabs',
    'tab_items','tab_payments','expenses','barber_payouts','stock_moves'] loop
    execute format('alter table public.%I enable row level security', x);
    execute format('revoke all on public.%I from anon, authenticated', x);
    execute format('grant all on public.%I to service_role', x);
  end loop;
  foreach x in array array['barber_balances','customer_stats'] loop
    execute format('revoke all on public.%I from anon, authenticated', x);
    execute format('grant select on public.%I to service_role', x);
  end loop;
  for x in select p.oid::regprocedure::text from pg_proc p
           where p.pronamespace = 'public'::regnamespace and p.proname like 'gestao\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', x);
    execute format('grant execute on function %s to service_role', x);
  end loop;
end $$;

-- Carga inicial: clientes que já existem no site -----------------------------
insert into public.customers (profile_id, name, phone, birthdate, created_at)
select id, left(trim(full_name), 120), nullif(phone, ''), birthdate, created_at
from public.profiles
where role = 'client' and length(trim(coalesce(full_name, ''))) >= 2;

insert into public.customers (name, phone, created_at)
select distinct on (d) left(trim(client_name), 120), client_phone, created_at
from (select *, regexp_replace(coalesce(client_phone, ''), '\D', '', 'g') d
      from public.appointments where client_id is null) a
where length(d) >= 10 and length(trim(client_name)) >= 2
  and not exists (select 1 from public.customers c where c.phone_digits = a.d)
order by d, created_at desc;
