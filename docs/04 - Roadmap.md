# Roadmap do MVP

1. **Preparar o banco para categorias — concluído.** Migrations e exposição da Data API verificadas no Sandbox e no Development. Ver [[02 - Banco de Dados]].
2. **Integrar autenticação e categorias — concluído.** CRUD persistido com isolamento por conta e validação manual no React. Ver [[05 - Diário de Desenvolvimento]].
3. **Refinar visualmente o frontend.** Redesign de login, cadastro, dashboard e layout principal concluído e aprovado pelo usuário. A próxima etapa proposta é aplicar o padrão visual aprovado à página de Transações, seguida de Categorias e Metas. Ver [[00 - Visão Geral]] e o [registro da validação visual](../frontend/VALIDACAO_VISUAL.md).
4. **Integrar transações e resumo.** Proteger no banco os limites independentes de receitas e despesas antes de liberar escrita. Preservar centavos exatos, vínculo de categoria e ordem de cadastro.
5. **Integrar metas e aportes.** Proteger de forma atômica objetivo, reserva, acumulado e datas antes de liberar escrita. Preservar a independência do saldo.
6. **Publicar.** Após autorização, publicar no Cloudflare Pages e Workers, configurar origens e redirecionamentos e testar o fluxo publicado. Priorizar recursos gratuitos. Validar os fluxos e a interface conforme o [roteiro visual](../frontend/VALIDACAO_VISUAL.md).

Ver [[01 - Arquitetura]], [[03 - Regras Financeiras]] e [[05 - Diário de Desenvolvimento]].
