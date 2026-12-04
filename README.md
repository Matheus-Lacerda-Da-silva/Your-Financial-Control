# Your Financial Control

![MVP 1.0 publicado](https://img.shields.io/badge/MVP%201.0-publicado-087f5b)
![Testes automatizados aprovados](https://img.shields.io/badge/testes%20automatizados-90%20aprovados-087f5b)

Aplicação web de controle financeiro pessoal desenvolvida para apresentação acadêmica e portfólio Full Stack. Permite registrar receitas e despesas, acompanhar o saldo e planejar metas com aportes.

**MVP 1.0 publicado e aprovado.** O desenvolvimento funcional, a publicação e a validação em produção foram concluídos. O escopo da versão 1.0 está congelado.

[Acessar a aplicação](https://yourfinancialcontrol.pages.dev) · [API pública](https://yfc-api.yfc-t9a.workers.dev) · [Health check](https://yfc-api.yfc-t9a.workers.dev/health)

O [endereço anterior](https://yfc-t9a.pages.dev) segue ativo por compatibilidade.

## Funcionalidades

- Cadastro e acesso com e-mail e senha, restauração de sessão e logout.
- Visão geral com receitas, despesas, saldo, lançamentos recentes e evolução financeira.
- Cadastro, edição e exclusão de categorias e transações.
- Cadastro, edição e exclusão de metas, registro e exclusão de aportes e acompanhamento do progresso.
- Interface responsiva com temas claro e escuro.

## Tecnologias e arquitetura

O frontend usa React, TypeScript, Vite, React Router e Material UI. O backend é uma API REST em Hono e TypeScript. A mesma aplicação Hono roda em Node.js no desenvolvimento e em Cloudflare Workers na publicação. O Supabase fornece Auth, Data API e PostgreSQL.

```mermaid
flowchart LR
    Pages["Cloudflare Pages"] -->|Entrega a SPA| Browser["Navegador · React"]
    Browser <-->|Cadastro, login e sessão por HTTPS| Auth["Supabase Auth"]
    Browser -->|REST por HTTPS e Bearer JWT| API["Hono · Cloudflare Workers"]
    API -->|Valida o token com auth.getUser| Auth
    API -->|HTTPS com JWT do usuário| Data["Supabase Data API"]
    Data -->|Papel authenticated com RLS| DB["PostgreSQL · yfc_privado"]
```

## Organização do repositório

| Diretório | Conteúdo |
| --- | --- |
| [frontend/](frontend/) | Interface React, serviços HTTP, regras de apresentação e testes. |
| [backend/](backend/) | API Hono, adaptador Node, entrypoint do Worker e testes. |
| [supabase/](supabase/) | Configuração local, quatro migrations e verificadores do banco. |
| [docs/](docs/) | Notas do Obsidian com arquitetura, regras, roadmap e histórico. |

## Dados, autenticação e segurança

Categorias, transações, metas e aportes persistem no PostgreSQL, no schema `yfc_privado`. Uma transação referencia uma categoria do mesmo proprietário e tipo. Um aporte pertence a uma meta do mesmo proprietário.

O React usa o SDK do Supabase para autenticação. Antes de liberar o painel, consulta `GET /api/v1/me` e compara a identidade devolvida com a sessão. O Hono valida o Bearer nas rotas protegidas e usa a chave publicável e o JWT do usuário nas chamadas à Data API. Os grants delimitam as operações do papel `authenticated` e as políticas de Row Level Security (RLS) restringem os registros ao proprietário. O CORS aceita a origem oficial do Pages e a origem local autorizada.

## Regras financeiras

- Valores em reais são representados em centavos inteiros, com validação de precisão e limites na aplicação e armazenamento em `bigint` no banco. Entradas com fração de centavo são recusadas.
- Receitas somam ao saldo e despesas são subtraídas. Os totais usam os lançamentos da conta.
- Categorias vinculadas a transações não podem ser excluídas nem ter seu tipo alterado enquanto houver vínculos.
- Aportes são positivos e limitados ao valor restante da meta. Reserva e aportes compõem o progresso da meta e são independentes do saldo de transações.

## Execução local

Use Node.js 24 ou superior, npm e acesso autorizado a um projeto Supabase de desenvolvimento preparado com as quatro migrations e com `yfc_privado` exposto na Data API. Use um ambiente de desenvolvimento para os testes manuais.

Na raiz do repositório, copie os modelos com PowerShell:

```powershell
if (!(Test-Path backend/.env)) { Copy-Item backend/.env.example backend/.env }
if (!(Test-Path frontend/.env.local)) { Copy-Item frontend/.env.example frontend/.env.local }
```

Preencha os arquivos locais conforme a tabela. Use a mesma URL e chave publicável do Supabase nos dois serviços. Mantenha os arquivos preenchidos fora do controle de versão.

| Arquivo | Variável | Finalidade |
| --- | --- | --- |
| `backend/.env` | `SUPABASE_URL` | URL HTTPS do projeto Supabase. |
| `backend/.env` | `SUPABASE_PUBLISHABLE_KEY` | Chave publicável do projeto. |
| `backend/.env` | `FRONTEND_ORIGINS` | Origens permitidas no CORS, separadas por vírgula. Em desenvolvimento, use `http://localhost:5173`. |
| `backend/.env` | `PORT` | Porta opcional do servidor Node. O padrão é `3000`. |
| `frontend/.env.local` | `VITE_SUPABASE_URL` | URL HTTPS do projeto Supabase. |
| `frontend/.env.local` | `VITE_SUPABASE_PUBLISHABLE_KEY` | Chave publicável incorporada ao frontend. |
| `frontend/.env.local` | `VITE_API_URL` | URL da API. Em desenvolvimento, use `http://127.0.0.1:3000`. |

Execute em dois terminais, ambos a partir da raiz do repositório:

```powershell
# Terminal 1
cd backend
npm.cmd ci
npm.cmd run dev
```

```powershell
# Terminal 2
cd frontend
npm.cmd ci
npm.cmd run dev
```

Abra [http://localhost:5173](http://localhost:5173). O health check local responde em [http://127.0.0.1:3000/health](http://127.0.0.1:3000/health).

## Testes e validação

Com as dependências instaladas, rode as suítes da raiz:

```powershell
npm.cmd --prefix backend test
npm.cmd --prefix frontend test
```

| Validação oficial | Resultado |
| --- | --- |
| Testes automatizados | **90 aprovados** — 22 no backend e 68 no frontend. |
| Testes manuais finais em produção | **32 aprovados**. |
| Testes de autenticação pública | **6 aprovados**. |
| Validação do novo endereço | **11 de 11 testes manuais aprovados**, incluindo cadastro, login, logout e persistência financeira. |
| Banco e isolamento | Quatro migrations aplicadas e validadas. Persistência financeira e isolamento entre contas aprovados nos testes realizados. |
| Interface | Temas claro e escuro e responsividade mobile aprovados. Console sem erros ou avisos na última rodada de reprodução. |

## Infraestrutura e planos gratuitos

O frontend é publicado no Cloudflare Pages via Direct Upload a partir de `frontend/dist`. A API `yfc-api` é publicada com Wrangler no Cloudflare Workers. A autenticação e o banco usam o Supabase Development existente. A publicação usa Cloudflare Pages, Workers Free e Supabase Free. No Supabase Auth, o provedor Email está habilitado, a Site URL é `https://yourfinancialcontrol.pages.dev` e os redirecionamentos cadastrados são `https://yourfinancialcontrol.pages.dev/acesso`, `https://yfc-t9a.pages.dev/acesso` e `http://localhost:5173/acesso`. O CORS permite os dois endereços públicos e `http://localhost:5173`.

| Serviço | Limites relevantes |
| --- | --- |
| Cloudflare Pages Free | Até 25 MiB por arquivo estático e até 500 builds por mês no serviço de build do Pages. O projeto gera o build localmente. [Limites do Pages](https://developers.cloudflare.com/pages/platform/limits/) |
| Cloudflare Workers Free | Até 100 mil requisições por dia e 10 ms de CPU por invocação. [Limites do Workers](https://developers.cloudflare.com/workers/platform/limits/) |
| Supabase Free | Banco de até 500 MB, 50 mil usuários ativos mensais e possibilidade de pausa após uma semana de inatividade. [Planos do Supabase](https://supabase.com/pricing) |

## Limitações e melhorias futuras

- A confirmação obrigatória de e-mail está temporariamente desativada. O cadastro não verifica a propriedade do endereço informado. Use dados fictícios no ambiente público de demonstração.
- Otimizar o bundle JavaScript e realizar uma auditoria completa de acessibilidade ficam para depois da versão 1.0.
- Ocorrências anteriores de HTTP 400 e avisos relacionados a `aria-hidden` não foram reproduzidas na última validação. A causa permanece sem confirmação e não há correção de código atribuída a essas ocorrências.
- As cotas e a política de inatividade dos serviços gratuitos podem afetar a disponibilidade da demonstração.

## Capturas de tela

As imagens versionadas são ativos visuais, sem capturas adequadas da aplicação. Para uma próxima revisão do README, vale registrar a Visão geral em desktop nos temas claro e escuro, Transações ou Metas em um viewport mobile e uma tela de Metas com progresso e aportes. Use uma conta de demonstração com dados fictícios.

O histórico e os detalhes técnicos estão nas [notas do projeto](docs/).
