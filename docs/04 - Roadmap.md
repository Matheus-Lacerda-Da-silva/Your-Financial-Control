# Roadmap do MVP

1. **Preparar o banco para categorias — concluído.** Migrations e exposição da Data API verificadas no Sandbox e no Development. Ver [[02 - Banco de Dados]].
2. **Integrar autenticação e categorias — concluído.** CRUD persistido com isolamento por conta e validação manual no React. Ver [[05 - Diário de Desenvolvimento]].
3. **Refinar visualmente o frontend — concluído.** Login, Cadastro, Visão geral, layout principal, Transações, Categorias e Metas foram aprovados pelo usuário. A próxima fase do MVP retoma a integração financeira com o backend e o Supabase, começando por transações e resumo. A otimização do bundle e a auditoria completa de acessibilidade seguem pendentes. Ver [[00 - Visão Geral]] e o [registro da validação visual](../frontend/VALIDACAO_VISUAL.md).
4. **Integrar Transações e Visão geral — concluído.** Os 13 testes manuais no navegador com o Supabase Development real passaram. O usuário aprovou a integração e os temas claro e escuro. Ver [[05 - Diário de Desenvolvimento]].
5. **Integrar Metas e Aportes — próxima implementação.** Proteger de forma atômica objetivo, reserva, acumulado e datas antes de liberar escrita. Preservar a independência do saldo.
6. **Publicar.** Após autorização, publicar no Cloudflare Pages e Workers, configurar origens e redirecionamentos e testar o fluxo publicado. Priorizar recursos gratuitos. Validar os fluxos e a interface conforme o [roteiro visual](../frontend/VALIDACAO_VISUAL.md).

Ver [[01 - Arquitetura]], [[03 - Regras Financeiras]] e [[05 - Diário de Desenvolvimento]].
