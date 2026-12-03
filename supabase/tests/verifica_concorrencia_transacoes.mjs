import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { setTimeout } from 'node:timers/promises'
import { test } from 'node:test'

const psql = process.env.YFC_TEST_PSQL ?? 'psql'
const argumentos = ['-XAtq', '-v', 'ON_ERROR_STOP=1', '-h', '127.0.0.1',
  '-p', process.env.YFC_TEST_PGPORT ?? '54322', '-U', 'postgres', '-d', 'postgres']
const ambiente = { ...process.env, PGCLIENTENCODING: 'UTF8' }
const consultar = sql => execFileSync(psql, argumentos, { env: ambiente, input: sql, encoding: 'utf8' }).trim()

function abrirSessao(nome) {
  const processo = spawn(psql, argumentos, {
    env: { ...ambiente, PGAPPNAME: nome },
    stdio: ['pipe', 'pipe', 'pipe'],
  })
  const terminou = once(processo, 'close')
  let saida = ''
  let erro = ''
  processo.stdout.on('data', trecho => { saida += trecho })
  processo.stderr.on('data', trecho => { erro += trecho })
  processo.stdin.on('error', () => {})
  return { processo, terminou, saida: () => saida, erro: () => erro }
}

async function aguardar(condicao, mensagem) {
  for (let tentativa = 0; tentativa < 80; tentativa++) {
    if (condicao()) return
    await setTimeout(75)
  }
  assert.fail(mensagem)
}

for (const { tipo, sinal, editar } of [
  { tipo: 'receita', sinal: 1, editar: false },
  { tipo: 'despesa', sinal: -1, editar: false },
  { tipo: 'receita', sinal: 1, editar: true },
]) {
  test(`limite concorrente de ${tipo} (${editar ? 'edição' : 'inserção'} contra inserção)`, { timeout: 20_000 }, async () => {
    const usuario = randomUUID()
    const categoria = randomUUID()
    const nomeB = `yfc-b-${usuario}`
    const iniciar = `begin; set local role authenticated; set local request.jwt.claim.sub = '${usuario}';`
    const inserir = (descricao, valor) => `insert into yfc_privado.transacoes (categoria_id, tipo, descricao, valor_centavos, data)
      values ('${categoria}', '${tipo}', '${descricao}', ${valor}, '2026-12-03');`
    consultar(`begin;
      insert into auth.users (id) values ('${usuario}');
      set local role authenticated; set local request.jwt.claim.sub = '${usuario}';
      insert into yfc_privado.categorias (id, nome, tipo) values ('${categoria}', 'Concorrência', '${tipo}');
      ${inserir('Base', sinal * 9007199254740990)}
      commit;`)
    const a = abrirSessao(`yfc-a-${usuario}`)
    const b = abrirSessao(nomeB)
    try {
      const mudar = editar
        ? 'update yfc_privado.transacoes set valor_centavos = 9007199254740991 where descricao = \'Base\';'
        : inserir('Último centavo A', sinal)
      a.processo.stdin.write(`${iniciar} ${mudar} select 'pronta';\n`)
      await aguardar(() => a.saida().includes('pronta'), `A não gravou. ${a.erro()}`)
      b.processo.stdin.end(`\\set VERBOSITY verbose\n${iniciar} ${inserir('Último centavo B', sinal)} commit;\n`)
      await aguardar(() => consultar(`select wait_event from pg_stat_activity where application_name = '${nomeB}'`) === 'advisory',
        'B não aguardou o bloqueio por conta.')
      a.processo.stdin.end('commit;\n')
      assert.equal((await a.terminou)[0], 0, a.erro())
      assert.notEqual((await b.terminou)[0], 0)
      assert.match(b.erro(), /PT409/)
      assert.equal(consultar(`select abs(sum(valor_centavos)) from yfc_privado.transacoes where usuario_id = '${usuario}'`),
        '9007199254740991')
    } finally {
      a.processo.kill()
      b.processo.kill()
      await Promise.allSettled([a.terminou, b.terminou])
      consultar(`begin;
        delete from yfc_privado.transacoes where usuario_id = '${usuario}';
        delete from yfc_privado.categorias where usuario_id = '${usuario}';
        delete from auth.users where id = '${usuario}';
        commit;`)
    }
  })
}
