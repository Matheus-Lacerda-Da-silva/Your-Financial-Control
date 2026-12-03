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

for (const editar of [false, true]) {
  test(editar ? 'edição de objetivo contra aporte' : 'dois aportes disputam o restante', { timeout: 20_000 }, async () => {
    const usuario = randomUUID()
    const meta = randomUUID()
    const nomeB = `yfc-meta-b-${usuario}`
    const hoje = "(statement_timestamp() at time zone 'America/Sao_Paulo')::date"
    const iniciar = `begin; set local role authenticated; set local request.jwt.claim.sub = '${usuario}';`
    const aportar = `insert into yfc_privado.aportes (meta_id, valor_centavos, data) values ('${meta}', 300, ${hoje});`
    consultar(`insert into auth.users (id) values ('${usuario}');
      insert into yfc_privado.metas (id, usuario_id, nome, objetivo_centavos, reserva_centavos, data_inicio, data_limite)
      values ('${meta}', '${usuario}', 'Meta teste', 1000, 500, ${hoje}, ${hoje} + 30);`)
    const a = abrirSessao(`yfc-meta-a-${usuario}`)
    const b = abrirSessao(nomeB)
    try {
      const mudar = editar ? `update yfc_privado.metas set objetivo_centavos=700 where id='${meta}';` : aportar
      a.processo.stdin.write(`${iniciar} ${mudar} select 'pronta';\n`)
      await aguardar(() => a.saida().includes('pronta'), `A não gravou. ${a.erro()}`)
      b.processo.stdin.end(`\\set VERBOSITY verbose\n${iniciar} ${aportar} commit;\n`)
      await aguardar(() => consultar(`select wait_event from pg_stat_activity where application_name = '${nomeB}'`) === 'advisory',
        'O aporte não aguardou o bloqueio da meta.')
      a.processo.stdin.end('commit;\n')
      assert.equal((await a.terminou)[0], 0, a.erro())
      assert.notEqual((await b.terminou)[0], 0)
      assert.match(b.erro(), /PT409/)
      assert.equal(consultar(`select coalesce(sum(valor_centavos),0) from yfc_privado.aportes where meta_id='${meta}'`), editar ? '0' : '300')
    } finally {
      a.processo.kill()
      b.processo.kill()
      await Promise.allSettled([a.terminou, b.terminou])
      consultar(`delete from yfc_privado.metas where id='${meta}'; delete from auth.users where id='${usuario}';`)
    }
  })
}
