# Diário de Desenvolvimento

## Oficialização do endereço público

- O [frontend oficial](https://yourfinancialcontrol.pages.dev) foi publicado no Cloudflare Pages via Direct Upload. O [endereço anterior](https://yfc-t9a.pages.dev) continua ativo por compatibilidade. A [API](https://yfc-api.yfc-t9a.workers.dev) e o [health check](https://yfc-api.yfc-t9a.workers.dev/health) mantêm seus endereços.
- O usuário aprovou os 11 testes manuais do novo endereço, incluindo cadastro, login, logout e persistência financeira. O MVP mantém as mesmas funcionalidades e os planos gratuitos.
- O CORS aceita os dois endereços públicos e `http://localhost:5173`. O usuário configurou a Site URL no Supabase Auth como `https://yourfinancialcontrol.pages.dev` e cadastrou três redirecionamentos: `https://yourfinancialcontrol.pages.dev/acesso`, `https://yfc-t9a.pages.dev/acesso` e `http://localhost:5173/acesso`.

## Encerramento oficial do MVP 1.0

- Desenvolvimento funcional, publicação e validação em produção concluídos e aprovados. Escopo da versão 1.0 congelado.
- Endereços na publicação inicial: [frontend](https://yfc-t9a.pages.dev), [backend](https://yfc-api.yfc-t9a.workers.dev) e [health check](https://yfc-api.yfc-t9a.workers.dev/health). O frontend usa Pages via Direct Upload. Workers Free foi confirmado no painel de faturamento pelo usuário, e Supabase Free foi confirmado.
- Validações aprovadas: 90 testes automatizados (22 no backend e 68 no frontend), 32 testes manuais finais em produção e 6 testes de autenticação pública. Quatro migrations aplicadas e validadas. Persistência e isolamento entre contas aprovados nos testes realizados.
- Temas claro e escuro e responsividade mobile aprovados. Console sem erros ou avisos na última rodada de reprodução. As ocorrências anteriores de HTTP 400 e os avisos de `aria-hidden` não foram reproduzidos nessa rodada. A causa permanece sem confirmação e não há correção de código atribuída a essas ocorrências.
- Supabase Auth com Site URL `https://yfc-t9a.pages.dev`, redirecionamento público `https://yfc-t9a.pages.dev/acesso` e URLs locais preservadas. Provedor Email habilitado. Confirmação obrigatória desativada temporariamente, sem verificação da propriedade do e-mail no cadastro. A demonstração pública deve usar dados fictícios.
- Melhorias futuras: otimização do bundle JavaScript, auditoria completa de acessibilidade e revisão da confirmação de e-mail antes de ampliar o uso da demonstração. Veja [[04 - Roadmap]].

## 2026-12-03 — Publicação do MVP 1.0 na Cloudflare

- O projeto `yfc` foi publicado via Direct Upload no [Cloudflare Pages](https://yfc-t9a.pages.dev), na branch de produção `main`. A [API Hono](https://yfc-api.yfc-t9a.workers.dev) usa o Supabase Development existente. O CORS aceita o domínio oficial do Pages e `http://localhost:5173`.
- Verificações públicas: `/health` respondeu 200 e `/api/v1/me` respondeu 401 sem Bearer. O preflight permitiu as duas origens configuradas e omitiu o cabeçalho de permissão para uma origem externa. A raiz e as rotas SPA retornaram 200. O build de produção e os 90 testes locais passaram.
- No Supabase Auth, definir o Site URL como `https://yfc-t9a.pages.dev` e adicionar `https://yfc-t9a.pages.dev/acesso` aos redirecionamentos permitidos, preservando as URLs locais. A confirmação por e-mail está ativa. Conferir o SMTP no painel e validar cadastro e login públicos após configurar o redirecionamento. O Worker herdou o modelo Standard da conta. Conferir a assinatura em Billing antes de considerar concluído o requisito de gratuidade.

## 2026-12-03 — Encerramento do desenvolvimento funcional do MVP 1.0

- O usuário aprovou a persistência de Metas e Aportes após 13 testes manuais bem-sucedidos no navegador com o Supabase Development real. Os temas claro e escuro também foram aprovados.
- Passaram os 90 testes automatizados das suítes do projeto, sendo 68 do frontend e 22 do backend. Os ensaios automatizados no navegador e no Worker usaram respostas simuladas.
- As quatro migrations foram aplicadas e validadas no Sandbox e no Development. Todas as funcionalidades financeiras do escopo persistem no Supabase. A Visão geral lê os dados persistidos e deriva seus indicadores. As regras financeiras e a identidade visual aprovadas foram preservadas.
- O desenvolvimento funcional está concluído e o escopo do MVP 1.0 está congelado. A próxima etapa é a publicação gratuita na Cloudflare Workers e Cloudflare Pages. A otimização do bundle e a auditoria completa de acessibilidade ficam para etapas futuras.

## 2026-12-03 — Metas e Aportes liberados no Development

- **Supabase real.** Após a aprovação no Sandbox, aplicou-se somente a quarta migration no Development. O histórico confirmou as quatro versões. O verificador SQL passou com rollback confirmado. A Data API real aceitou cadastro e leitura de meta e aporte e exclusão individual do aporte, e bloqueou acesso anônimo e alteração de reserva. A conta sintética e seus registros foram removidos.
- **Evidências de teste.** No Sandbox, o serviço do frontend e o Hono leram dados persistidos após novo login e confirmaram a evolução da meta e a independência do saldo. Os testes de navegador e Worker descritos na etapa local usaram respostas simuladas. A aprovação manual posterior com o Development real está registrada acima.
- **Ambiente local.** `frontend/.env.local` e `backend/.env` apontam para o Development. O frontend usa a API local e a origem `http://localhost:5173` está autorizada pelo CORS.

## 2026-12-03 — Integração local de Metas e Aportes

Implementados CRUD de metas, cadastro e exclusão individual de aportes, leitura persistida para Metas e Visão geral e proteção financeira por meta no PostgreSQL. Passaram 22 testes do backend, 68 do frontend, lint, build, teste de navegador com API simulada, verificador SQL e dois ensaios concorrentes em PostgreSQL 17.12 descartável. A validação posterior com a Data API real está no registro acima.

## 2026-12-03 — Aprovação de Transações e Visão geral

O usuário confirmou a execução bem-sucedida dos 13 testes manuais no navegador conectado ao Supabase Development real e aprovou Transações e Visão geral nos temas claro e escuro. A aprovação conclui a integração desta etapa do MVP. A persistência de Metas e Aportes é a próxima implementação no [[04 - Roadmap]].

## 2026-12-03 — Transações liberadas no Sandbox e no Development

- **Sandbox com Supabase real.** CRUD, isolamento entre duas contas, bloqueio anônimo, limite monetário e vínculos passaram pela Data API. Hono e o serviço do frontend leram as transações após novo login e calcularam R$ 100,00 de saldo. Os dados sintéticos foram removidos.
- **Development com Supabase real.** Dry-run listou somente a migration de Transações e a aplicação registrou a terceira versão. O verificador SQL passou com rollback confirmado. A inspeção encontrou quatro políticas para `authenticated` e nenhum acesso efetivo de `anon`. A Data API recusou acesso anônimo e alteração de proprietário e gravou e leu exatamente 12.345 centavos em uma conta sintética, removida ao final.
- **Ambiente local.** `frontend/.env.local` e `backend/.env` continuam apontando para o Development, com a mesma chave publicável. Verificações simuladas no navegador e no Worker pertencem à etapa local abaixo. A validação manual posterior está registrada acima. A publicação na Cloudflare segue pendente.

## 2026-12-03 — Integração local de transações e Visão geral

- Criado CRUD Hono protegido com o JWT da conta e paginação interna pela ordem de cadastro. A interface recarrega o histórico após gravações e usa os mesmos registros no resumo e nos vínculos de categorias.
- As três migrations aplicaram em PostgreSQL 17.12 descartável, com identidade Supabase simulada no banco. O verificador SQL e os três testes de concorrência passaram. Também passaram 19 testes do backend, 68 do frontend e o cenário no navegador com API simulada. O Worker executou um POST no limite exato e recusou fração com Supabase simulado. Veja o registro acima para a validação posterior no Supabase real.

## 2026-12-01 — Aprovação de Metas e encerramento do redesign visual

A página passou a usar cartões de vidro independentes com ícone padrão, situação, saldo acumulado, progresso e recomendação mensal. Os diálogos de cadastro, edição e detalhes receberam o acabamento do YFC. O histórico de aportes usa linhas compactas com valor, data e exclusão. Cálculos em centavos, validações e estado em memória foram preservados.

68 testes passaram, assim como lint e build com TypeScript. O [registro de validação](../frontend/VALIDACAO_VISUAL.md) reúne os resultados técnicos e o roteiro manual. O usuário aprovou Metas nos temas claro e escuro após executar os 18 itens do checklist manual. Os fluxos de criação, edição, exclusão, registro de aportes, progresso e planejamento mensal passaram. A aprovação encerra o redesign de Login, Cadastro, Visão geral, Transações, Categorias e Metas. A integração financeira com o backend e o Supabase volta a ser a próxima fase do MVP, conforme [[04 - Roadmap]]. A otimização do bundle e a auditoria completa de acessibilidade continuam pendentes.

## 2026-12-01 — Redesign de Categorias concluído e aprovado

Categorias passou a usar três painéis de vidro independentes, com Receita e Despesa agrupadas em listas responsivas e contadores derivados do catálogo confirmado. O seletor de tipo de cadastro foi extraído de Transações e compartilhado. Validação, CRUD, vínculos e reconciliação permanecem sob o fluxo existente.

O usuário confirmou que os testes manuais funcionaram corretamente e aprovou os temas claro e escuro conforme o conceito visual. No encerramento, passaram os 68 testes, o lint e o build com TypeScript. Zoom nativo, leitor de tela e auditoria completa de acessibilidade seguem pendentes. Veja [os resultados técnicos e o roteiro de regressão](../frontend/VALIDACAO_VISUAL.md). Metas é a próxima e última página desta etapa, conforme [[04 - Roadmap]].

## 2026-12-01 — Redesign de Transações concluído e aprovado

Cadastro e histórico passaram a reutilizar a variante `painel` de `SuperficieVidro`, com o fundo e a sidebar do layout principal. O formulário usa Receita e Despesa como opções de rádio estilizadas. O histórico usa uma lista responsiva com todas as informações, sinais monetários e ações por item. Os diálogos e regras financeiras foram preservados.

O usuário aprovou o redesign após testes funcionais e visuais bem-sucedidos nos temas claro e escuro, no desktop e no mobile. No encerramento, os 68 testes do frontend, o lint e o build com TypeScript passaram. A auditoria completa de acessibilidade continua pendente. Os detalhes estão no [registro da validação visual](../frontend/VALIDACAO_VISUAL.md). A etapa seguinte foi o redesign de Categorias. Veja [[04 - Roadmap]].

## 2026-12-01 — Aprovação do redesign do dashboard e do layout principal

A Visão geral adotou as ondas oficiais do YFC e superfícies translúcidas nos dois temas. O halo acompanha a rolagem real e permanece à esquerda com movimento reduzido ou sem rolagem. A sidebar desktop passou a flutuar com margem de 20 px e ações de tema e saída no rodapé. No mobile, as ações ficam no menu temporário. Os cartões e estados vazios ficaram mais compactos. Seções, dados, ações e regras financeiras foram preservados.

O usuário concluiu o checklist manual no navegador e aprovou a etapa. No encerramento, passaram os 68 testes do frontend, o lint e o build com TypeScript. O [registro da validação visual](../frontend/VALIDACAO_VISUAL.md) documenta os resultados manuais e o ensaio automatizado anterior com mocks. A próxima etapa proposta está em [[04 - Roadmap]].

## 2026-12-01 — Aprovação do redesign da autenticação

O usuário concluiu a validação manual e aprovou login e cadastro nos temas claro e escuro, responsividade móvel, funcionamento dos formulários e fidelidade à referência visual. A iluminação avançou da esquerda para a direita ao abrir o cadastro e fez o percurso inverso no retorno ao login.

O fundo `fundo-yfc-ondas.webp` integra a identidade visual oficial do YFC. O componente `FundoYFC`, a paleta cinza/grafite e esmeralda, os efeitos de iluminação e a variante `acesso` de `SuperficieVidro` são referências aprovadas.

Verificações do frontend nesta atualização: 68 testes passaram, assim como lint e build com TypeScript. O Vite emitiu um aviso de chunk acima de 500 kB. Os resultados manuais e as verificações automatizadas de navegador registradas anteriormente estão no [registro da validação visual](../frontend/VALIDACAO_VISUAL.md).

A etapa seguinte aplicou a identidade ao dashboard e ao layout principal, incluindo a sidebar. Ver [[04 - Roadmap]].

## 2026-11-28 — Integração de categorias concluída

O ensaio no Sandbox validou o CRUD real pela Data API direta, pelo Hono em Node e pelo Worker local, incluindo exclusão HTTP `204` sem corpo em ambos os runtimes. Após o ensaio, a migration de categorias foi aplicada no Development e o schema foi exposto na Data API. Os resultados de banco e permissões estão em [[02 - Banco de Dados]].

No Development, o usuário confirmou criação, edição, exclusão, bloqueio de duplicidade e persistência após F5 e após logout e login pela interface React. Os registros foram conferidos diretamente no Supabase. As categorias passam a ter persistência comprovada, enquanto os demais registros financeiros seguem em memória. A próxima etapa é o refinamento visual do frontend, antes da persistência de transações. Ver [[04 - Roadmap]].

## 2026-11-27 — CRUD de categorias com validação local

O React passou a carregar e gravar categorias pela API Hono depois de confirmar a sessão. O Hono encaminha a chave publicável e o JWT validado à Data API. A aba descarta respostas de sessões anteriores e relê o catálogo antes de liberar uma nova tentativa após gravação de resultado incerto. Transações locais preservam valores e totais quando uma alteração externa torna a categoria indisponível.

Na revisão final, a renovação do token passou a preservar o bloqueio de novos vínculos durante uma gravação na mesma conta, inclusive após uma releitura inconclusiva. A paginação passou a usar um cursor `bigint` em texto. Na edição, a decisão de duplicidade passou a vir do PostgreSQL, com o conflito HTTP 409 preservado.

No computador corporativo, passaram 68 testes do frontend, 16 do backend e a regressão de sessão e categorias no Chrome headless com mocks. A integração com PostgreSQL real aguarda ensaio autorizado no computador pessoal, com duas contas fictícias, chamadas diretas à Data API e validação pelo Worker. Ver [[02 - Banco de Dados]].

## 2026-11-26 — Autenticação do frontend com Supabase

Os formulários existentes passaram a usar cadastro e login reais, com mensagem de confirmação de e-mail quando o cadastro retorna sem sessão. O SDK restaura a sessão e renova o token. O frontend consulta `GET /api/v1/me` antes de exibir o conteúdo do painel, descarta consultas anteriores ao trocar de token ou conta e mantém mensagens distintas para sessão rejeitada e API indisponível. O CORS usa a lista `FRONTEND_ORIGINS`.

O painel descarta os registros em memória ao sair ou trocar de conta e os preserva ao renovar o token da mesma conta. Passaram 62 testes no frontend e 10 no backend, além do lint do frontend, typecheck e build de ambos. O Vite avisou que o bundle principal tem 516,30 kB.

Na validação manual relatada pelo usuário, passaram o cadastro real, o recebimento do e-mail e a confirmação da conta, o bloqueio com senha incorreta, o login com senha correta, o acesso ao dashboard e o logout. Uma transação fictícia criada antes do logout foi descartada ao entrar novamente, conforme esperado para dados em memória.

A primeira tentativa de cadastro retornou `ERR_NAME_NOT_RESOLVED` devido à URL ilustrativa do Supabase. A correção em `frontend/.env.local` e o reinício do Vite resolveram o problema sem alteração de código.

Na revisão final, a revalidação do token passou a preservar os formulários da conta já confirmada. O envio do JWT agora exige HTTPS fora de loopback. Passaram 64 testes do frontend, 10 do backend e a regressão em Chrome headless com respostas simuladas. Para repetir a regressão em `frontend/`, execute `node --test tests/renovacao.browser.mjs`. Defina `YFC_CHROME_PATH` se o Chrome estiver em outro caminho.

## 2026-11-26 — Integração inicial do backend com Supabase Auth

O Hono passou a validar o token de acesso via `auth.getUser(token)` com a chave publicável e a devolver apenas o ID em `GET /api/v1/me`. O middleware retorna 401 quando a autenticação está ausente ou é rejeitada, 500 quando a configuração local é inválida e 502 quando a consulta ao Supabase falha. `GET /health` continua pública e independente da configuração.

Oito testes com o runner nativo do Node passaram, incluindo chamadas de autenticação simuladas. Typecheck e build passaram. O Wrangler local retornou 200 em `/health`, 404 para rota inexistente e 401, 500 e 502 nos cenários de falha de `/api/v1/me`. A validação com uma sessão real do Supabase pode ocorrer independentemente da migration de categorias.

## 2026-11-25 — Arquitetura do MVP simplificada

O projeto aprovou Cloudflare Pages e Workers, Hono, Supabase Auth e Data API com o JWT do usuário. A migration inicial foi preservada. A versão de segurança pendente passou a preparar somente categorias com RLS convencional e normalização no PostgreSQL. O roteiro anterior foi arquivado. Validação do SQL em PostgreSQL e aplicação dependem de autorização posterior. Ver [[01 - Arquitetura]], [[02 - Banco de Dados]] e [[04 - Roadmap]].

Verificação local da simplificação: 59 testes, lint e build com TypeScript no frontend. No backend, três testes, typecheck e build. O Vite emitiu o aviso de tamanho do bundle. O SQL foi revisado estaticamente.

## 2026-11-25 — Etapa 7.2.4.2 no computador corporativo (histórico da arquitetura substituída)

- Após a segunda revisão, foram ajustados localmente o verificador e o roteiro de ensaio para o YFC-Sandbox. As duas migrations foram preservadas. A leitura da tag 2.116.0 da CLI confirmou o enfileiramento do DDL e do histórico no mesmo lote no caminho Go do push remoto. A execução e o rollback no Sandbox seguem pendentes de autorização. Ver [[arquivo/06 - Ensaio de Papéis e RLS|roteiro arquivado]].

- A pré-validação somente leitura no SQL Editor do YFC-Development confirmou que `postgres` tem `USAGE` em `auth` sem poder concedê-lo e que `PUBLIC` tem `EXECUTE` em `auth.uid()`. A revisão estática apontou o bloqueio de Auth, lacunas do verificador e a necessidade de ensaiar o rollback. A correção local verifica apenas `EXECUTE` efetivo, amplia o verificador e prepara o roteiro descartável. A sessão da CLI e a avaliação real das políticas sem `USAGE` ainda precisam de validação. Ver [[02 - Banco de Dados]] e [[arquivo/06 - Ensaio de Papéis e RLS|roteiro arquivado]].
- Na validação da correção local, passaram 59 testes do frontend, TypeScript, lint e build. O build registrou o aviso do chunk principal de 632,53 kB. Passaram os três testes, o typecheck e o build do backend. A checagem do diff passou e a migration inicial coincide com `6526db7`. O SQL foi revisado estaticamente e segue pendente de ensaio em PostgreSQL.

- Primeira migration de segurança e consultas de catálogo preparadas localmente. A migration inicial permanece intacta. A aplicação, a conferência de privilégios no Supabase Cloud e os testes de isolamento com dados fictícios aguardam autorização.
- Node.js 24.18.0. Frontend com 59 testes aprovados, TypeScript, lint e build aprovados. O Vite manteve o aviso do chunk principal acima de 500 kB (632,53 kB, 191,24 kB gzip). Backend com três testes, typecheck e build aprovados. O backend não possui script de lint.
- A viabilidade de acesso PostgreSQL pelo Worker e o comportamento efetivo de papéis, ACLs e RLS seguem pendentes. Ver [[01 - Arquitetura]] e [[02 - Banco de Dados]].

## 2026-11-24 — Etapa 7.2.3 concluída

- O responsável confirmou a aplicação da migration inicial no YFC-Development (PostgreSQL 17.12), após dry-run com a Supabase CLI 2.116.0, e a sincronização dos históricos. O inventário de catálogo, os privilégios efetivos e a exposição da Data API estão em [[02 - Banco de Dados]].
- Revisados o SQL versionado, o roteiro de inspeção, a configuração da CLI e as regras de exclusão do Git. O TOML pode ser versionado para compartilhar a configuração entre computadores. Os metadados de vínculo ficam em `supabase/.temp/`, ignorado pelo Git.
- Frontend com Node.js 26.7.0: 59 testes passaram. TypeScript e build passaram. O Vite emitiu aviso de chunk acima de 500 kB (632,53 kB, 191,24 kB gzip). O lint parou com erro de sintaxe ao carregar `@typescript-eslint/scope-manager`.
- Backend: a suíte parou ao importar Hono. Typecheck e build pararam por ausência do executável TypeScript. O diretório de dependências do backend está ausente e o manifesto não oferece script de lint.
- A etapa 7.2.4 é a próxima e aguarda aprovação. Os testes de integridade relacional, isolamento por usuário, chamadas diretas à Data API e concorrência em PostgreSQL real continuam pendentes.

### Revisão final do ambiente antes do commit

- Node.js 26.7.0 e npm 11.19.0 em Windows x64 atenderam aos requisitos declarados para este ambiente. A única divergência no lockfile foi de um pacote opcional do Sharp para Windows ia32, ausente nesta instalação x64. `npm ls --all` passou nos dois projetos.
- No frontend, `node --check` reproduziu o erro no arquivo instalado `@typescript-eslint/scope-manager/dist/lib/es2015.iterable.js`, que continha 27 bytes nulos. A instalação limpa com `npm ci --prefer-offline --no-audit --no-fund` instalou 224 pacotes, restaurou o arquivo e resolveu o erro. Os hashes dos dois manifestos e dos dois lockfiles permaneceram idênticos.
- Frontend: 59 testes passaram, assim como TypeScript (`tsc -b`), lint e build. O build manteve o aviso de tamanho do chunk principal (632,53 kB, 191,24 kB gzip).
- Backend: as dependências já estavam disponíveis nesta revisão. Os três testes passaram, assim como typecheck e build. O manifesto não oferece script de lint.
- O TOML gerado pela CLI está apto a versionamento. As regras do Git excluem os metadados do vínculo, os temporários e os caminhos de ambiente conferidos. A etapa 7.2.4 segue aguardando aprovação.

## 2026-11-13 — Etapa 3: Evolução das metas

Implementado plano aprovado com frontend-design: agregação pura, validação defensiva e testes em evolucaoMetas; seção com seleção por ID, resumo, SVG com futuro hachurado e tabela nativa expansível completa. Integração abaixo do gráfico financeiro usando metas/aportes e referência diária existentes. Sem dependências novas, timers, alterações de reducers/regras monetárias, gráfico financeiro, página Metas ou navegação. Checklist react-best-practices: props readonly, derivação no render, chaves por ID/competência, IDs acessíveis useId, sem novos efeitos ou estado duplicado; padrão MUI existente preservado.

59 testes aprovados (51 existentes e oito novos casos abrangentes), lint e build/TypeScript aprovados. JS principal: 633,09 kB (191,44 kB gzip), aviso acima de 500 kB permanece. Testes cobrem referência/reserva, centavos, futuro, prazo encerrado, conclusão, calendário, limite de 120 meses, inconsistências, exclusão/edição, imutabilidade e rótulos. Git diff --check aprovado. Não houve validação no navegador, contraste medido ou leitor de tela; seleção e interação exigem roteiro manual. Comparação não preserva versões antigas do planejamento; interface explicita recálculo após edições. Sem commit/push. Aprovação visual/funcional pendente.

## 2026-11-13 — Etapa 2: Evolução financeira

Implementado planejamento aprovado com `frontend-design`: agregador puro `evolucaoFinanceira.ts`, seção SVG/MUI e tabela acessível, integração abaixo de Suas metas usando a referência diária existente. Receitas e despesas separadas em seis meses civis, datas futuras somente no mês atual, datas inválidas com aviso e erros monetários/overflow com indisponibilidade. Sem dependências novas, animação, filtros internos ou mudanças em reducers, calcularResumo, Transações, Categorias, Metas e navegação. Checklist `react-best-practices` aplicada: dados derivados no render, props somente leitura, chaves por competência, IDs acessíveis com useId e nenhum novo efeito/timer.

51 testes aprovados (44 existentes e sete novos casos abrangentes), lint e build/TypeScript aprovados. JS principal 623,17 kB / 189,08 kB gzip; aviso de chunk acima de 500 kB permanece. Testes cobrem calendário, virada de ano/mês, limites do período, futuro, centavos, overflow, imutabilidade e reagregação após operações existentes. Não há infraestrutura de testes de componentes/E2E instalada; não houve inspeção no navegador, medição de contraste ou uso de leitor de tela. Roteiro manual atualizado; aprovação visual/funcional pendente. Sem commit ou push.

## 2026-11-12 — Metas e aportes em memória, aguardando aprovação visual/funcional

Implementado plano aprovado com `frontend-design`, incluindo exclusão individual de aportes com confirmação e distinção explícita entre planejamento de referência e restante atualizado. Criados tipos, calendário civil, cálculos puros, reducer independente, página `/metas`, cartões, formulários, detalhes, roteiros e histórico. IDs criptográficos com recusa de colisão; regras monetárias existentes reutilizadas sem alteração. Situações e parcelas atualizam na virada do dia, foco/visibilidade e retorno à página. Reserva inicial/início são imutáveis na edição; histórico preservado; meta/aportes são limpos juntos na saída. Não há efeito em categorias/transações/dashboard.

Verificações finais da implementação: `npm.cmd test` passou com 44 testes (32 existentes + 12 de Metas); `npm.cmd run lint` passou; `npm.cmd run build` passou, incluindo `tsc -b`. Bundle principal: 614,41 kB (186,65 kB gzip), mantendo aviso acima de 500 kB. A primeira compilação indicou ajuste de union discriminada nas ações de limpeza; corrigido. O primeiro lint indicou export de função utilitária em componente; movida para utilitário, com verificações finais aprovadas. Nenhuma dependência nova ou reinstalada.

Testes cobrem calendário/bissextos/120 meses, soma exata no limite seguro, resíduos de centavos/parcelas zero, sinais/valores/datas/IDs/vínculos inválidos, recusa preservando arrays, reserva inicial, referência versus restante, situações, reabertura, aportes retroativos, exclusão individual/cascata e estado financeiro independente. Sem medição de cobertura.

Revisão estática com `react-best-practices`: componentes em escopo de módulo, props tipadas, sem any, cálculos derivados, efeitos com limpeza e controles MUI. Nenhuma alteração em dashboard, Transações, Categorias, tema, superfícies compartilhadas ou regras monetárias. Limites: sem navegador/E2E nesta entrega; contraste composto, responsividade, zoom, teclado e retorno/contenção de foco (inclusive confirmação de aporte sobre detalhes) devem ser validados pelo usuário. Checklist registrado em `frontend/VALIDACAO_VISUAL.md`. Aportes não têm edição; dados continuam temporários. Sem backend, banco, autenticação, commit, push ou deploy. Lockfile não rastreado da raiz preexistente preservado.

Relacionadas: [[00 - Visão Geral]], [[01 - Arquitetura]], [[02 - Banco de Dados]], [[03 - Regras Financeiras]], [[04 - Roadmap]].

## 2026-11-11 — Categorias funcionais em memória, aguardando validação

- Implementação aprovada com `frontend-design`. Criados `Categoria`, `TransacaoRegistrada`/`TransacaoExibicao`, normalização/duplicidade e validação de vínculo em `utils/categorias.ts`, além do coordenador puro e reducer em `utils/estadoFinanceiro.ts`. Operações financeiras existentes foram generalizadas apenas na tipagem; o algoritmo monetário, conversores e formatadores não foram alterados.
- Categorias usam IDs estáveis gerados fora do reducer com UUID ou bytes criptográficos, com recusa de colisão no estado. Transações armazenam `categoriaId`; nomes são projetados para exibição, sem mudar Início ou TransacaoCard. Categorias e transações começam vazias e são limpas juntas na saída/recarga, sem persistência ou categorias padrão.
- Tela com formulário visível, lista responsiva e contagem de vínculos, estado vazio, dois painéis `SuperficieVidro`, itens opacos sem blur, diálogos MUI com nomes acessíveis e alertas internos. Renomeação atualiza a exibição dos lançamentos; exclusão e mudança de tipo são bloqueadas enquanto houver vínculos, na interface e no reducer.
- Transações usa seletores filtrados pelo tipo no cadastro/edição; trocar tipo limpa a categoria e não escolhe outra. Sem opções há orientação e navegação para Categorias. O link dentro da edição informa que o rascunho será descartado. Callbacks pré-validam antes de limpar campos/fechar diálogos e o reducer revalida sobre o estado mais recente.
- Validação estrutural intermediária: 30 testes passaram. Verificação final, repetida após revisão dos avisos na exclusão: 32 testes passaram (10 novos de categorias/integração e os 22 existentes); TypeScript local `tsc -b` passou; `npm.cmd run build` passou, incluindo TypeScript. Chunk principal final: 578,28 kB (177,90 kB gzip), com aviso de tamanho acima de 500 kB. Lint continua bloqueado por `SyntaxError: Invalid or unexpected token` ao carregar `@typescript-eslint/scope-manager/dist/lib/es2015.iterable.js`; análise do código pelo ESLint não concluída, sem reparo de dependências.
- Revisão estática com `react-best-practices`: componentes no escopo de módulo, hooks no topo, props tipadas sem `any`, estado compartilhado em reducer puro e valores de exibição derivados sem efeitos. Não houve alteração de tema, superfície compartilhada, dashboard, sidebar, cabeçalho ou login. Sem dependências novas, commit, push, deploy ou produção.
- Pendente: validação visual e funcional pelo usuário conforme `frontend/VALIDACAO_VISUAL.md`. Não houve inspeção no navegador; contraste composto, leitor de tela, contenção/retorno de foco, seletores longos, responsividade/zoom e desempenho móvel não foram comprovados. Playwright não está instalado no projeto e nenhuma ferramenta foi adicionada. A implementação não é considerada concluída até a validação do usuário.

## 2026-11-10 — Sidebar, cabeçalho e alternador reutilizável

- Plano aprovado implementado com `frontend-design`. Criados `AlternadorTema.tsx` e `ContextoTema.ts`; estado único em `TemaProvider`, atualização funcional e persistência opcional de `yfc-tema` por efeito. Removidos o botão absoluto e suas regras CSS. Controle reutilizado no cabeçalho principal e no layout compartilhado de acesso/cadastro, com ícones MUI e nome acessível indicando o tema de destino.
- Cabeçalho usa controles no fluxo, altura mínima adaptável e superfícies opacas do tema. Sidebar usa fundo opaco, luz interna, marcador ativo sem deslocamento, hover específico para item ativo, ícones de 24 px e foco explícito. Foco comum dos controles MUI definido no tema. Não foram adicionados filtros, animações, dependências ou alterações financeiras.
- Drawer móvel mantém modal, backdrop e gestão de foco MUI. Adicionados botão Fechar, identificação do diálogo e estado expandido no botão de abertura. Ao atravessar `md`, o layout limpa o estado aberto do menu. `Navbar.tsx` legado não foi alterado nem integrado ao fluxo.
- Verificações: 22 testes passaram; TypeScript (`tsc -b`) com saída 0; build passou. Bundle principal 565,13 kB (175,06 kB gzip), mantendo aviso acima de 500 kB. Lint executado com saída 2 por `SyntaxError` ao carregar `@typescript-eslint/scope-manager/dist/lib/es2015.iterable.js`, falha local já registrada; sem reparo/reinstalação de dependências.
- Revisão estática com `react-best-practices`: componentes fora da renderização, contexto tipado, nenhum `any`, persistência fora do updater de estado e navegação por links preservada. `git diff --check` sem erros de whitespace.
- Limitações: não houve inspeção no navegador, medição de contraste ou verificação de leitor de tela, retorno/contenção de foco, teclado, zoom e transição de breakpoint. São critérios pendentes no roteiro visual, não resultados comprovados pelos testes de funções. Sem commit, push ou deploy.

## 2026-11-10 — Refinamento visual do dashboard

- Refinamento aprovado, usando `frontend-design`, sobre a primeira versão existente. `theme.glass` recebeu luz interna, sombra de destaque e iluminação esmeralda estática com intensidades próprias para claro/escuro. `SuperficieVidro` combina sombra externa e brilho interno; opacidades, fallback opaco e blur de 8 px foram preservados.
- `CartaoResumo` diferencia o saldo por tamanho do valor, borda e iluminação discreta. Saldo negativo mantém o sinal da formatação e recebe `error.main`; esmeralda é decoração, não indicador de resultado positivo. Nenhum cálculo, formatação monetária, estado financeiro ou fluxo foi alterado.
- `Inicio` reduz padding externo no celular, separa seções em 24–32 px, mantém o grid existente, reorganiza valores da lista no celular e alinha-os à direita nas telas maiores. Estado vazio ganhou suporte visual para o ícone, título h3, largura de texto limitada e menor espaço vertical no celular.
- Verificação: 22 testes passaram; TypeScript (`tsc -b`) passou com saída 0; build passou. Bundle principal: 560,49 kB (173,57 kB gzip), com aviso acima de 500 kB; primeira versão registrava 559,61 kB (173,31 kB gzip). Sem dependências novas.
- Lint executado, mas terminou com saída 2 ao carregar `@typescript-eslint/scope-manager/dist/lib/es2015.iterable.js` (`SyntaxError: Invalid or unexpected token`), repetindo falha local prévia. Nenhuma reinstalação ou reparo realizado; análise automática do código pelo ESLint não concluída.
- Revisão estática conforme `react-best-practices`: componentes e hooks existentes preservados, sem estado/efeitos novos, sem casts para `any`, sem animações, sem filtros extras ou aninhados, quatro superfícies filtradas e estilos restritos ao dashboard. `git diff --check` sem erros de whitespace.
- Limitações: não houve inspeção no navegador, medição de contraste composto, validação de zoom/foco/fallback ou perfil de desempenho móvel. Esses itens continuam pendentes no roteiro visual; testes de funções e compilação não os comprovam. Sem commit, push ou instalação de dependências.

## 2026-11-09 — Correção incremental de precisão monetária

- Substituído `valor` em reais por `valorCentavos`, inteiro seguro com sinal, em tipos, cadastro/edição, cartões, tabela e dashboard. IDs, estilos e fluxos de navegação foram preservados.
- Adicionados `frontend/src/utils/dinheiro.ts` (conversão decimal textual, limites, soma segura e entrada para edição) e `frontend/src/utils/transacoes.ts` (resumo, operações imutáveis e reducer).
- Rejeitadas frações de centavo como `0.005`, notação científica, entradas não monetárias, zero e valores fora do limite. Nenhum arredondamento silencioso é aplicado.
- Limite por lançamento em magnitude, por total de receitas e por total de despesas: 9.007.199.254.740.991 centavos. O saldo também deve ser inteiro seguro. Compensação entre receitas/despesas não permite exceder os limites dos grupos.
- Conversões e limites intermediários usam `BigInt`; o estado permanece em `number` inteiro seguro. A formatação BRL preserva centavos inclusive no limite e não apresenta zero negativo.
- Cadastro/edição são pré-validados antes de limpar formulário/fechar diálogo. O reducer também valida sobre o estado atualizado e mantém o array anterior quando uma operação é inválida.
- Criado `frontend/tests/financeiro.test.mjs` com 16 testes financeiros/regressivos, incluindo totais após edição/exclusão, limites de receitas/despesas, formatação, sinal/tipo e preservação dos dados.
- Verificação final: `npm.cmd test` passou com 22 testes (16 financeiros e 6 de acesso); `npm.cmd run build` passou, incluindo TypeScript. O build emitiu aviso de chunk JavaScript acima de 500 kB, sem impedir a compilação.
- `npm.cmd run lint` continua bloqueado por `SyntaxError` na dependência local `@typescript-eslint/scope-manager/dist/lib/es2015.iterable.js`, falha já observada anteriormente. Dependências não foram modificadas nem reinstaladas.
- Revisão React aplicada aos componentes alterados: estado financeiro validado em reducer puro, totais derivados sem efeitos e componentes/estilos reutilizados. `git diff --check` e links internos verificados. Não foram executados testes de interação/visuais no navegador; os testes financeiros exercitam as funções e o reducer reais.
- Não houve implementação de backend, banco, autenticação, persistência ou alteração de IDs/identidade visual, commit ou push. Os riscos conhecidos de colisão de IDs e perda de estado na recarga permanecem fora desta correção.

## 2026-11-09 — Direção de desenvolvimento progressivo

- Registrado o estágio inicial do projeto e a evolução por entregas pequenas, preservando o código e os fluxos existentes.
- Definido glassmorphism com tons de cinza e verde como direção visual provisória para futuras alterações, condicionada a legibilidade, contraste, responsividade e acessibilidade.
- Priorizados componentes reutilizáveis e validação incremental; nenhuma alteração de código ou estilos foi realizada nesta atualização.
- Backend, API, banco e autenticação real foram situados em etapas posteriores do roadmap, sem exigência imediata para evoluir a demonstração. Os requisitos de segurança continuam necessários antes do uso real.
- Atualizadas referências à organização do cofre: `docs/` é a raiz única e `docs/docs/` foi removida após backup externo verificado na tarefa anterior. O registro da auditoria abaixo foi preservado como histórico.
- Alteradas apenas as notas de visão geral, arquitetura, roadmap e este diário. `AGENTS.md` permanece inalterado: já orienta mudanças pequenas e consulta à visão geral.

## 2026-11-11 — Refinamento de Transações aguardando validação visual

Implementado o escopo aprovado com `frontend-design`: dois painéis reutilizam `SuperficieVidro`, fundo local usa `theme.glass`, formulário de cadastro permanece visível e com a mesma ordem de campos. Adicionados títulos semânticos, estado vazio com ícone e orientação sem ação duplicada, aviso de sessão temporária, tabela com rolagem interna focável, quebra de textos e números tabulares, cartões móveis opacos sem blur e ações com descrição no nome acessível e alvo mínimo de 44 px.

Edição mantém os handlers e validações existentes; campos receberam composição responsiva e indicação de obrigatoriedade, sem transformar o diálogo em formulário ou adicionar validação nativa ao envio. Erros aparecem em Alert dentro do diálogo, fora da área rolável dos campos, enquanto o Snackbar externo fica fechado. Ao abrir edição e após salvar com sucesso, mensagens locais antigas são limpas. Diálogos têm títulos associados, foco inicial explícito e preservam Escape e restauração do MUI; exclusão inclui fallback de foco no título do histórico se o acionador removido deixar o foco no body. Interação e anúncio assistivo ainda não foram executados no navegador.

Verificações executadas: `npm.cmd run test` passou com 22 testes; TypeScript local `node_modules/.bin/tsc.cmd -b` passou; build final `npm.cmd run build` passou, incluindo TypeScript após os últimos ajustes. Vite informou chunk principal de 568,03 kB (175,73 kB gzip), com aviso acima de 500 kB. `npm.cmd run lint` continua bloqueado por `SyntaxError: Invalid or unexpected token` ao carregar `@typescript-eslint/scope-manager/dist/lib/es2015.iterable.js`; não analisou a aplicação. Dependências não foram alteradas ou reinstaladas.

Revisão estática com `react-best-practices`: props tipadas, sem `any`, hooks no topo, ref de foco sem estado adicional, sem novos efeitos ou animações, composição MUI e callbacks financeiros preservados. `TemaProvider`, `SuperficieVidro`, dashboard, layouts, reducer, conversão, cálculos, datas e ordenação não foram alterados. Sem commit, push ou deploy.

Pendente: validação visual pelo usuário e execução do roteiro atualizado em `frontend/VALIDACAO_VISUAL.md`, nos dois temas e em todas as larguras/zoom previstos. Contraste composto, overflow real, retorno de foco, anúncio do alerta e desempenho móvel não foram comprovados por testes de funções ou build. A etapa permanece aguardando aprovação visual.

## 2026-11-10 — Redesign incremental de Início

Implementação aprovada com a skill `frontend-design`. Adicionados tokens tipados `theme.glass` em `TemaProvider.tsx`, o componente `SuperficieVidro` (Card MUI com fallback opaco e filtros condicionados a suporte) e `CartaoResumo`. Aplicação restrita a Início: fundo local cinza/grafite, quatro superfícies com blur de 8 px, saldo com borda esmeralda, padding responsivo e valores tabulares. Escala de espaçamento, temas, rotas, avisos, estado vazio e últimas cinco transações preservados. Nenhuma alteração em reducer, cálculos em centavos, formatação ou persistência.

Verificações: 22 testes passaram; TypeScript local (`tsc -b`) concluiu sem erros; `npm.cmd run build` passou. Build emitiu aviso de chunk principal de 559,61 kB (173,31 kB gzip), sem análise comparativa anterior que permita atribuir o tamanho ao redesign. `npm.cmd run lint` falhou ao carregar `@typescript-eslint/scope-manager/dist/lib/es2015.iterable.js` com erro de sintaxe, repetindo a limitação local já registrada; não concluiu a análise da aplicação. Não houve reinstalação de dependências.

Revisão estática conforme `react-best-practices`: componentes definidos fora da renderização, props tipadas sem `any`, composição MUI, ausência de estado/efeitos novos ou animações e identidade estável nos itens. Sem dependências novas, commit, push ou deploy. Build produziu artefatos locais ignorados pelo Git. A skill `frontend-design` criada na etapa anterior continua como arquivo não rastreado.

Limitações: não houve execução no navegador; contraste composto, fallback em navegador sem filtros, foco, responsividade e desempenho em dispositivo móvel ainda precisam ser conferidos. Testes de funções e compilação não comprovam esses aspectos. Roteiro atualizado em `frontend/VALIDACAO_VISUAL.md`; resumo e arquitetura atualizados para distinguir o dashboard implementado da direção visual futura.

## 2026-11-09 — Auditoria inicial e documentação

### Escopo e método

Leitura inicial de `AGENTS.md` e da visão geral encontrada em `docs/docs/00 - Visão Geral.md` (o caminho `docs/00 - Visão Geral.md` não existia no início). Nesta auditoria, `AGENTS.md` contém instruções e foi considerado conforme seu conteúdo atual. Inspeção da árvore, manifesto/lockfile presente, configuração frontend, todas as páginas, layouts, componentes, tipos, utilitários, tema, testes e roteiro visual; conferência de `backend/` e busca por persistência, HTTP, esquemas e migrations. Não foram lidos ou reproduzidos valores de credenciais ou dados financeiros reais.

### Principais descobertas

- Frontend React/TypeScript com Vite, React Router, Material UI e Emotion.
- CRUD de transações e painel funcionam sobre estado React, sem persistência financeira.
- Acesso/cadastro são demonstrativos; nenhuma conta, autenticação ou isolamento de servidor identificado.
- Categorias são texto livre; tela de gerenciamento é apenas informativa.
- Backend contém somente `.gitkeep`; PostgreSQL, Express, REST e JWT citados no README não possuem implementação identificada.
- Riscos: perda de dados na recarga/saída, ponto flutuante em dinheiro, IDs potencialmente repetidos, validação financeira local e pouca cobertura automatizada. Detalhes em [[01 - Arquitetura]].

### Verificação

- `npm test` e `npm run lint` inicialmente não iniciaram porque PowerShell bloqueou `npm.ps1`. Sem mudar política/configuração, foram usados os comandos equivalentes `npm.cmd`.
- `npm.cmd test` em `frontend`: 6 testes passaram, 0 falhas. Escopo exclusivo de validação de e-mail/cadastro, não de autenticação real ou finanças.
- `npm.cmd run lint`: falhou com `SyntaxError: Invalid or unexpected token` ao carregar `frontend/node_modules/@typescript-eslint/scope-manager/dist/lib/es2015.iterable.js`. A análise do código não foi concluída; o conteúdo da dependência local aparenta estar inválido. A causa não foi confirmada e nenhuma dependência foi reparada ou reinstalada.
- Build e servidor não executados para evitar geração de arquivos fora da documentação autorizada. Não houve instalação, migrations, conexão com banco, deploy ou Git push.
- Roteiro visual, execução no navegador, auditoria de dependências, integração externa e testes de produção não executados. Não há comprovação de comportamento visual ou segurança em ambiente publicado.

### Documentação produzida

Criadas as seis notas solicitadas diretamente em `docs/`, com estados de implementação, evidências por caminho, modelo de dados atual, regras financeiras, riscos e roadmap proposto. Notas antigas em `docs/docs/`, `AGENTS.md`, código, dependências e configurações preservados. Nenhuma migração de vault foi realizada.

### Informações não confirmadas

Infraestrutura/hospedagem, banco ou API fora do repositório, usuários reais, estratégia futura de autenticação, política monetária e de datas, backup, requisitos de negócio adicionais, prioridades aprovadas, prazos e execução histórica do checklist manual. Nenhum desses pontos foi apresentado como implementação existente.
