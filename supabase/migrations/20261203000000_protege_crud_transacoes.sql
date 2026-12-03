begin;

alter table yfc_privado.transacoes alter column usuario_id set default auth.uid();

-- O ALTER mantém o bloqueio da tabela até o fim da migration.
do $$
begin
  if exists (
    select 1 from yfc_privado.transacoes
    group by usuario_id, tipo
    having abs(sum(valor_centavos)) > 9007199254740991
  ) then
    raise exception 'Há totais de transações fora da faixa suportada.';
  end if;
end;
$$;

create function yfc_privado.validar_totais_transacoes()
returns trigger
language plpgsql volatile security invoker
set search_path = pg_catalog
as $$
begin
  -- Em READ COMMITTED a consulta VOLATILE obtém seu snapshot depois do lock.
  if current_setting('transaction_isolation') <> 'read committed' then
    raise exception using errcode = '0A000', message = 'Gravações exigem READ COMMITTED.';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('yfc:transacoes:' || new.usuario_id::text, 0));
  if exists (
    select 1 from yfc_privado.transacoes
    where usuario_id = new.usuario_id
    group by tipo
    having abs(sum(valor_centavos)) > 9007199254740991
  ) then
    raise exception using errcode = 'PT409',
      message = 'O total de receitas ou despesas excede o limite suportado.';
  end if;
  return null;
end;
$$;

revoke all on function yfc_privado.validar_totais_transacoes() from public, anon, authenticated;

-- AFTER vê o resultado da instrução inteira. Exclusão só reduz a magnitude.
create trigger transacoes_validar_totais
after insert or update of valor_centavos, tipo, usuario_id on yfc_privado.transacoes
for each row execute function yfc_privado.validar_totais_transacoes();

create policy transacoes_select_proprio on yfc_privado.transacoes
for select to authenticated using ((select auth.uid()) = usuario_id);
create policy transacoes_insert_proprio on yfc_privado.transacoes
for insert to authenticated with check ((select auth.uid()) = usuario_id);
create policy transacoes_update_proprio on yfc_privado.transacoes
for update to authenticated using ((select auth.uid()) = usuario_id)
with check ((select auth.uid()) = usuario_id);
create policy transacoes_delete_proprio on yfc_privado.transacoes
for delete to authenticated using ((select auth.uid()) = usuario_id);

grant select (id, descricao, tipo, categoria_id, valor_centavos, data, ordem_cadastro, usuario_id),
  delete on yfc_privado.transacoes to authenticated;
grant insert (descricao, tipo, categoria_id, valor_centavos, data),
  update (descricao, tipo, categoria_id, valor_centavos, data)
  on yfc_privado.transacoes to authenticated;

commit;
