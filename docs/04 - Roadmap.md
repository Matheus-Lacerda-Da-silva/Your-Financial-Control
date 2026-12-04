# Roadmap do MVP

1. **Preparar o banco para categorias — concluído.** Migrations e exposição da Data API verificadas no Sandbox e no Development. Ver [[02 - Banco de Dados]].
2. **Integrar autenticação e categorias — concluído.** CRUD persistido com isolamento por conta e validação manual no React. Ver [[05 - Diário de Desenvolvimento]].
3. **Refinar visualmente o frontend — concluído.** Login, Cadastro, Visão geral, layout principal, Transações, Categorias e Metas foram aprovados pelo usuário. A próxima fase do MVP retoma a integração financeira com o backend e o Supabase, começando por transações e resumo. A otimização do bundle e a auditoria completa de acessibilidade seguem pendentes. Ver [[00 - Visão Geral]] e o [registro da validação visual](../frontend/VALIDACAO_VISUAL.md).
4. **Integrar Transações e Visão geral — concluído.** Os 13 testes manuais no navegador com o Supabase Development real passaram. O usuário aprovou a integração e os temas claro e escuro. Ver [[05 - Diário de Desenvolvimento]].
5. **Integrar Metas e Aportes — concluído.** Os 13 testes manuais no navegador com o Supabase Development real passaram. O usuário aprovou os temas claro e escuro. As quatro migrations estão aplicadas e validadas no Sandbox e no Development.
6. **Publicar e validar na Cloudflare — concluído.** [Frontend oficial](https://yourfinancialcontrol.pages.dev) no Pages, [API](https://yfc-api.yfc-t9a.workers.dev) no Workers Free e Supabase Free confirmados. URLs de autenticação configuradas, 32 testes manuais finais em produção e 6 testes de autenticação pública aprovados. O [endereço anterior](https://yfc-t9a.pages.dev) segue ativo por compatibilidade. Os 11 testes manuais do novo endereço foram aprovados. Ver [[05 - Diário de Desenvolvimento]].

O desenvolvimento funcional do **MVP 1.0 está concluído e o escopo funcional está congelado**. O desenvolvimento e a validação em produção estão encerrados.

Ver [[01 - Arquitetura]], [[03 - Regras Financeiras]] e [[05 - Diário de Desenvolvimento]].

## Melhorias futuras

- Otimizar o bundle JavaScript.
- Realizar uma auditoria completa de acessibilidade.
- Revisar a confirmação de e-mail antes de ampliar o uso da demonstração. A confirmação obrigatória está temporariamente desativada e o cadastro não verifica a propriedade do endereço informado. Use dados fictícios no ambiente público.
- Acompanhar as cotas dos planos gratuitos. O [README](../README.md#infraestrutura-e-planos-gratuitos) consolida os limites oficiais.
