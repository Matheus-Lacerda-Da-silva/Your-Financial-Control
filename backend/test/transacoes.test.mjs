import assert from 'node:assert/strict'
import { test } from 'node:test'
import { criarApp } from '../src/app.ts'

const config = {
  SUPABASE_URL: 'https://projeto.example',
  SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_ficticia',
  FRONTEND_ORIGINS: 'https://frontend.example',
}
const rota = '/api/v1/transacoes'
const id = '10000000-0000-0000-0000-000000000001'
const categoriaId = '10000000-0000-0000-0000-000000000002'
const campos = { descricao: 'Receita de teste', tipo: 'receita', categoriaId, valorCentavos: Number.MAX_SAFE_INTEGER, data: '2024-02-29' }

function simularSupabase(responder) {
  return criarApp(async (url, opcoes) => {
    const caminho = new URL(url)
    const headers = new Headers(opcoes.headers)
    const token = headers.get('Authorization')
    assert.equal(headers.get('apikey'), config.SUPABASE_PUBLISHABLE_KEY)
    if (caminho.pathname === '/auth/v1/user') return Response.json({ id: token })
    assert.equal(caminho.pathname, '/rest/v1/transacoes')
    assert.equal(headers.get(opcoes.method === 'GET' ? 'Accept-Profile' : 'Content-Profile'), 'yfc_privado')
    return responder(opcoes.method, token, caminho.searchParams, opcoes.body && JSON.parse(opcoes.body))
  })
}

function requisitar(app, method, { conta = 'a', alvo = '', corpo } = {}) {
  return app.request(rota + alvo, {
    method,
    headers: { Authorization: `Bearer token-${conta}`, 'Content-Type': 'application/json' },
    body: typeof corpo === 'string' ? corpo : JSON.stringify(corpo),
  }, config)
}

test('CRUD preserva centavos no limite, usa JWT por conta e pagina pelo cursor textual', async () => {
  let linha
  const app = simularSupabase((metodo, token, params, corpo) => {
    if (token !== 'Bearer token-a') return Response.json([])
    if (metodo === 'POST') {
      assert.equal(corpo.valor_centavos, Number.MAX_SAFE_INTEGER)
      assert.equal(corpo.categoria_id, categoriaId)
      assert.equal('usuario_id' in corpo || 'id' in corpo, false)
      linha = { id, ...corpo }
      return Response.json(linha, { status: 201 })
    }
    if (metodo === 'GET') {
      assert.equal(params.get('order'), 'ordem_cadastro.desc')
      assert.match(params.get('select'), /ordem_cadastro::text/)
      if (!linha) return Response.json([])
      if (!params.has('ordem_cadastro')) return Response.json([{ ...linha, ordem_cadastro: '9007199254740995' }])
      assert.equal(params.get('ordem_cadastro'), 'lt.9007199254740995')
      return Response.json([])
    }
    assert.equal(params.get('id'), `eq.${id}`)
    if (metodo === 'PATCH') {
      linha = { ...linha, ...corpo }
      return Response.json([linha])
    }
    linha = undefined
    return Response.json([{ id }])
  })
  const criada = await requisitar(app, 'POST', { corpo: campos })
  assert.equal(criada.status, 201)
  assert.deepEqual(await criada.json(), { id, ...campos })
  assert.deepEqual(await (await requisitar(app, 'GET')).json(), { transacoes: [{ id, ...campos }] })
  assert.deepEqual(await (await requisitar(app, 'GET', { conta: 'b' })).json(), { transacoes: [] })
  assert.equal((await requisitar(app, 'PATCH', { conta: 'b', alvo: '/' + id, corpo: { descricao: 'Alheia' } })).status, 404)
  assert.equal((await requisitar(app, 'DELETE', { conta: 'b', alvo: '/' + id })).status, 404)
  const editada = await requisitar(app, 'PATCH', { alvo: '/' + id, corpo: { descricao: 'Editada' } })
  assert.deepEqual(await editada.json(), { id, ...campos, descricao: 'Editada' })
  assert.equal((await requisitar(app, 'DELETE', { alvo: '/' + id })).status, 204)
  assert.deepEqual(await (await requisitar(app, 'GET')).json(), { transacoes: [] })
})

test('bloqueia acesso anônimo, campos administrados e valores ou datas inválidos', async () => {
  const app = simularSupabase(() => assert.fail('A Data API não deveria ser chamada'))
  for (const [method, alvo] of [['GET', ''], ['POST', ''], ['PATCH', '/' + id], ['DELETE', '/' + id]]) {
    assert.equal((await app.request(rota + alvo, { method }, config)).status, 401)
  }
  const fracionario = JSON.stringify(campos).replace('9007199254740991', '9007199254740991.1')
  for (const corpo of [fracionario, ...[0, -1, 1.5, 2 ** 53, '100'].map(valorCentavos => ({ ...campos, valorCentavos })),
    { ...campos, usuario_id: id }, { ...campos, id }, { ...campos, data: '2023-02-29' }]) {
    assert.equal((await requisitar(app, 'POST', { corpo })).status, 400)
  }
})

test('mapeia violações de vínculo e de total sem retransmitir detalhes do banco', async () => {
  for (const [codigo, esperado] of [['23503', 'VINCULO_INVALIDO'], ['PT409', 'LIMITE_FINANCEIRO']]) {
    const app = simularSupabase(() => Response.json({ code: codigo, message: 'detalhe interno' }, { status: 409 }))
    const resposta = await requisitar(app, 'POST', { corpo: campos })
    assert.equal(resposta.status, 409)
    assert.equal((await resposta.json()).erro.codigo, esperado)
  }
})
