# Banco de Dados

## Persistência e isolamento no MVP 1.0 publicado

O Supabase Development opera no plano Free. As quatro migrations foram aplicadas e validadas. Categorias, transações, metas e aportes persistem no schema `yfc_privado` do PostgreSQL.

A Data API aplica grants ao papel `authenticated` e políticas RLS por proprietário. As chaves estrangeiras preservam a propriedade dos vínculos entre transações e categorias e entre aportes e metas. Os valores monetários são armazenados em centavos inteiros com `bigint`. Persistência financeira e isolamento entre contas foram aprovados nos testes realizados em produção.

O plano Free inclui banco de até 500 MB e pode pausar o projeto após uma semana de inatividade. Consulte [os limites oficiais do Supabase](https://supabase.com/pricing). Use dados fictícios no ambiente público.

## Histórico do modelo e das validações

## Metas e Aportes — Sandbox e Development

A migration `20261203010000` foi aplicada no Sandbox após dry-run e aprovada para o Development (`xafkkoefujdkzgvxkuwu`). No Development, o dry-run indicou somente essa migration. O histórico final contém `20261124000000`, `20261125000000`, `20261203000000` e `20261203010000`.

O verificador SQL passou no Development e a consulta posterior confirmou a reversão das fixtures. O catálogo confirmou RLS ativa, quatro políticas para `authenticated` em Metas, três em Aportes e nenhum acesso efetivo de `anon`. A Data API real bloqueou leitura anônima, gravou e leu uma meta de 12.345 centavos e um aporte de 2.345 centavos, recusou alteração da reserva inicial e confirmou a exclusão individual. A limpeza atingiu somente a conta e os registros sintéticos.

No Sandbox, a Data API real confirmou isolamento entre duas contas, limites, datas, exclusão em cascata e proteção dos campos gerenciados. Hono e o serviço do frontend leram registros persistidos em novo login, recalcularam progresso e planejamento após exclusão de aporte e preservaram o saldo de Transações. Os testes automatizados de navegador e Worker usaram respostas simuladas. Depois, o usuário aprovou a persistência de Metas e Aportes após 13 testes manuais no navegador conectado ao Supabase Development real. As quatro migrations estão aplicadas e validadas nos dois ambientes.

A migration `20261203010000_protege_metas_aportes.sql` habilita CRUD próprio em `metas` e leitura, inserção e exclusão próprias em `aportes`. Os grants de edição de metas abrangem nome, objetivo e prazo. UUID, proprietário, ordem, reserva inicial e início são protegidos conforme a operação. A FK composta preserva a propriedade e propaga a exclusão da meta aos aportes.

Um gatilho usa bloqueio consultivo transacional por meta e lê o estado após adquirir o bloqueio em `READ COMMITTED`. A conferência verifica o objetivo contra reserva mais aportes e verifica as datas contra o início, o prazo e o dia de São Paulo. A implementação usa as tabelas existentes e soma exata em centavos. Os testes SQL locais incluem papéis, cascata, duas inserções concorrentes e edição de objetivo concorrente com inserção.

## Migration de transações aplicada no Sandbox e no Development — 2026-12-03

A Supabase CLI 2.116.0 confirmou o vínculo com o Development (`xafkkoefujdkzgvxkuwu`). O dry-run listou somente `20261203000000_protege_crud_transacoes.sql`. A aplicação foi concluída e o histórico confirmou `20261124000000`, `20261125000000` e `20261203000000`.

O verificador SQL passou no Development com `ROLLBACK`. A consulta posterior confirmou a ausência das contas e categorias usadas como fixtures, RLS ativa, quatro políticas para `authenticated`, grants de CRUD restritos às operações e colunas previstas, campos gerenciados protegidos e acesso anônimo sem privilégios. A Data API real recusou a requisição anônima com `401 / 42501`. Uma conta sintética gravou e leu exatamente 12.345 centavos (`201` e `200`) e recebeu `403 / 42501` ao tentar gravar `usuario_id`. A conta e os dados sintéticos desse teste HTTP foram removidos.

No Sandbox, duas contas confirmaram CRUD pela Data API real, isolamento, bloqueio anônimo, validação monetária e integridade dos vínculos. Hono e o serviço do frontend leram dados persistidos em nova sessão e confirmaram o saldo sintético de R$ 100,00. O teste automatizado no navegador usou respostas simuladas. A validação manual posterior passou nos 13 testes de Transações e Visão geral no navegador com o Supabase Development real.

A versão `20261203000000` preserva o modelo inicial, define o proprietário por `auth.uid()` e habilita CRUD próprio com grants por coluna sob RLS. UUID, proprietário, ordem e timestamp são gerenciados pelo banco. A FK composta mantém o vínculo com categoria do mesmo usuário e tipo.

O gatilho valida os totais diretamente na tabela após inserções e alterações financeiras. Em `READ COMMITTED`, adquire um bloqueio consultivo transacional por usuário e faz a soma em uma instrução separada, com snapshot novo e precisão de `sum(bigint)`. Espera e possível conflito ficam na transação. Exclusão reduz a magnitude dos totais. Escritas que disparam a validação em níveis de isolamento com snapshot fixo são recusadas. O custo é uma soma por lançamento gravado, adequada ao escopo do MVP.

O [verificador de transações](../supabase/tests/verifica_transacoes.sql) exercita os papéis, CRUD, vínculos e limite com fixtures e rollback. O [teste de concorrência](../supabase/tests/verifica_concorrencia_transacoes.mjs) usa `psql` exclusivamente em loopback, na porta `54322` por padrão. Execute com `node --test supabase/tests/verifica_concorrencia_transacoes.mjs` em banco local descartável com as três migrations. As três disputas passaram em PostgreSQL 17.12 local. A sessão B aguardou a sessão A e recebeu `PT409` após o commit de A em receitas, despesas e edição concorrente com inserção.

## Aplicação da migration de categorias no Development — 2026-11-28

A Supabase CLI 2.116.0 aplicou somente `20261125000000` no YFC-Development. O histórico antes da aplicação continha `20261124000000` e, depois, passou a conter as duas versões em ordem. O hash da migration de categorias coincidiu com o validado no YFC-Sandbox. A pré-verificação encontrou zero categorias e zero colisões de normalização.

Os verificadores confirmaram quatro tabelas com RLS ativa, quatro políticas de categorias para `authenticated` e zero divergências de privilégios. Antes da configuração do Development, a Data API retornou `406 PGRST106` para `yfc_privado`. Após a inclusão em **Exposed schemas**, a chamada sem sessão retornou `401 / 42501`, confirmando o bloqueio anônimo. O usuário concluiu a validação no React e conferiu os registros no Supabase.

## Etapa 7.2.3 — Supabase Cloud e migration inicial concluída em 2026-11-24

O ambiente de desenvolvimento é o projeto **YFC-Development**, no Supabase Cloud, região São Paulo (`sa-east-1`). O responsável pelo projeto confirmou manualmente o PostgreSQL 17.12, a inicialização e o vínculo da Supabase CLI 2.116.0, o dry-run, a aplicação da migration `20261124000000_cria_modelo_financeiro.sql` e a sincronização dos históricos local e remoto. Esta revisão conferiu os arquivos locais e registrou as evidências fornecidas.

### Verificações manuais no Cloud

| Verificação | Resultado informado |
| --- | --- |
| Estrutura de `yfc_privado` | Quatro tabelas e quatro sequências de ordenação de cadastro |
| Colunas | 32: aportes 7, categorias 7, metas 9 e transacoes 9 |
| Índices | 14: aportes 3, categorias 4, metas 3 e transacoes 4 |
| Restrições | 4 PRIMARY KEY, 6 FOREIGN KEY, 7 UNIQUE e 10 CHECK explícitos confirmados em `pg_constraint` |
| RLS | Habilitada nas quatro tabelas, com zero políticas |
| Schema privado | `USAGE` e `CREATE` negados a `anon` e `authenticated` |
| Privilégios dos papéis clientes | 56 verificações de tabelas, 32 de colunas e 24 de sequências retornaram `false` |
| Data API | Somente `public` e `graphql_public` em **Exposed schemas** |

- [Migration 20261124000000](../supabase/migrations/20261124000000_cria_modelo_financeiro.sql) cria `yfc_privado` e as quatro tabelas. [Consultas de verificação](../supabase/tests/verifica_modelo_financeiro.sql) inspecionam metadados e permissões após aplicação autorizada.
- As FKs compostas exigem o mesmo usuário e, em transações, o mesmo tipo da categoria. A exclusão de categoria vinculada é bloqueada, a de meta remove os aportes relacionados e a exclusão de usuário com registros depende de uma política explícita de descarte.
- Os centavos são `bigint` com limites do inteiro seguro do JavaScript por valor. Datas de negócio são `date` e ficam entre os anos 0001 e 9999. O prazo de metas tem até 120 competências inclusivas. `criado_em` é `timestamptz` e `ordem_cadastro` é uma identidade separada, estável para ordenação, com lacunas permitidas. Use ordem decrescente nas transações e crescente em categorias e metas. No histórico de aportes, desempate a data por ordem decrescente.
- PKs e restrições de unicidade fornecem os índices de identidade, busca e ordenação por usuário. Os três índices adicionais dão suporte ao vínculo transação–categoria, às consultas por data financeira e ao histórico de aportes por meta.
- No baseline, a RLS começa sem políticas e a migration revoga privilégios de `PUBLIC`, `anon` e `authenticated` no schema, nas tabelas e nas sequências. A revogação dos defaults locais ao schema não cancela defaults globais. Por isso, a migration também revoga explicitamente os privilégios dos objetos criados. O baseline registrado mantinha `yfc_privado` fora de **Exposed schemas**.

## Modelo e permissões de categorias

A [migration de categorias](../supabase/migrations/20261125000000_protege_crud_categorias.sql) complementa o modelo inicial. O Sandbox e o Development registram `20261124000000` e `20261125000000` no histórico e expõem `yfc_privado` na Data API. O [verificador do modelo](../supabase/tests/verifica_modelo_financeiro.sql) e o [verificador de RLS e privilégios](../supabase/tests/verifica_rls_categorias.sql) passaram nos dois ambientes.

- As quatro tabelas continuam em `yfc_privado`. O `config.toml` expõe o schema em ambiente local. A exposição no Supabase Cloud é uma configuração separada.
- `authenticated` recebe `USAGE` no schema e CRUD em categorias próprias. O dono vem de `auth.uid()`. Na criação podem ser enviados nome, tipo e UUID opcional. Na edição, nome e tipo. O banco gera o UUID quando omitido e protege o proprietário, a chave normalizada e os metadados contra gravação direta pelo cliente.
- Um trigger com privilégio do chamador normaliza `nome` e deriva `nome_chave` em NFC, com espaços equivalentes aos do JavaScript e minúsculas usando a collation ICU `pt-BR`. O banco aplica a unicidade por dono, tipo e chave. Eventuais categorias existentes são normalizadas na migration. Se houver conflito, revise os registros antes de tentar novamente.
- Transações, metas e aportes permanecem com RLS ativa, sem políticas ou grants de acesso para o aplicativo. UUIDs, FKs, centavos, constraints e datas civis existentes são preservados. A referência civil para regras novas de “hoje” é `America/Sao_Paulo`.

No Sandbox, duas contas fictícias confirmaram isolamento por proprietário, bloqueio anônimo, proteção das colunas gerenciadas e das demais tabelas, normalização Unicode e unicidade. Os testes com registros sintéticos também confirmaram a FK por proprietário e tipo e o bloqueio de alteração de tipo ou exclusão de categoria vinculada.

A listagem do Hono usa `ordem_cadastro` como cursor crescente. A Data API devolve o cursor como texto para preservar o `bigint` inteiro, e o Hono o usa apenas no filtro da próxima consulta. Uma exclusão entre lotes deixa de deslocar o ponto de início da leitura. O ensaio confirmou que o cursor e o filtro seguinte preservam valores acima de `2^53`. A resposta HTTP contém `id`, `nome` e `tipo`.

## Modelo adicional em memória — Metas (2026-11-12)

No fluxo demonstrativo, `Meta` armazena `id` string, `nome`, `valorObjetivoCentavos`, `valorInicialCentavos`, `dataInicio` e `dataLimite`. `Aporte` armazena `id` string, `metaId`, `valorCentavos` positivo e `data`. `EstadoMetas` contém os dois arrays e erro transitório. Progresso, situação e roteiros são derivados; não são campos persistidos. Reserva inicial não é duplicada como aporte.

Arrays ficam no App, separados do estado de categorias/transações, e são apagados ao recarregar/sair. IDs são aleatórios criptográficos com recusa de colisões no respectivo conjunto. O reducer valida referência ao excluir aporte; excluir meta remove somente seus aportes. Edição preserva o histórico e os campos imutáveis.

Essa seção registra a implementação histórica em memória. O modelo PostgreSQL e o estado da primeira migration estão descritos na Etapa 7.2.3.

Relacionadas: [[00 - Visão Geral]], [[01 - Arquitetura]], [[03 - Regras Financeiras]], [[04 - Roadmap]].

## Modelo existente em memória

O tipo armazenado é `TransacaoRegistrada`, um contrato TypeScript, não uma tabela ou esquema de banco. Evidência: `frontend/src/types/transacao.ts`.

| Campo | Tipo confirmado | Uso |
| --- | --- | --- |
| `id` | `number` | Criado por `Date.now()` em `Painel.tsx` |
| `descricao` | `string` | Texto informado no formulário |
| `tipo` | `'receita'` ou `'despesa'` | Seleção da natureza do lançamento |
| `valorCentavos` | `number` inteiro seguro | Receita positiva e despesa negativa, em centavos; limites e sinal validados pelas operações |
| `categoriaId` | `string` | Referência ao UUID do catálogo, validada pelo reducer |
| `data` | `string` | Input de data; formato esperado `YYYY-MM-DD` |

`Categoria` contém `id: string`, `nome: string` normalizado e `tipo: 'receita' | 'despesa'`. O PostgreSQL gera o UUID, normaliza o nome e garante unicidade por proprietário e tipo, ignorando diferenças de caixa e preservando acentos. A aba deriva a contagem de vínculos dos lançamentos em memória.

`Painel.tsx` coordena o catálogo retornado pela API e as transações locais com `reduzirEstadoFinanceiro`. A criação insere uma transação no início, a edição substitui pelo ID e a exclusão filtra pelo ID. As operações monetárias existentes são reutilizadas. `selecionarTransacoes` deriva o nome e sinaliza um vínculo indisponível sem retirar o lançamento dos totais. IDs numéricos de lançamentos ainda usam `Date.now()`. A FK do PostgreSQL só alcança as transações gravadas no banco.

## Persistência e ciclo de vida

- Categorias são persistidas no PostgreSQL por conta. O React recarrega o catálogo da conta ativa ao entrar ou atualizar a página. Uma conta sem registros recebe um catálogo vazio.
- Transações, metas e aportes ficam em memória e são descartados ao sair, trocar de conta ou recarregar. O SDK do Supabase gerencia a sessão.
- Tema: `localStorage`, chave `yfc-tema`, com valores `light`/`dark` e tratamento de indisponibilidade (`frontend/src/theme/TemaProvider.tsx`). Não é um banco financeiro.
- Cadastro de usuário usa Supabase Auth, com confirmação por e-mail quando habilitada.

## Decisões pendentes

A política de retenção/exclusão e os testes de backup e restauração seguem pendentes. Consulte [[03 - Regras Financeiras]].
