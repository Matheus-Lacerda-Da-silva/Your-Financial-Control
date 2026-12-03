-- Execute com um papel administrativo em banco de teste. Todas as fixtures sofrem rollback.
begin;

insert into auth.users (id) values
  ('91000000-0000-0000-0000-000000000001'),
  ('91000000-0000-0000-0000-000000000002');

set local role authenticated;
set local request.jwt.claim.sub = '91000000-0000-0000-0000-000000000002';
insert into yfc_privado.categorias (id, nome, tipo)
values ('92000000-0000-0000-0000-000000000002', 'Categoria B', 'receita');

set local request.jwt.claim.sub = '91000000-0000-0000-0000-000000000001';
insert into yfc_privado.categorias (id, nome, tipo) values
  ('92000000-0000-0000-0000-000000000001', 'Categoria A', 'receita'),
  ('92000000-0000-0000-0000-000000000003', 'Despesa A', 'despesa');

do $$
declare
  lancamento uuid;
  afetadas integer;
begin
  insert into yfc_privado.transacoes (categoria_id, tipo, descricao, valor_centavos, data)
  values ('92000000-0000-0000-0000-000000000001', 'receita', 'Teste A', 9007199254740991, '2024-02-29')
  returning id into strict lancamento;

  begin
    update yfc_privado.transacoes set usuario_id = auth.uid() where id = lancamento;
    raise exception 'Alteração de proprietário foi aceita';
  exception when insufficient_privilege then null;
  end;
  begin
    update yfc_privado.transacoes set categoria_id = '92000000-0000-0000-0000-000000000002' where id = lancamento;
    raise exception 'Categoria alheia foi aceita';
  exception when foreign_key_violation then null;
  end;
  begin
    update yfc_privado.transacoes set categoria_id = '92000000-0000-0000-0000-000000000003' where id = lancamento;
    raise exception 'Categoria de outro tipo foi aceita';
  exception when foreign_key_violation then null;
  end;
  begin
    delete from yfc_privado.categorias where id = '92000000-0000-0000-0000-000000000001';
    raise exception 'Categoria vinculada foi excluída';
  exception when foreign_key_violation then null;
  end;
  begin
    insert into yfc_privado.transacoes (categoria_id, tipo, descricao, valor_centavos, data)
    values ('92000000-0000-0000-0000-000000000001', 'receita', 'Excedente', 1, '2024-02-29');
    raise exception 'Limite acumulado foi excedido';
  exception when sqlstate 'PT409' then null;
  end;
  begin
    update yfc_privado.transacoes set valor_centavos = 0 where id = lancamento;
    raise exception 'Valor zero foi aceito';
  exception when check_violation then null;
  end;

  perform set_config('request.jwt.claim.sub', '91000000-0000-0000-0000-000000000002', true);
  if exists (select 1 from yfc_privado.transacoes where id = lancamento) then
    raise exception 'Conta B leu transação de A';
  end if;
  update yfc_privado.transacoes set descricao = 'Alheia' where id = lancamento;
  get diagnostics afetadas = row_count;
  if afetadas <> 0 then raise exception 'Conta B editou transação de A'; end if;
  delete from yfc_privado.transacoes where id = lancamento;
  get diagnostics afetadas = row_count;
  if afetadas <> 0 then raise exception 'Conta B excluiu transação de A'; end if;

  perform set_config('request.jwt.claim.sub', '91000000-0000-0000-0000-000000000001', true);
  update yfc_privado.transacoes
  set categoria_id = '92000000-0000-0000-0000-000000000003', tipo = 'despesa', valor_centavos = -9007199254740991
  where id = lancamento;
  insert into yfc_privado.transacoes (categoria_id, tipo, descricao, valor_centavos, data)
  values ('92000000-0000-0000-0000-000000000001', 'receita', 'Receita após reclassificação', 1, '2024-02-29');
  delete from yfc_privado.transacoes where id = lancamento;
  if (select count(*) from yfc_privado.transacoes) <> 1 then
    raise exception 'CRUD não preservou os lançamentos esperados';
  end if;
end;
$$;

set local role anon;
do $$
begin
  perform id from yfc_privado.transacoes;
  raise exception 'Acesso anônimo foi aceito';
exception when insufficient_privilege then null;
end;
$$;

rollback;
