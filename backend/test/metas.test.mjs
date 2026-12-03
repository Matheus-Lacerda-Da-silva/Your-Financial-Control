import assert from 'node:assert/strict'
import { test } from 'node:test'
import { criarApp } from '../src/app.ts'

const id = '20000000-0000-0000-0000-000000000001'
const aporteId = '20000000-0000-0000-0000-000000000002'
const rota = '/api/v1/metas'
const config = { SUPABASE_URL: 'https://projeto.example', SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_ficticia' }
const campos = { nome: 'Meta', valorObjetivoCentavos: 1000, valorInicialCentavos: 100, dataInicio: '2026-12-03', dataLimite: '2027-04-30' }
const metaDb = { id, nome: 'Meta', objetivo_centavos: 1000, reserva_centavos: 100, data_inicio: '2026-12-03', data_limite: '2027-04-30' }
const aporteDb = { id: aporteId, meta_id: id, valor_centavos: 200, data: '2026-12-03' }

function enviar(app, method, caminho = '', campos, conta = 'a') {
  return app.request(rota + caminho, {
    method,
    headers: { 'Content-Type': 'application/json', ...(conta && { Authorization: 'Bearer token-' + conta }) },
    body: typeof campos === 'string' ? campos : JSON.stringify(campos),
  }, config)
}

function simular(responder) {
  return criarApp(async (url, opcoes) => {
    const caminho = new URL(url)
    const headers = new Headers(opcoes.headers)
    const token = headers.get('Authorization')
    assert.equal(headers.get('apikey'), config.SUPABASE_PUBLISHABLE_KEY)
    if (caminho.pathname === '/auth/v1/user') return Response.json({ id: token })
    assert.equal(headers.get(opcoes.method === 'GET' ? 'Accept-Profile' : 'Content-Profile'), 'yfc_privado')
    return responder(caminho, opcoes.method, opcoes.body && JSON.parse(opcoes.body), token)
  })
}

test('repassa JWT, grava meta e aporte, lê estado persistido e exclui aporte e meta', async () => {
  let meta = null
  let aporte = null
  const app = simular((url, metodo, corpo, token) => {
    const aportes = url.pathname.endsWith('/aportes')
    const atual = aportes ? aporte : meta
    if (token === 'Bearer token-b') return Response.json([])
    assert.equal(token, 'Bearer token-a')
    if (metodo === 'GET') {
      if (url.searchParams.get('select') === 'id') return Response.json(meta ? [{ id }] : [])
      assert.match(url.searchParams.get('select'), /ordem_cadastro::text/)
      return Response.json(atual && !url.searchParams.has('ordem_cadastro') ? [{ ...atual, ordem_cadastro: '9007199254740993' }] : [])
    }
    if (metodo === 'POST') {
      if (aportes) {
        assert.deepEqual(corpo, { meta_id: id, valor_centavos: 200, data: '2026-12-03' })
        aporte = aporteDb
      } else {
        const { id: _id, ...esperado } = metaDb
        assert.deepEqual(corpo, esperado)
        meta = metaDb
      }
      return Response.json(aportes ? aporte : meta, { status: 201 })
    }
    if (metodo === 'PATCH') {
      meta = { ...meta, ...corpo }
      return Response.json([meta])
    }
    if (aportes) {
      assert.equal(url.searchParams.get('meta_id'), 'eq.' + id)
      aporte = null
    } else meta = null
    return Response.json([{ id: aportes ? aporteId : id }])
  })
  assert.equal((await enviar(app, 'POST', '', campos)).status, 201)
  assert.equal((await enviar(app, 'POST', '/' + id + '/aportes', { valorCentavos: 200, data: '2026-12-03' })).status, 201)
  assert.equal((await enviar(app, 'GET', '/' + id + '/aportes')).status, 200)
  assert.equal((await enviar(app, 'PATCH', '/' + id, { nome: 'Editada' })).status, 200)
  const leitura = await (await enviar(app, 'GET')).json()
  assert.equal(leitura.metas[0].nome, 'Editada')
  assert.equal(leitura.aportes[0].valorCentavos, 200)
  assert.deepEqual(await (await enviar(app, 'GET', '', undefined, 'b')).json(), { metas: [], aportes: [] })
  assert.equal((await enviar(app, 'GET', '/' + id + '/aportes', undefined, 'b')).status, 404)
  assert.equal((await enviar(app, 'DELETE', '/' + id + '/aportes/' + aporteId)).status, 204)
  assert.equal((await enviar(app, 'DELETE', '/' + id)).status, 204)
})

test('recusa anônimo, campos gerenciados e frações antes de consultar a Data API', async () => {
  const app = simular(() => assert.fail('Data API não deveria receber a operação'))
  assert.equal((await enviar(app, 'GET', '', undefined, '')).status, 401)
  assert.equal((await enviar(app, 'POST', '', { ...campos, id })).status, 400)
  assert.equal((await enviar(app, 'PATCH', '/' + id, { valorInicialCentavos: 1 })).status, 400)
  const fracionario = JSON.stringify({ ...campos, valorObjetivoCentavos: Number.MAX_SAFE_INTEGER }).replace('9007199254740991', '9007199254740991.1')
  assert.equal((await enviar(app, 'POST', '', fracionario)).status, 400)
})

test('mapeia violação de objetivo para conflito e vínculo alheio para não encontrado', async () => {
  for (const [code, esperado] of [['PT409', 409], ['23503', 404]]) {
    const app = simular(() => Response.json({ code }, { status: 409 }))
    assert.equal((await enviar(app, 'POST', '/' + id + '/aportes', { valorCentavos: 200, data: '2026-12-03' })).status, esperado)
  }
})
