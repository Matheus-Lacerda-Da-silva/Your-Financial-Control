begin;

alter table yfc_privado.metas alter column usuario_id set default auth.uid();
alter table yfc_privado.aportes alter column usuario_id set default auth.uid();

-- O ALTER mantém as tabelas bloqueadas durante a conferência e a liberação da escrita.
do $$
begin
  if exists (
    select 1
    from yfc_privado.metas m
    join yfc_privado.aportes a on a.usuario_id = m.usuario_id and a.meta_id = m.id
    group by m.id
    having sum(a.valor_centavos) + m.reserva_centavos > m.objetivo_centavos
       or min(a.data) < m.data_inicio
       or max(a.data) > least(m.data_limite, (statement_timestamp() at time zone 'America/Sao_Paulo')::date)
  ) then
    raise exception 'Há metas com aportes fora dos limites.';
  end if;
end;
$$;

create function yfc_privado.validar_meta_aportes()
returns trigger
language plpgsql volatile security invoker
set search_path = pg_catalog
as $$
declare
  alvo uuid;
  meta yfc_privado.metas%rowtype;
  hoje date := (statement_timestamp() at time zone 'America/Sao_Paulo')::date;
begin
  if current_setting('transaction_isolation') <> 'read committed' then
    raise exception using errcode = '0A000', message = 'Gravações exigem READ COMMITTED.';
  end if;
  if tg_table_name = 'metas' then alvo := new.id;
  else alvo := new.meta_id;
  end if;

  -- A leitura VOLATILE usa um snapshot novo após adquirir o lock da meta.
  perform pg_advisory_xact_lock(hashtextextended('yfc:meta:' || alvo::text, 0));
  select id, usuario_id, objetivo_centavos, reserva_centavos, data_inicio, data_limite
  into meta.id, meta.usuario_id, meta.objetivo_centavos, meta.reserva_centavos, meta.data_inicio, meta.data_limite
  from yfc_privado.metas where id = alvo and usuario_id = new.usuario_id;
  if not found then
    raise exception using errcode = '23503', message = 'Meta não encontrada.';
  end if;

  if tg_table_name = 'metas' and meta.data_limite < hoje then
    raise exception using errcode = 'PT409', message = 'O prazo da meta deve ser hoje ou uma data futura.';
  end if;

  if exists (
    select 1 from yfc_privado.aportes
    where usuario_id = meta.usuario_id and meta_id = alvo
    having coalesce(sum(valor_centavos), 0) + meta.reserva_centavos > meta.objetivo_centavos
       or min(data) < meta.data_inicio or max(data) > least(meta.data_limite, hoje)
  ) then
    raise exception using errcode = 'PT409', message = 'O valor ou a data conflita com o objetivo, o período ou os aportes da meta.';
  end if;
  return null;
end;
$$;

revoke all on function yfc_privado.validar_meta_aportes() from public, anon, authenticated;

create trigger metas_validar_aportes after insert or update on yfc_privado.metas
for each row execute function yfc_privado.validar_meta_aportes();
create trigger aportes_validar_meta after insert or update on yfc_privado.aportes
for each row execute function yfc_privado.validar_meta_aportes();

-- Exclusões de aportes só reduzem o acumulado. A FK existente propaga a exclusão da meta.
create policy metas_select_proprio on yfc_privado.metas
for select to authenticated using ((select auth.uid()) = usuario_id);
create policy metas_insert_proprio on yfc_privado.metas
for insert to authenticated with check ((select auth.uid()) = usuario_id);
create policy metas_update_proprio on yfc_privado.metas
for update to authenticated using ((select auth.uid()) = usuario_id) with check ((select auth.uid()) = usuario_id);
create policy metas_delete_proprio on yfc_privado.metas
for delete to authenticated using ((select auth.uid()) = usuario_id);
create policy aportes_select_proprio on yfc_privado.aportes
for select to authenticated using ((select auth.uid()) = usuario_id);
create policy aportes_insert_proprio on yfc_privado.aportes
for insert to authenticated with check ((select auth.uid()) = usuario_id);
create policy aportes_delete_proprio on yfc_privado.aportes
for delete to authenticated using ((select auth.uid()) = usuario_id);

grant select (id, usuario_id, ordem_cadastro, nome, objetivo_centavos, reserva_centavos, data_inicio, data_limite),
  insert (nome, objetivo_centavos, reserva_centavos, data_inicio, data_limite),
  update (nome, objetivo_centavos, data_limite), delete on yfc_privado.metas to authenticated;
grant select (id, usuario_id, ordem_cadastro, meta_id, valor_centavos, data),
  insert (meta_id, valor_centavos, data), delete on yfc_privado.aportes to authenticated;

commit;
