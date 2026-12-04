# Arquitetura

## Arquitetura publicada do MVP 1.0

- O [frontend oficial](https://yourfinancialcontrol.pages.dev) no Cloudflare Pages serve o build estático da SPA React via Direct Upload. A [API Hono](https://yfc-api.yfc-t9a.workers.dev) está no Cloudflare Workers Free. O [health check](https://yfc-api.yfc-t9a.workers.dev/health) é público e independente do Supabase.
- O navegador usa Supabase Auth por HTTPS para cadastro, login e sessão. O Hono valida o Bearer com `auth.getUser` e encaminha o JWT do usuário à Data API. O papel `authenticated`, os grants e a RLS do PostgreSQL delimitam o acesso. O Supabase Development usa o plano Free.
- O CORS permite `https://yourfinancialcontrol.pages.dev`, `https://yfc-t9a.pages.dev` e `http://localhost:5173`. O endereço anterior permanece ativo por compatibilidade. No Supabase Auth, a **Site URL** é `https://yourfinancialcontrol.pages.dev` e os três redirecionamentos cadastrados são `https://yourfinancialcontrol.pages.dev/acesso`, `https://yfc-t9a.pages.dev/acesso` e `http://localhost:5173/acesso`.
- O provedor Email está habilitado e a confirmação obrigatória foi desativada temporariamente. A propriedade do e-mail informado no cadastro não é verificada. Use dados fictícios na demonstração pública.
- A publicação e a validação em produção foram aprovadas. O diagrama da arquitetura está no [README](../README.md).

## Histórico da arquitetura

Metas e Aportes reutilizam Hono, JWT e Data API. A listagem de metas reúne os aportes da conta em lotes para alimentar Metas e Visão geral. As operações recarregam o estado após a confirmação, e a renovação mantém os dados da conta até a nova leitura. Metas e aportes têm estado separado de transações e saldo.

## Arquitetura aprovada para o MVP

Transações reutiliza o middleware de identidade e o cliente Supabase por requisição. O Hono percorre o histórico em lotes decrescentes por ordem de cadastro, com cursor textual interno para preservar o bigint. O frontend recebe centavos seguros como números, mantém a última lista da conta durante a renovação e recarrega após operações confirmadas ou incertas. A mesma lista alimenta histórico, Visão geral e vínculos de categorias.

O frontend React, TypeScript, Vite e Material UI será publicado no Cloudflare Pages. A API REST Hono em TypeScript usa Node.js localmente e Cloudflare Workers na publicação.

O backend valida o JWT das rotas protegidas com `auth.getUser(token)` por HTTPS, usando `@supabase/supabase-js` e a chave publicável. Cada requisição guarda o ID autenticado e o JWT no seu contexto Hono. O Node lê a configuração do ambiente e o Worker recebe os mesmos campos por bindings. `GET /health` é pública e independente do Supabase.

O frontend usa o SDK do Supabase para restaurar e renovar a sessão. O painel envia o access token ao Hono e compara o ID da resposta de `GET /api/v1/me` com o ID da sessão. As rotas de categorias encaminham o JWT à Data API por um cliente criado para cada requisição. Os grants limitam operações e colunas, a RLS filtra pelo proprietário e o PostgreSQL aplica normalização, unicidade e integridade dos vínculos gravados.

O primeiro acesso ao painel exige confirmação da API. Durante a revalidação de uma conta já confirmada, as páginas permanecem montadas e os formulários preservam os rascunhos. Uma sessão rejeitada bloqueia o conteúdo. Logout e troca de conta desmontam o painel e cancelam a consulta anterior. O frontend exige HTTPS para enviar o JWT a destinos remotos e aceita HTTP apenas em endereços de loopback.

O painel carrega o catálogo após confirmar a identidade, descarta respostas de contas anteriores e consulta novamente a lista quando o resultado de uma escrita é incerto. Ao renovar o token da mesma conta, mantém rascunhos, lançamentos e a proteção de vínculos da gravação em andamento. A conclusão de uma gravação do token anterior aciona uma releitura com a sessão vigente. Se a leitura ainda não confirmar uma exclusão ou troca de tipo incerta, a aba mantém o bloqueio de novos vínculos para a categoria.

O SDK seleciona `yfc_privado` explicitamente. O CRUD usa o papel `authenticated`. O CRUD de categorias já foi validado na interface React com o Development. Para transações, o Sandbox validou a Data API real, o Hono em Node e os cálculos do frontend com dados persistidos. O Development passou no verificador SQL e em um teste dirigido da Data API real. O usuário aprovou Transações e Visão geral após 13 testes manuais no navegador com o Development real, incluindo a aprovação visual nos temas claro e escuro. O teste automatizado em navegador e o teste de transações no Worker local usaram respostas simuladas. Ver [[02 - Banco de Dados]].

## Evolução das metas — 2026-11-13

`utils/evolucaoMetas.ts` valida meta/aportes vinculados e produz competências acumuladas com `resumirMeta.referencia`, `somarCentavos` e calendário civil existentes. Não chama a validação de criação que rejeitaria metas vencidas. Não altera entrada nem depende de transações. `indicesRotulosMeta` reduz apenas rótulos, preservando extremos; todos os pontos permanecem no SVG e na tabela (até 120 meses).

`SecaoEvolucaoMetas` recebe props somente leitura de Início e guarda apenas o ID selecionado. Se o ID desaparecer, sincroniza a escolha com a primeira meta restante. Dados derivados são calculados no render; usa a data diária já disponível sem efeitos/timers adicionais. O gráfico interno tem chave pelo ID, reiniciando a expansão nativa da tabela ao trocar a meta. `details/summary` oferece expansão acessível sem estado React; SVG usa IDs únicos, título/descrição, hachura futura, linhas e marcadores diferentes. Resumo financeiro tem anúncio polite. Uma superfície glass externa, sem filtros internos/animação. Componentes existentes e reducers preservados.

Verificação: 59 testes, lint e build/TypeScript aprovados; JS principal 633,09 kB (191,44 kB gzip), mantendo aviso de chunk acima de 500 kB. Interação/contraste/leitor de tela não verificados no navegador. Sem infraestrutura de testes de componentes/E2E adicionada.

## Visão Geral — seção Suas metas (2026-11-12)

A página Início apresenta até quatro metas, na ordem atual do estado, entre os cartões financeiros e Últimas transações. O componente independente SecaoSuasMetas mostra nome, objetivo, acumulado, percentual, barra acessível e situação; o link “Ver todas as metas” permanece disponível no estado vazio. Não há gráficos nem espaços reservados.

App fornece metas e aportes por props somente leitura. A apresentação reutiliza resumirMeta e formatarMoeda; useDataMetas foi extraído para frontend/src/hooks e é compartilhado por Início e Metas, preservando atualização na virada do dia, foco/visibilidade e limpeza de timer/listeners. Uma superfície glass externa adicional envolve cartões opacos, sem novos tokens. Reducer, cálculos, Transações, Categorias e navegação global não foram alterados. Dados continuam temporários e aportes independentes do saldo.

Verificação desta etapa: 44 testes aprovados, incluindo independência do estado financeiro; TypeScript (npx.cmd --no-install tsc -b) e build aprovados. Bundle principal: 617,01 kB (187,03 kB gzip), com aviso acima de 500 kB. Lint não concluiu: SyntaxError no carregamento de node_modules/@typescript-eslint/scope-manager/dist/lib/es2015.iterable.js. Dependências não foram reinstaladas. Revisão estática React: props tipadas, chaves por ID, resumo derivado sem estado duplicado, seção/títulos semânticos, progresso nomeado e hook com limpeza. Sem inspeção no navegador ou testes automatizados de componentes/hook; aprovação visual e funcional pendente. Sem commit ou push.


## Metas — implementação de 2026-11-12

`App.tsx` mantém um segundo `useReducer`, exclusivo de Metas, sem alterar `estadoFinanceiro.ts`. `/metas` está sob `LayoutPrincipal` e a sessão demonstrativa. `Sidebar.tsx` recebeu apenas o novo item. Sair limpa ambos os estados; recarregar também perde os dados. Dashboard, Transações, Categorias, tema e superfícies compartilhadas foram preservados.

- `types/meta.ts`: Meta, Aporte, EstadoMetas, EdicaoMeta e SituacaoMeta.
- `utils/datasMetas.ts`: validação de calendário civil e enumeração inclusiva de até 120 meses, sem interpretação UTC.
- `utils/metas.ts`: IDs criptográficos, validação, distribuição exata e seletores de progresso/situação/roteiros.
- `utils/estadoMetas.ts`: operações puras e reducer; erros preservam os arrays anteriores. Edição aplica lista explícita de campos permitidos. Exclusão de meta remove seus aportes na mesma operação; exclusão individual valida o vínculo.
- `pages/Metas.tsx`: composição e referência diária atualizada na montagem, retorno de foco/visibilidade e virada do dia; timer e listeners têm limpeza.
- Componentes locais: CartaoMeta, FormularioMeta, DetalhesMeta e RoteiroMensalMeta. Desde o redesign de 2026-12-01, Metas usa cartões independentes com a variante `painel` de `SuperficieVidro`. `ProgressoMeta` apresenta no cartão e nos detalhes o percentual já calculado por `resumirMeta`. A barra usa transição CSS de 260 ms e atualização instantânea com movimento reduzido. Os diálogos de criação, edição e detalhes reaproveitam tokens do tema com fundo opaco legível e sem filtros aninhados. O redesign preservou as regras financeiras, os contratos de dados e o armazenamento em memória. O usuário aprovou a página nos dois temas após executar os 18 itens do checklist manual. Veja [a validação do frontend](../frontend/VALIDACAO_VISUAL.md).

IDs de metas/aportes são gerados fora do reducer com `crypto.randomUUID` ou bytes criptográficos, com colisões recusadas. Não foi reutilizado nem corrigido o `Date.now()` das transações. Os callbacks pré-validam e o reducer revalida o estado mais recente, seguindo o padrão existente. Uma futura integração com transações deve coordenar operações explicitamente para evitar dupla contabilização; não existe vínculo automático agora.

Verificação nesta máquina: 44 testes, lint e build/TypeScript aprovados. Bundle principal 614,41 kB (186,65 kB gzip), com aviso acima de 500 kB. O erro histórico local do scope-manager não ocorreu. Sem testes de componentes/E2E ou inspeção no navegador nesta entrega.

Relacionadas: [[00 - Visão Geral]], [[02 - Banco de Dados]], [[03 - Regras Financeiras]], [[04 - Roadmap]], [[05 - Diário de Desenvolvimento]].

## Estrutura confirmada

| Caminho | Responsabilidade |
| --- | --- |
| `frontend/` | Aplicação React/TypeScript e ferramentas locais |
| `frontend/src/main.tsx` | Montagem com React StrictMode e TemaProvider |
| `frontend/src/App.tsx` | Rotas públicas e controle de acesso ao painel |
| `frontend/src/Painel.tsx` | Verificação da identidade na API e estado financeiro em memória por conta |
| `frontend/src/pages/` | Início, transações, categorias, acesso e cadastro |
| `frontend/src/layouts/` | Layout de acesso e layout principal com Outlet |
| `frontend/src/components/` | Menu, campo de senha, cartão de transação; Navbar existe mas não é utilizada pelo fluxo principal inspecionado |
| `frontend/src/utils/` | Validação de cadastro/e-mail, dinheiro em centavos, resumo e reducer de transações, formatação e datas |
| `frontend/src/theme/` | Tema Material UI, preferência do sistema e localStorage |
| `frontend/tests/` | Testes de acesso/cadastro e regras financeiras/operações em memória |
| `backend/` | API Hono em TypeScript, entradas Node e Workers e testes de rotas |
| `docs/` | Raiz única do cofre, com seis notas oficiais e configurações em `.obsidian/` |

## Orientações para evolução incremental

O projeto está em estágio inicial. Preservar o código funcional e evoluir por mudanças pequenas, com validação do fluxo afetado. Reutilizar os componentes, layouts e tema existentes; extrair componentes e regras compartilhadas quando houver benefício concreto, evitando reescritas amplas.

O glassmorphism em cinza/grafite e verde esmeralda integra a identidade visual aprovada na autenticação, conforme [[00 - Visão Geral]]. Início usa a variante `painel` de `SuperficieVidro` nos cartões de resumo e nas seções. A variante combina os tokens `theme.acesso` e `theme.glass` do `TemaProvider.tsx`. Transações reutiliza a mesma variante nos painéis de cadastro e histórico. O efeito mantém fallback opaco por padrão e habilita transparência e desfoque de 8 px quando há suporte.

Em Transações, o cadastro permanece visível e usa um grupo de rádio com aparência de botões para Receita e Despesa. A mudança de tipo limpa a categoria e a lista continua filtrada pelo tipo. O histórico é uma lista semântica com `TransacaoCard` em todas as larguras e mantém descrição, categoria, data, tipo, valor com sinal e ações por registro. Os diálogos preservam os fluxos existentes, incluindo seletor de tipo na edição, mensagens, foco inicial e retorno de foco. Após excluir, há fallback para o título do histórico quando o acionador deixa de existir. Cálculos, conversão, datas, reducer e ordem dos registros foram preservados. Veja [validação do frontend](../frontend/VALIDACAO_VISUAL.md).

A autenticação do frontend está integrada à API Hono. A persistência financeira e os testes de isolamento em PostgreSQL seguem no [[04 - Roadmap]]. As evidências do banco estão em [[02 - Banco de Dados]].

## Fluxo e rotas

O redesign do dashboard e do layout principal foi aprovado pelo usuário nos temas claro e escuro. Como parte da identidade visual oficial, o layout autenticado monta `FundoYFC` fixo à viewport com o mesmo WebP e os mesmos tokens de fundo da autenticação. As ondas são estáticas. `useIluminacaoRolagem` usa a rolagem do documento, agenda a atualização em `requestAnimationFrame` e publica o deslocamento do halo em uma variável CSS. O `ResizeObserver` e o resize da viewport invalidam a distância rolável armazenada. Páginas sem rolagem e movimento reduzido ancoram o halo à esquerda.

A sidebar flutuante integra a identidade visual aprovada. No desktop, usa o Drawer permanente, com 20 px de margem, bordas arredondadas e a variante `painel` de `SuperficieVidro`, também usada no dashboard. A marca completa fica no topo e as ações de tema e saída ficam na base. No mobile, a marca compacta e o botão de menu ficam no cabeçalho e o Drawer temporário reúne navegação e ações. A navegação preserva `NavLink`, seleção pela rota, fechamento do modal e foco. Preferência de tema e saída continuam usando os fluxos compartilhados já existentes.

No refinamento de Início, `theme.glass` também centraliza `luzInterna`, `sombraDestaque` e `iluminacao`. `CartaoResumo` reutiliza a propriedade `destaque` para a hierarquia do saldo, preservando sinal monetário e usando cor de erro quando negativo. Iluminação é estática e decorativa; não representa avaliação financeira. Resultados técnicos e limitações visuais estão no [[05 - Diário de Desenvolvimento]].

`main.tsx` monta `TemaProvider → App`. Após a leitura inicial da sessão, o `BrowserRouter` decide entre as rotas públicas e o painel. `Painel` coordena categorias e transações em `useReducer` com `utils/estadoFinanceiro.ts`. A operação pura `aplicarAcaoFinanceira` pré-valida callbacks para manter formulários abertos em caso de recusa. O reducer revalida sobre o estado mais recente e preserva ambos os arrays em erros. As operações reutilizam `aplicarOperacao` de `utils/transacoes.ts`.

`Categoria` contém ID string, nome e tipo. `TransacaoRegistrada` armazena `categoriaId`; `selecionarTransacoes` produz `TransacaoExibicao` com nome derivado, compatível com Início e TransacaoCard existentes, sem alterar esses componentes. O estado não duplica o nome da categoria. O PostgreSQL gera o UUID das categorias criadas pelo Hono. O frontend usa `utils/categorias.ts` para normalizar a entrada e validar vínculos com lançamentos em memória. Categorias não recebem valores financeiros e não criam lançamentos automaticamente.

O redesign de Categorias foi aprovado após validação manual. A página usa três superfícies independentes de glassmorphism na variante `painel` de `SuperficieVidro` para Nova categoria, Receitas e Despesas. Os dois grupos usam listas semânticas e contadores derivados do catálogo recebido. O componente `SeletorTipoLancamento.tsx`, extraído de Transações, é compartilhado pelos dois formulários de cadastro. O redesign preservou o CRUD, as regras financeiras e a integração com a API e o Supabase. Os diálogos MUI preservam alertas internos, bloqueios e contagem de vínculos. Cadastro e edição de transações usam seletores compatíveis com o tipo, sem escolha automática. A lista de categorias é carregada da conta autenticada. Sair descarta a lista em memória e um novo login recupera as categorias persistidas.

| Rota | Comportamento em `App.tsx` |
| --- | --- |
| `/acesso` | Login com Supabase Auth. Com sessão, redireciona para `/` |
| `/cadastro` | Cadastro com Supabase Auth. Aguarda confirmação por e-mail quando exigida |
| `/` | Resumo financeiro sob LayoutPrincipal, condicionado à identidade confirmada |
| `/transacoes` | CRUD local sob LayoutPrincipal |
| `/categorias` | CRUD de categorias persistidas, via Hono, sob LayoutPrincipal |
| `/metas` | Metas e aportes em memória sob LayoutPrincipal |
| Outras | Redirecionamento conforme a sessão |

As rotas principais aguardam a sessão inicial e redirecionam para `/acesso` se ela estiver ausente. Sair e trocar de conta descartam o estado financeiro. Recarregar restaura a sessão quando válida, recarrega o catálogo da conta e recria vazios os registros mantidos apenas em memória. BrowserRouter exige suporte a fallback para `index.html` para rotas diretas na hospedagem.

## Autenticação e APIs

`LayoutAcesso.tsx` é o layout compartilhado de `/acesso` e `/cadastro`. A marca oficial, o alternador de tema e o cartão permanecem montados enquanto o `Outlet` troca o formulário. Links reais com `aria-current` refletem a rota e preservam o histórico. A partir de `md`, a marca institucional e os destaques ficam ao lado do formulário. Abaixo, há um cabeçalho compacto, formulário e destaques em uma coluna.

`FundoYFC` combina gradientes CSS com o fundo oficial `fundo-yfc-ondas.webp`, um WebP decorativo de 1672 × 941 px. As linhas foram desenhadas em Canvas com famílias de curvas Bézier, traços graduados e luz localizada. A posição da iluminação segue a rota, com transição CSS de 1.050 ms. O indicador e a entrada do formulário duram 230 ms. A preferência por movimento reduzido desativa os efeitos. A variante `acesso` de `SuperficieVidro` usa tokens próprios e reutiliza o fallback opaco e o desfoque de 8 px. O favicon continua derivado do emblema oficial. O usuário aprovou essa composição nos temas claro e escuro. O fundo, o componente, a paleta, a iluminação e a variante de vidro são referências para o dashboard e o layout principal, incluindo a sidebar. Veja o [registro da validação visual](../frontend/VALIDACAO_VISUAL.md).

- Acesso e cadastro mantêm as validações locais e usam `signInWithPassword` e `signUp`. Quando o cadastro retorna sem sessão, a tela orienta a confirmar o e-mail. A saída usa `signOut` no escopo local.
- `useSessao` acompanha a sessão inicial e as mudanças publicadas pelo SDK. O painel refaz a consulta à API ao renovar o token e cancela a consulta anterior. A versão da conta controla o ciclo de vida dos reducers, preservados na renovação de token da mesma conta.
- A API responde separadamente a uma sessão rejeitada e a uma falha de consulta. O CORS das rotas protegidas autoriza somente origens em `FRONTEND_ORIGINS`. Consulte [backend/README.md](../backend/README.md).
- O SDK gerencia a persistência da sessão. A senha permanece no estado do formulário até o envio ao Supabase Auth por HTTPS. Transações, metas e aportes continuam em memória e a preferência de tema usa `yfc-tema`.

## Riscos técnicos e de segurança

Os impactos abaixo registram limites e riscos técnicos da auditoria inicial. Eles não tornam backend e banco tarefas imediatas; a sequência de evolução está no [[04 - Roadmap]].

| Impacto | Constatação e consequência | Evidência |
| --- | --- | --- |
| Alto para uso real | Transações, metas e aportes têm ciclo de vida em memória e são perdidos ao recarregar ou sair | `Painel.tsx` |
| Alto | Transações somem ao recarregar/sair; não há recuperação ou backup financeiro identificado | `Painel.tsx` |
| Corrigido | Valores e totais usam centavos inteiros seguros, sem frações de centavo; limites validados antes da atualização | `utils/dinheiro.ts`, `utils/transacoes.ts` |
| Médio | IDs com `Date.now()` podem colidir no mesmo milissegundo; edição/exclusão por ID pode atingir registros com IDs repetidos | `Painel.tsx` |
| Médio | Validação concentrada na interface; data só é verificada como não vazia nos handlers; tipo usa cast, não validação de execução | `Transacoes.tsx` |
| Corrigido no estado financeiro | Operações validam coerência de sinal e tipo antes de aceitar o estado | `utils/transacoes.ts` |

Não foram identificadas configurações de CI, monitoramento, políticas de backup ou infraestrutura de produção nos arquivos examinados. Não houve auditoria de dependências contra bases de vulnerabilidades, análise do histórico Git ou validação de TLS, headers, CORS e ambiente publicado; não se afirma ausência de vulnerabilidades ou segredos no histórico. `.gitignore` exclui `.env` e variantes, mas isso não comprova ausência de segredos já versionados.

## Testes e ferramentas

`frontend/package.json` define `dev`, `build`, `lint`, `test` e `preview`. Build executa `tsc -b && vite build`; não foi executado para evitar artefatos fora dos seis documentos autorizados. ESLint combina regras JS, TypeScript, hooks e refresh; configurações TypeScript possuem verificações de símbolos não utilizados, mas não declaram `strict: true` nos arquivos de aplicação e ferramentas inspecionados.

`frontend/tests/validacaoAcesso.test.mjs` usa testes nativos Node com remoção experimental de tipos. São seis casos: e-mail válido, e-mail inválido, campos vazios, senha curta/espaços, confirmação divergente e cadastro válido. Todos passaram nesta auditoria. Não há medição de cobertura identificada.

Após a auditoria inicial, `frontend/tests/financeiro.test.mjs` passou a cobrir cálculo financeiro, formatação monetária, criação/edição/exclusão pelo reducer e preservação do estado inválido. Não há testes de interação de componentes, rotas, colisão de IDs, datas, acessibilidade automatizada ou E2E identificados. Persistência, API e isolamento continuam etapas futuras. `frontend/VALIDACAO_VISUAL.md` oferece roteiro manual de responsividade, temas, teclado e fluxos; não foi executado nesta correção.

O lint foi tentado com `npm.cmd run lint`, mas falhou antes de concluir a análise: erro de sintaxe ao carregar `node_modules/@typescript-eslint/scope-manager/dist/lib/es2015.iterable.js`. Isso indica falha de carregamento da dependência local, sem confirmar a causa ou a qualidade do código da aplicação. Não houve reinstalação. Ver [[05 - Diário de Desenvolvimento]].
