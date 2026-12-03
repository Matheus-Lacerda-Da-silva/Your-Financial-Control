-- Execute em banco de teste. As fixtures são revertidas.
begin;

insert into auth.users (id) values
  ('93000000-0000-0000-0000-000000000001'),
  ('93000000-0000-0000-0000-000000000002');

set local role authenticated;
set local request.jwt.claim.sub = '93000000-0000-0000-0000-000000000001';

do $$
declare
  meta uuid;
  aporte uuid;
  hoje date := (statement_timestamp() at time zone 'America/Sao_Paulo')::date;
begin
  insert into yfc_privado.metas (nome, objetivo_centavos, reserva_centavos, data_inicio, data_limite)
    values ('Meta A', 10000, 2000, hoje - 5, hoje + 30) returning id into strict meta;
  insert into yfc_privado.aportes (meta_id, valor_centavos, data)
    values (meta, 5000, hoje) returning id into strict aporte;

  begin
    insert into yfc_privado.aportes (meta_id, valor_centavos, data) values (meta, 3001, hoje);
    raise exception 'Aporte acima do restante foi aceito';
  exception when sqlstate 'PT409' then null;
  end;
  begin
    insert into yfc_privado.aportes (meta_id, valor_centavos, data) values (meta, 1, hoje + 1);
    raise exception 'Aporte futuro foi aceito';
  exception when sqlstate 'PT409' then null;
  end;
  begin
    update yfc_privado.metas set objetivo_centavos = 6999 where id = meta;
    raise exception 'Objetivo menor que o acumulado foi aceito';
  exception when sqlstate 'PT409' then null;
  end;
  begin
    update yfc_privado.metas set reserva_centavos = 1 where id = meta;
    raise exception 'Alteração de reserva foi aceita';
  exception when insufficient_privilege then null;
  end;
  begin
    update yfc_privado.metas set data_limite = hoje - 1 where id = meta;
    raise exception 'Prazo passado foi aceito';
  exception when sqlstate 'PT409' then null;
  end;

  perform set_config('request.jwt.claim.sub', '93000000-0000-0000-0000-000000000002', true);
  if exists (select 1 from yfc_privado.metas where id = meta)
    or exists (select 1 from yfc_privado.aportes where id = aporte) then
    raise exception 'Conta B leu dados de A';
  end if;
  delete from yfc_privado.metas where id = meta;
  if found then raise exception 'Conta B excluiu meta de A'; end if;
  begin
    insert into yfc_privado.aportes (meta_id, valor_centavos, data) values (meta, 1, hoje);
    raise exception 'Aporte em meta alheia foi aceito';
  exception when foreign_key_violation then null;
  end;

  perform set_config('request.jwt.claim.sub', '93000000-0000-0000-0000-000000000001', true);
  delete from yfc_privado.aportes where id = aporte;
  if not found then raise exception 'Exclusão individual falhou'; end if;
  insert into yfc_privado.aportes (meta_id, valor_centavos, data) values (meta, 8000, hoje);
  delete from yfc_privado.metas where id = meta;
  if exists (select 1 from yfc_privado.aportes where meta_id = meta) then
    raise exception 'Exclusão em cascata falhou';
  end if;
end;
$$;

set local role anon;
do $$
begin
  perform id from yfc_privado.metas;
  raise exception 'Leitura anônima foi aceita';
exception when insufficient_privilege then null;
end;
$$;

rollback;
