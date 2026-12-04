# Your Financial Control

## Estado oficial do MVP 1.0

O desenvolvimento funcional, a publicação e a validação em produção foram concluídos e aprovados. O escopo da versão 1.0 está congelado. Categorias, transações, metas e aportes persistem no Supabase, e a Visão geral é alimentada pelos dados da conta.

- [Aplicação oficial](https://yourfinancialcontrol.pages.dev), [endereço anterior](https://yfc-t9a.pages.dev) ativo por compatibilidade, [API](https://yfc-api.yfc-t9a.workers.dev) e [health check](https://yfc-api.yfc-t9a.workers.dev/health).
- Cloudflare Pages com Direct Upload, Cloudflare Workers Free confirmado no painel de faturamento e Supabase Free.
- 90 testes automatizados aprovados (22 no backend e 68 no frontend), 32 testes manuais finais em produção e 6 testes de autenticação pública aprovados.
- O novo endereço passou nos 11 testes manuais, incluindo cadastro, login, logout e persistência financeira.
- Temas claro e escuro, responsividade mobile, persistência e isolamento entre contas aprovados nos testes realizados.

A demonstração pública deve usar dados fictícios. A confirmação obrigatória de e-mail está temporariamente desativada, e o cadastro não verifica a propriedade do endereço informado. Veja [[01 - Arquitetura]] para as configurações publicadas e [[04 - Roadmap]] para as melhorias futuras.

## Histórico do desenvolvimento

## Direção atual do MVP

O desenvolvimento funcional do **MVP 1.0 está concluído**, com escopo funcional congelado. Categorias, Transações, Metas e Aportes persistem no Supabase, e a Visão geral usa os dados da conta. As quatro migrations estão aplicadas e validadas no Sandbox e no Development. O usuário aprovou Transações e Visão geral e, na etapa final, Metas e Aportes após 13 testes manuais no navegador com o Supabase Development real. Os temas claro e escuro também foram aprovados. As regras financeiras e a identidade visual foram preservadas. O MVP foi publicado no [Cloudflare Pages](https://yfc-t9a.pages.dev), com a [API no Cloudflare Workers](https://yfc-api.yfc-t9a.workers.dev). A configuração das URLs do Supabase Auth e a validação de cadastro público seguem pendentes. Consulte [[04 - Roadmap]].

A etapa de redesign visual do MVP de portfólio foi concluída. O usuário aprovou Login, Cadastro, Visão geral, Transações, Categorias e Metas nos temas claro e escuro. Com a aprovação de Metas, a próxima fase retoma a integração das funcionalidades financeiras com o backend Hono e o Supabase. A otimização do bundle e a auditoria completa de acessibilidade permanecem pendentes. Veja [[04 - Roadmap]], [[01 - Arquitetura]] e o [registro da validação visual](../frontend/VALIDACAO_VISUAL.md).

O Your Financial Control é um projeto de portfólio Full Stack Júnior. O frontend usa Supabase Auth e confirma a identidade em uma rota protegida da API Hono. O CRUD de categorias foi validado na interface com o Development. A Data API de transações também foi verificada no Development. Consulte [[01 - Arquitetura]] e [[04 - Roadmap]].

## Evolução das metas — 2026-11-13 (aprovação visual/funcional pendente)

Início apresenta a seção entre Evolução financeira e Últimas transações. Permite escolher qualquer meta, preservando o ID selecionado após renomeações/cadastros e escolhendo a primeira restante após exclusão. Mostra objetivo, reserva, acumulado, progresso e situação, SVG comparativo e tabela completa expansível de até 120 competências.

Planejado acumulado usa somente o roteiro de referência das configurações atuais; edições de objetivo/prazo recalculam meses anteriores e não há versionamento histórico. Realizado inclui reserva uma vez e aportes por data civil até hoje; meses futuros permanecem null, sem projeção, identificados por hachura e texto. Mês atual é parcial; não há julgamento de atraso. Metas vencidas e concluídas antecipadamente são preservadas, sem meses após o prazo. Valores inconsistentes tornam a seção indisponível.

Implementação em `utils/evolucaoMetas.ts` e `components/SecaoEvolucaoMetas.tsx`, sem novas dependências, timers, reducers ou mudanças no gráfico financeiro/página Metas. 59 testes, lint e build/TypeScript aprovados. Bundle principal: 633,09 kB (191,44 kB gzip); aviso acima de 500 kB permanece. Sem inspeção no navegador, medição de contraste ou leitor de tela; roteiro em `frontend/VALIDACAO_VISUAL.md`. Sem commit/push; aguardando aprovação visual e funcional.

## Evolução financeira — 2026-11-13 (aprovação visual/funcional pendente)

Início apresenta Evolução financeira entre Suas metas e Últimas transações: SVG nativo com receitas e despesas independentes nos últimos seis meses civis, incluindo o atual, e tabela acessível com valores exatos. Usa transações cadastradas na sessão, agrupadas pela data financeira, com meses ausentes zerados. Inclui datas futuras dentro do mês atual e exclui meses posteriores. Os cartões continuam com totais gerais, sem filtro. Metas/aportes não participam do gráfico.

Agregação pura em `utils/evolucaoFinanceira.ts`, com soma segura em centavos e calendário civil sem UTC; datas inválidas são contadas e avisadas. Erros monetários/overflow tornam a seção indisponível, sem resultados parciais. `SecaoEvolucaoFinanceira` reutiliza SuperficieVidro, cores do tema e a referência diária já obtida por Início; sem dependências, timers adicionais ou alterações de reducer/resumo. Linhas e marcadores diferentes complementam as cores. Sem animação ou filtros internos.

Verificação: 51 testes aprovados, lint e build/TypeScript aprovados. Bundle JS principal: 623,17 kB (189,08 kB gzip), mantendo aviso acima de 500 kB. Validação no navegador, contraste e leitor de tela pendentes conforme `frontend/VALIDACAO_VISUAL.md`. Sem commit/push.

## Visão Geral — seção Suas metas (2026-11-12)

A página Início apresenta até quatro metas, na ordem atual do estado, entre os cartões financeiros e Últimas transações. O componente independente SecaoSuasMetas mostra nome, objetivo, acumulado, percentual, barra acessível e situação; o link “Ver todas as metas” permanece disponível no estado vazio. Não há gráficos nem espaços reservados.

App fornece metas e aportes por props somente leitura. A apresentação reutiliza resumirMeta e formatarMoeda; useDataMetas foi extraído para frontend/src/hooks e é compartilhado por Início e Metas, preservando atualização na virada do dia, foco/visibilidade e limpeza de timer/listeners. Uma superfície glass externa adicional envolve cartões opacos, sem novos tokens. Reducer, cálculos, Transações, Categorias e navegação global não foram alterados. Dados continuam temporários e aportes independentes do saldo.

Verificação desta etapa: 44 testes aprovados, incluindo independência do estado financeiro; TypeScript (npx.cmd --no-install tsc -b) e build aprovados. Bundle principal: 617,01 kB (187,03 kB gzip), com aviso acima de 500 kB. Lint não concluiu: SyntaxError no carregamento de node_modules/@typescript-eslint/scope-manager/dist/lib/es2015.iterable.js. Dependências não foram reinstaladas. Revisão estática React: props tipadas, chaves por ID, resumo derivado sem estado duplicado, seção/títulos semânticos, progresso nomeado e hook com limpeza. Sem inspeção no navegador ou testes automatizados de componentes/hook; aprovação visual e funcional pendente. Sem commit ou push.


## Atualização — Metas em memória (2026-11-12)

Implementada a página `/metas`, com entrada na sidebar, CRUD de metas, aportes e exclusão individual com confirmação. Metas usam reducer independente, centavos inteiros seguros, calendário civil e planejamento mensal exato. Os detalhes distinguem planejamento de referência (objetivo menos reserva inicial no período completo das configurações atuais) e restante atualizado (acumulado e meses ainda disponíveis). Aportes não alteram receitas, despesas, saldo ou transações. Dados são temporários e apagados na recarga/saída. Ver regras e diário. Validação visual/funcional pelo usuário continua pendente; testes de funções não comprovam interface.

Auditoria inicial: 2026-11-09. Escopo: código e arquivos locais; sem consulta a produção ou dados reais.

## Objetivo e estado atual

Aplicação web para registrar receitas e despesas e acompanhar saldo e histórico. A autenticação usa o Supabase Auth e o catálogo de categorias vem da API Hono.

O projeto está em estágio inicial e será desenvolvido progressivamente. A prioridade é preservar o código e os fluxos existentes, entregando melhorias pequenas e verificáveis. O [[04 - Roadmap]] acompanha a API inicial, o banco de desenvolvimento e as etapas de integração e autenticação.

## Identidade visual oficial e direção de evolução

- Evoluir incrementalmente, reutilizando componentes e padrões existentes antes de introduzir novas abstrações ou reescrever telas.
- Priorizar responsividade, navegação por teclado, foco visível, legibilidade e acessibilidade em cada entrega.
- Preservar como referências oficiais o fundo `fundo-yfc-ondas.webp`, o componente `FundoYFC`, a paleta de cinza/grafite e verde esmeralda nos dois temas, os efeitos de iluminação e as variantes `acesso` e `painel` de `SuperficieVidro`. No layout autenticado, a iluminação ligada à rolagem e a sidebar flutuante integram esse padrão.
- Aplicar transparência e desfoque somente quando preservarem contraste e leitura, especialmente de valores financeiros, campos e mensagens. Prever superfícies opacas quando necessário e não depender apenas de cor para comunicar receita, despesa ou erro.

Em 2026-11-10, a primeira aplicação dessa direção foi implementada em Início: tokens tipados `theme.glass`, superfícies translúcidas com fallback opaco e cartões de resumo reutilizáveis. Em 2026-11-11, Transações passou a reutilizar `SuperficieVidro` nos painéis de cadastro e histórico, com refinamentos de tabela, cartões móveis e diálogos. Tema e superfície compartilhada não foram alterados nessa extensão. A validação visual no navegador e a aprovação visual de Transações continuam pendentes; a evolução deve permanecer gradual nos dois temas e em diferentes tamanhos de tela.

Na Etapa 7.1, `backend/` ganhou uma API inicial em Hono e TypeScript com execução local em Node.js e rota `GET /health`. Agora, `GET /api/v1/me` valida tokens do Supabase Auth e devolve o ID autenticado. A migration inicial PostgreSQL foi aplicada no Supabase Cloud de desenvolvimento na Etapa 7.2.3. Os comandos estão em [backend/README.md](../backend/README.md).

## Tecnologias confirmadas

Em `frontend/package.json`: React e React DOM, TypeScript, Vite e plugin React, React Router DOM, Material UI, Emotion, ESLint e plugins de TypeScript/React. Os testes usam `node:test` e `node:assert/strict`. Há `frontend/package-lock.json`; as faixas do manifesto não equivalem necessariamente às versões instaladas.

## Funcionalidades e classificação

| Recurso | Estado | Evidência |
| --- | --- | --- |
| Criar, listar, editar e excluir transações autenticadas | Integração aprovada no navegador com o Supabase Development real | `frontend/src/Painel.tsx`, `backend/src/transacoes.ts` |
| Receitas, despesas, saldo e cinco registros mais recentemente cadastrados | Implementado | `frontend/src/pages/Inicio.tsx` |
| Layout responsivo, menu lateral, cartões no celular e tabela em telas maiores | Implementado no código; validação visual não executada nesta auditoria | `frontend/src/layouts/LayoutPrincipal.tsx`, `frontend/src/components/Sidebar.tsx`, `frontend/src/pages/Transacoes.tsx` |
| Tema claro/escuro com preferência salva | Implementado | `frontend/src/theme/TemaProvider.tsx` |
| Acesso e cadastro | Integrados ao Supabase Auth, com restauração de sessão e suporte à confirmação por e-mail | `frontend/src/pages/Acesso.tsx`, `frontend/src/pages/Cadastro.tsx` |
| Categorias de Receita/Despesa | CRUD integrado com persistência, normalização e unicidade no PostgreSQL | `frontend/src/pages/Categorias.tsx`, `backend/src/categorias.ts` |
| Associação de categorias | Seleção por tipo em transações. Renomeação refletida por projeção. Exclusão e mudança de tipo bloqueadas para categorias usadas na aba | `frontend/src/Painel.tsx`, `frontend/src/utils/estadoFinanceiro.ts` |
| Backend REST | Rotas de saúde, identidade e CRUD de categorias e transações com erros JSON | `backend/src/app.ts`, `backend/src/categorias.ts`, `backend/src/transacoes.ts` |
| Banco PostgreSQL | Migrations do modelo financeiro, de categorias e de transações aplicadas no Sandbox e no Development | [[02 - Banco de Dados]] |
| JWT e isolamento por usuário na aplicação | Identidade verificada em `/api/v1/me`, catálogo por conta e isolamento validado com RLS no PostgreSQL | `frontend/src/Painel.tsx`, `backend/src/autenticacao.ts` |

## Qualidade e limites

Categorias reutiliza os painéis `SuperficieVidro` e `theme.glass`. A interface distingue carregamento, erro e catálogo vazio. As transações guardam `categoriaId`; o nome é derivado para exibição e um vínculo indisponível preserva histórico e totais. Consulte [[05 - Diário de Desenvolvimento]] para os testes e `frontend/VALIDACAO_VISUAL.md` para o roteiro visual.

Os valores financeiros agora usam `valorCentavos` com inteiros seguros, rejeição de frações de centavo e limites por lançamento e total. Operações monetárias inválidas preservam os dados anteriores. Ver [[03 - Regras Financeiras]]. A suíte reúne testes de acesso/cadastro e testes financeiros das funções e reducer utilizados pela aplicação. Ela não comprova interação visual ou autenticação real. `frontend/VALIDACAO_VISUAL.md` reúne roteiros e resultados de validação. Resultados e limitações estão em [[01 - Arquitetura]] e [[05 - Diário de Desenvolvimento]].

## Instruções do projeto

`AGENTS.md` orienta consultar documentação e código antes de recomendar mudanças, preservar padrões e comportamento, explicar alterações, executar testes disponíveis e atualizar documentação. Exige português do Brasil, proteção de segredos e dados financeiros, atenção a precisão monetária e isolamento por usuário e autorização para operações restritas. Não presumir que planos estejam implementados. O projeto é desenvolvido em dois computadores; não instalar dependências nem executar operações Git restritas sem autorização.

## Mapa das notas

- [[01 - Arquitetura]]: estrutura, rotas, segurança e testes.
- [[02 - Banco de Dados]]: modelo PostgreSQL, evidências da aplicação e modelo em memória.
- [[03 - Regras Financeiras]]: cálculos e validações efetivamente encontrados.
- [[04 - Roadmap]]: propostas priorizadas, sem compromisso de entrega.
- [[05 - Diário de Desenvolvimento]]: registro e limites da auditoria.

`docs/` é a única raiz do cofre Obsidian, com configurações em `docs/.obsidian/`. A documentação antiga de `docs/docs/` foi preservada em backup externo antes da remoção da pasta duplicada. O histórico da auditoria permanece em [[05 - Diário de Desenvolvimento]].
