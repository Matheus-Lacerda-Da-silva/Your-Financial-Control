# Validação visual do YFC

## Dashboard e layout principal — redesign de 2026-12-01

**Concluído e aprovado pelo usuário após validação manual no navegador.**

### Validação manual confirmada pelo usuário

- Fundo oficial reutilizado e identidade consistente com login e cadastro, com glassmorphism nos cartões e na sidebar.
- Iluminação esmeralda acompanhando a rolagem nos dois sentidos. Sidebar flutuante e fixa no desktop, com Tema e Sair na parte inferior.
- Temas claro e escuro, responsividade móvel e compactação dos espaços aprovados.
- Dashboard preenchido validado com transações, valores financeiros e gráfico. Checklist manual concluído.

### Verificações automatizadas

- Chrome headless com sessão e API simuladas. A Visão geral foi verificada vazia e com duas transações, uma meta e um aporte criados pela interface. Foram conferidos os valores de receita (R$ 120,50), despesa (R$ 20,25) e saldo (R$ 100,25), além do aporte de R$ 22,40.
- Os dois temas foram conferidos em 320, 375, 768, 899, 900, 1024, 1440 e 1920 px, nos estados vazio e preenchido. A tabela de evolução da meta foi expandida e a nova altura de rolagem foi reconhecida.
- O fundo permanece fixo. A iluminação foi conferida no topo, no meio, no fim e na volta. Em Categorias, com altura suficiente para a página caber na viewport, e com movimento reduzido, o halo ficou à esquerda.
- Foram exercitados menu móvel com Enter e Escape, retorno do foco ao acionador, link de salto, seleção da rota, acesso às quatro páginas, troca de tema e saída. O fallback opaco foi conferido ao remover a regra de suporte ao desfoque durante o ensaio.
- No painel preenchido, amostras de contraste sobre o fundo composto a 1440 px, no topo, no meio e no fim, ficaram em pelo menos 4,79:1 no texto normal e 4,39:1 nas séries dos gráficos no tema claro. No escuro, os mínimos foram 6,20:1 e 6,62:1, respectivamente. A checagem de 200% foi uma simulação com zoom CSS. Zoom nativo, leitor de tela e auditoria completa dos estados de interação seguem sem resultado específico documentado.
- A regressão visual do login e cadastro cobriu os dois temas e seis larguras, com a ida e a volta da iluminação verificadas a 1440 px. O login e a saída usaram respostas simuladas.
- Em uma janela de 320 px com a barra de rolagem clássica do Windows, a largura mínima de 320 px da autenticação já causava rolagem horizontal quando a barra ocupava 15 px. As telas públicas foram conferidas com 320 px úteis. O painel passou também na janela de 320 px com barra clássica.
- Na reexecução de encerramento, os 68 testes passaram, assim como o lint e o build com TypeScript. O JS principal tem 867,35 kB (253,40 kB gzip), com aviso do Vite acima de 500 kB.

### Roteiro de regressão do painel

1. Comparar Visão geral com login e cadastro nos dois temas. Conferir as ondas, a transparência dos cartões, a diferença discreta do saldo, a seleção da sidebar e a visibilidade dos textos e ícones.
2. Rolar até o fim e voltar. Confirmar que só o halo se desloca e a sidebar desktop permanece a 20 px das bordas. Repetir com movimento reduzido e em uma página que caiba na viewport.
3. Conferir 320, 375, 768, 1024, 1440 e 1920 px, além da transição 899/900 px. Aplicar zoom real de 200% no navegador. Verificar foco visível por teclado, menu, Escape, retorno de foco, Tema e Sair.
4. Em ambiente isolado, conferir o painel vazio e com receita, despesa, meta e aporte. Comparar valores do resumo com gráficos, legendas e tabelas. Abrir o seletor da evolução das metas, expandir a tabela e verificar a rolagem horizontal dentro dela quando necessária.
5. Revisar o contraste em posições diferentes do halo, em estados de hover, foco, seleção e erro. Conferir os anúncios do menu e das regiões de gráfico e tabela com leitor de tela.

## Correção de cores SVG — Evolução das metas (2026-11-13)

Falha observada pelo usuário: linhas invisíveis e marcadores pretos sobre grafite, inclusive na referência de meta futura. Causa reproduzida no MUI instalado: `sx` preserva literalmente `stroke: 'text.secondary'` e `fill: 'success.main'`, que não são cores CSS válidas. Sem pintura válida, SVG usa stroke none e fill preto. CSS global não define regras SVG concorrentes. As polylines existem e as coordenadas válidas ficam em x=24..576 (ou 300 para mês único), y=16..184, dentro do viewBox 600x200; marcadores também cabem.

Correção restrita ao componente: cores do tema em `sx.color`, atributos SVG `stroke="currentColor"` e `fill="currentColor"`, conforme o gráfico financeiro funcional. Aplicado às séries, marcadores, grade, divisor futuro e hachura; espessuras e tracejados explícitos. Legenda usa os mesmos tokens text.secondary/success.main. Nenhuma alteração de domínio, escala, coordenadas ou filtro de realizado futuro.

Verificações: 59 testes, lint e build/TypeScript aprovados. JS principal 633,30 kB (191,46 kB gzip), aviso acima de 500 kB permanece. Reprodução de renderização estática com MUI/React confirmou cores resolvidas e atributos currentColor nos dois temas; não substitui validação no navegador.

- Repetir as capturas nos temas claro/escuro: planejado neutro tracejado com quadrados; realizado esmeralda contínuo com círculos, sem marcadores pretos.
- Conferir meta futura com linha planejada conectando os pontos e ausência integral de realizado. Meta com um único mês tem apenas marcadores, pois não há dois pontos para formar segmento.
- Conferir parcial/concluída e séries coincidentes, hachura futura, legenda e tabela inalteradas. No inspetor, confirmar cores CSS resolvidas e stroke/fill currentColor nas séries/marcadores.
- Medir contraste das séries sobre o fundo composto (mínimo 3:1) e texto (4,5:1), em 320/375/768/1024/1440 px e zoom 200%. Aprovação visual continua pendente; não houve inspeção no navegador nesta correção.

## Evolução das metas — 2026-11-13 (execução e aprovação pendentes)

Usar somente dados fictícios. Testes de funções e build não comprovam interface/acessibilidade.

- Conferir seção abaixo de Evolução financeira e acima de Últimas transações. Sem metas, conferir orientação e link /metas.
- Criar várias metas, inclusive nomes repetidos/longos. Conferir primeira seleção, identificação por nome/prazo/objetivo e resumo correspondente. Selecionar outra, renomear e cadastrar nova: preservar ID escolhido. Excluir selecionada: escolher primeira restante; excluir todas: vazio. Conferir retorno à página e seleção inicial local sem persistência.
- Comparar objetivo, reserva, acumulado, percentual e situação com a página Metas. Reserva zero/parcial/integral, centavos, meta de um mês e conclusão antecipada. Reserva deve entrar uma única vez; primeiro planejado inclui primeira parcela de referência.
- Registrar aportes fora da ordem de data, vários no mesmo mês e meses sem aporte. Excluir aporte e editar objetivo/prazo: conferir atualização e aviso de que a referência histórica é recalculada com configurações atuais. Roteiro restante não pode substituir a referência.
- Com datas controladas, conferir início futuro inclusive no mês atual (sem realizado), mês parcial (até hoje), meses futuros null com hachura/texto e conclusão antecipada sem linha realizada projetada. Conferir vencida sem competências adicionais; conclusão integral pela reserva mantém situação do domínio. Não alterar relógio de ambiente pessoal para testar.
- Conferir dezembro/janeiro, bissextos e virada do dia/mês com página aberta, retorno de foco/visibilidade. Não há timer adicional.
- Conferir meta de 120 meses: linhas mantêm todos os meses, no máximo quatro rótulos no celular e oito a partir de sm. Expandir tabela e contar 120 competências. Pontos monetários não têm rótulos sobrepostos; escala começa em zero e termina no objetivo.
- Em ambiente controlado, fornecer aporte futuro, data inválida, valor inválido, duplicidade ou overflow: conferir indisponibilidade sem dados parciais. Formulários/reducers normais já rejeitam esses casos; não alterar suas regras para testar.
- Testar claro/escuro em 320, 375, 768, 1024 e 1440 px e zoom 200%, incluindo transições 599/600, 899/900 e 1199/1200. Conferir seletor/menu com nome longo, valores elevados, rótulos legíveis e rolagem horizontal restrita à tabela. Trocar meta deve recolher a tabela.
- Usar Tab/Shift+Tab, Enter/Espaço e setas no seletor; Escape fecha opções. Conferir foco visível no seletor, summary e região da tabela; expansão anunciada nativamente. Com leitor de tela, conferir título/nome/descrição SVG, resumo anunciado, caption e cabeçalhos por coluna/linha, e futuros como “Ainda não ocorrido”.
- Medir contraste composto de texto 4,5:1 e gráficos essenciais 3:1. Planejado neutro tracejado/quadrados, realizado esmeralda contínuo/círculos, futuro hachurado e descrito textualmente. Conferir fallback opaco, ausência de filtros internos/animação e rolagem móvel com sete superfícies externas glass em Início.
- Conferir que aportes não alteram cartões financeiros, gráfico financeiro, transações ou categorias; todas as ações permanecem na página Metas existente.

Verificações automatizadas: 59 testes, lint e build/TypeScript aprovados; git diff --check aprovado. Bundle principal 633,09 kB (191,44 kB gzip), aviso acima de 500 kB. Sem execução no navegador, medição de contraste ou leitor de tela nesta entrega.

## Evolução financeira — 2026-11-13 (execução e aprovação pendentes)

Usar somente dados fictícios. Testes de funções e build não comprovam aparência, acessibilidade ou interação.

- Conferir posição entre Suas metas e Últimas transações; explicações de totais gerais dos cartões, janela de seis meses e futuros do mês atual.
- Sem registros e com registros somente fora da janela, conferir estado vazio, link para Transações e tabela com seis meses zerados.
- Criar receita de R$ 0,10 e outra de R$ 0,20 no mesmo mês e despesa de R$ 0,30: tabela deve mostrar R$ 0,30 nas duas séries, sem compensação nem estado vazio. Conferir linhas sobrepostas distinguíveis por marcadores.
- Registrar primeiro/último dia da janela, um dia anterior, data futura dentro do mês atual e primeiro dia do mês seguinte. Apenas os registros na janela entram; últimos cadastrados continuam em ordem de cadastro, gráfico por data financeira.
- Editar valor, tipo e mês; excluir e retornar a Início. Conferir atualização da tabela/gráfico e cartões gerais preservando suas regras. Criar/aportar/excluir metas não deve alterar o gráfico.
- Com referência controlada, conferir dezembro/janeiro, virada do mês com página aberta, retorno de foco/visibilidade e ausência de timers adicionais. Não alterar relógio em ambiente de uso pessoal para testar.
- Em ambiente controlado, fornecer data inexistente: conferir aviso com contagem e resultados somente de datas válidas; se todas inválidas, manter aviso junto do vazio. Fornecer valor inválido ou soma mensal acima do limite: conferir indisponibilidade sem tabela/gráfico parcial. O formulário normal rejeita inconsistências monetárias antes de chegarem à seção.
- Conferir escala compartilhada linear de zero ao máximo com um centavo, valores iguais, uma série zerada e valores próximos do limite seguro. Valores exatos ficam na tabela; não há rótulos monetários sobre cada ponto.
- Validar claro/escuro em 320, 375, 768, 1024 e 1440 px, transições 599/600, 899/900 e 1199/1200 e zoom 200%. Conferir textos sem cortes, meses legíveis e rolagem restrita à tabela em valores extensos.
- Usar Tab/Shift+Tab para link e região da tabela; conferir foco visível e rolagem por teclado. Com leitor de tela, conferir título h2, nome/descrição do SVG, caption, cabeçalhos e valores das seis linhas. Cores são complementadas por legenda e estilos de linha/marcador.
- Medir contraste composto: texto normal 4,5:1, gráficos essenciais 3:1. Conferir fallback opaco de SuperficieVidro, sem filtros internos/animação. Início passa a ter seis superfícies externas com blur; avaliar rolagem móvel.

Verificações automatizadas: 51 testes, lint e build/TypeScript aprovados. Bundle JS: 623,17 kB (189,08 kB gzip), com aviso acima de 500 kB. Navegador, contraste e leitor de tela ainda não verificados.

## Suas metas na Visão Geral — 2026-11-12 (validação pendente)

Usar somente dados fictícios. Este roteiro não comprova execução no navegador.

- Sem metas, conferir título, orientação para “Nova meta” na página Metas e link “Ver todas as metas” para /metas. Repetir com e sem transações.
- Criar cinco metas com nomes distintos; conferir apenas as quatro primeiras na ordem do estado, sem reordenação ou mutação. O link deve mostrar todas na página Metas. Excluir uma das quatro e conferir a entrada da quinta.
- Conferir objetivo, acumulado (reserva inicial mais aportes vinculados), percentual e situação contra a página Metas. Testar zero, progresso parcial, 100% e meta incompleta próxima de 100% (não deve arredondar para conclusão).
- Conferir Planejada, Em andamento, Concluída e Prazo encerrado com datas controladas. Manter a página aberta na virada do dia, retornar à aba/janela e navegar entre Início e Metas; conferir atualização e ausência de timers/listeners acumulados.
- Criar/editar meta, registrar/excluir aporte e excluir meta; retornar ao Início e conferir atualização. Anotar receitas, despesas, saldo e últimas cinco transações antes/depois: devem permanecer iguais, inclusive com saldo negativo.
- Repetir nos temas claro/escuro em 320, 375, 768, 1024 e 1440 px, transições 599/600, 899/900 e 1199/1200 px e zoom 200%. Conferir uma coluna abaixo de md e duas a partir de md, nomes sem espaços, valores grandes e ausência de cortes/rolagem horizontal.
- Navegar por Tab/Shift+Tab e Enter. Conferir foco visível, alvo confortável do link, hierarquia h1/h2/h3 e leitor de tela anunciando o nome e percentual de cada barra (0 a 100). Situações devem ter rótulo textual além da cor.
- Medir contraste composto: texto normal 4,5:1; texto grande e indicadores essenciais 3:1. Conferir trilho/barra, foco e hover nos dois temas. Não há animação de progresso adicionada.
- Conferir cinco superfícies com blur no Início (três resumos, metas e transações), sem filtros nos cartões internos. Desativar @supports para conferir fallback opaco e avaliar rolagem no celular.
- Conferir aviso de dados temporários e independência dos aportes; sair/entrar e recarregar devem limpar os dados, mantendo apenas a preferência de tema.

Verificações executadas: 44 testes aprovados, TypeScript e build aprovados; lint bloqueado no carregamento da dependência scope-manager. Aparência, contraste medido, leitor de tela, atualização diária e interação aguardam execução e aprovação visual/funcional.


## Metas — redesign de 2026-12-01

**Concluído e aprovado.** O usuário validou o visual nos temas claro e escuro e confirmou a execução bem-sucedida dos 18 itens do checklist manual de Metas, incluindo criação, edição, exclusão, registro de aportes, atualização do progresso e planejamento mensal. A aprovação encerra o redesign de Login, Cadastro, Visão geral, Transações, Categorias e Metas.

### Verificações técnicas

- No encerramento, 68 testes, lint, build com TypeScript e `git diff --check` passaram. O Vite manteve o aviso de bundle acima de 500 kB. A otimização do bundle segue pendente.
- O Chrome headless usou sessão e API simuladas e dados fictícios. Foram verificadas 40 combinações dos estados vazio e preenchido em ambos os temas, entre 320 e 1920 px, incluindo 599/600 e 899/900 px. Nos estados preenchidos, criação e detalhes foram abertos em cada combinação. Passaram também nomes extensos, valores elevados, um roteiro de 120 meses e o fallback opaco dos cartões.
- Passaram criação, edição e exclusão de metas, cadastro e exclusão de aportes, recusas de dados inválidos, foco após fechar e excluir, navegação nas demais páginas e movimento reduzido. O teste confirmou os quatro estados com relógio isolado, 99,99% com um centavo restante e 100% com reserva integral. Ao registrar e excluir aporte, o planejamento restante mudou e voltou ao valor anterior, a referência se manteve e o saldo e a transação de controle foram preservados.
- A amostra de contraste do texto da página a 1440 px teve mínimos de 4,83:1 no claro e 6,15:1 no escuro. O zoom de 200% foi simulado via CSS. Zoom nativo, leitor de tela e auditoria completa de acessibilidade ainda dependem de validação manual.
- Seis capturas locais em 1440 × 1080 mostram a página com metas de 40% e 20% e os diálogos de criação e detalhes. As capturas estão em `frontend/dist/validacao-metas/`.

### Roteiro manual

Usar somente dados fictícios. Confira os temas claro e escuro em 320, 375, 768, 1024, 1440 e 1920 px e com zoom nativo de 200%. Verifique a hierarquia do card, a leitura dos quatro estados, a rolagem interna dos modais e o progresso aumentando e diminuindo com e sem movimento reduzido.

- Entrar com a conta de teste, acessar Metas pela sidebar e diretamente `/metas`. Sem sessão, conferir o redirecionamento ao acesso. Conferir item ativo e fechamento do menu móvel.
- Conferir estado vazio. Criar Viagem, objetivo R$ 12.000, reserva zero, 01/01/2027–31/12/2027: referência deve mostrar 12 meses de R$ 1.000. Se a data atual já ultrapassou o prazo, usar outro ano futuro.
- Para aportes, criar outra meta com início hoje e prazo alguns meses adiante. Registrar valores menores que o restante, conferir acumulado, percentual e planejamento restante; referência deve permanecer igual. Os títulos/descrições devem explicar claramente quanto guardar desde o início e quanto falta guardar agora.
- Testar R$ 100 em três meses, dois centavos em três meses, reserva inicial, conclusão integral e valores longos. Conferir soma exata, centavos extras nos primeiros meses e parcelas zero.
- Tentar nome vazio, objetivo zero/negativo, fração de centavo, reserva acima do objetivo, prazo anterior ao início/hoje, período acima de 120 meses, data inexistente, aporte zero/negativo/excedente/futuro. Erro deve preservar campos/dados e permitir correção.
- Editar nome, objetivo e prazo; início/reserva devem estar desabilitados e histórico preservado. Objetivo abaixo do acumulado deve ser recusado; igual conclui; aumento/prorrogação reabre conforme datas.
- Conferir histórico por data, reserva inicial separada e datas retroativas válidas. Excluir aporte: cancelar preserva tudo; confirmar remove só o escolhido e atualiza progresso/roteiro/situação. Repetir em meta concluída. Edição de aporte não é oferecida.
- Excluir meta: diálogo deve informar quantidade de aportes; cancelar preserva; confirmar remove somente a meta e seus aportes. Conferir retorno do foco após remoção.
- Criar receita/despesa fictícia e anotar saldo. Criar/editar/aportar/excluir em Metas; voltar ao dashboard, Transações e Categorias e conferir valores, registros e vínculos intactos.
- Conferir persistência na navegação e perda explícita dos dados ao sair/recarregar. Tema continua persistido independentemente.
- Conferir situações Planejada, Em andamento, Concluída e Prazo encerrado; conferir atualização ao voltar à aba e na virada do dia. A situação encerrada requer passagem da data ou ambiente controlado; não foi reproduzida nesta entrega.
- Repetir em claro/escuro, 320/375/768/1024/1440 px e zoom 200%. Testar títulos/valores longos, cartões, formulário, detalhes em tela inteira no celular e roteiros sem overflow de página.
- Usar Tab/Shift+Tab, Enter/Espaço e Escape; conferir foco inicial, foco contido, retorno ao acionador, confirmação de aporte sobre detalhes e fallback após excluir. Validar nomes acessíveis, alertas e percentual com leitor de tela.
- Medir contraste composto (texto 4,5:1, texto grande/controles 3:1), foco e alvos de toque. Conferir leitura com fallback opaco, sem filtros aninhados ou animação adicionada.

Execute `npm run dev` na pasta `frontend` e abra o endereço informado pelo Vite.

## Dashboard com glassmorphism

Roteiro pendente de execução no navegador; não representa validação concluída.

- Refinamento: conferir iluminação esmeralda estática e brilho interno discretos nos dois temas, sem aparência de botão nos painéis. Somente o saldo deve ter maior destaque tipográfico.
- Forçar saldo negativo com uma despesa fictícia maior que a receita: conferir sinal negativo, cor de erro e detalhe “Receitas menos despesas”, sem confundir a decoração esmeralda com resultado positivo.
- Em 320/375 px, conferir o padding externo reduzido, estado vazio compacto, foco do botão e valores da lista em linha própria. Em telas maiores, conferir alinhamento dos valores à direita e que valores extensos continuam quebrando sem cortes.
- Comparar rolagem antes/depois em dispositivo móvel: o dashboard mantém cinco filtros de 8 px após a inclusão de Suas metas; iluminação usa gradiente estático e sombras, sem animações ou filtros adicionais.

- Entrar com dados fictícios e conferir Início vazio, depois cadastrar receita e despesa em Transações e retornar ao painel. Conferir totais, saldo negativo e as cinco movimentações cadastradas mais recentemente.
- Conferir superfícies claras e grafite, borda esmeralda no saldo e leitura de títulos, valores, detalhes e aviso de sessão nos dois temas. Os outros fluxos devem manter suas superfícies anteriores.
- Repetir as larguras e o zoom deste roteiro, incluindo 599/600, 899/900 e 1199/1200 px. Verificar quebra de textos longos e valores grandes sem rolagem horizontal da página.
- Conferir contraste efetivo de texto normal (4,5:1), texto grande (3:1), foco e controles (3:1), inclusive hover e seleção. Bordas dos painéis são decorativas; significado financeiro também aparece por rótulos.
- No inspetor, desativar a regra `@supports` de cada superfície: o fundo base deve ficar opaco. Para simular apenas a retirada do blur, também restaurar o `background-color` base. Conferir leitura e composição sem suporte a filtros.
- Conferir que há cinco superfícies com blur de 8 px após a inclusão de Suas metas, sem filtros internos, efeitos animados ou blur no menu/cabeçalho. Avaliar rolagem e repinturas em dispositivo móvel; não há medição de desempenho concluída.
- Usar Tab/Shift+Tab, Enter e Escape para conferir links, menu, alternador de tema e retorno de foco nos fluxos existentes.

## Telas e navegação

Etapa 5 — identidade oficial, roteiro pendente de execução no navegador.

- Conferir o emblema oficial com o nome ao lado na Sidebar e no Drawer, e somente o emblema no cabeçalho móvel. Nos dois temas, verificar contraste percebido, nitidez das letras e da seta, proporção e fundo grafite da arte.
- Em 320, 375, 768, 1024 e 1440 px, na transição 899/900 px e com zoom de 200%, conferir alinhamento, espaço para Menu, Fechar, Tema e Sair e estabilidade durante o carregamento. Conferir nitidez também em tela de alta densidade.
- Bloquear a requisição do PNG e recarregar para conferir o fallback YFC na mesma caixa. Com leitor de tela, verificar um único anúncio da marca em cada apresentação visível, tanto com a imagem quanto no fallback.
- Repetir o roteiro de fechamento e retorno de foco do Drawer descrito abaixo.

Etapa 4 — roteiro de validação manual com dados fictícios.

- No desktop, conferir a assinatura completa no topo da Sidebar e Tema e Sair à direita. Abaixo de 900 px, conferir a marca compacta ao lado do acionador e a assinatura completa junto ao botão Fechar no Drawer.
- Em 320, 375, 768, 1024 e 1440 px, nas transições 599/600 e 899/900 e com zoom de 200%, conferir se a quebra do cabeçalho mantém o rótulo Sair legível, o alternador acessível e o layout sem rolagem horizontal. Em tela baixa, rolar o Drawer até Metas.
- Com o menu aberto, usar Tab/Shift+Tab para conferir contenção do foco e testar Escape, botão Fechar, backdrop e cada um dos quatro links. Ao fechar sem navegação, conferir retorno de foco ao acionador. Confirmar a ordem dos itens e o anúncio da página atual e do diálogo pelo leitor de tela.
- Nos dois temas, medir o contraste do texto, ícones e foco, inclusive em seleção com hover. Comparar o foco com o marcador esmeralda da rota ativa e conferir alvos de pelo menos 44 × 44 px. Em acesso e cadastro, conferir o alternador compartilhado.


- Conferir exatamente um alternador de tema visível em Início, Transações, Categorias, acesso e cadastro. Ele deve participar do fluxo do layout, sem sobrepor títulos ou Sair, e preservar o tema ao navegar e recarregar.
- Conferir sidebar e cabeçalho opacos nos dois temas, sem novos filtros. Diferenciar item ativo, hover, ativo + hover e foco; o marcador lateral não deve deslocar texto. Conferir `aria-current="page"` apenas na rota correspondente, inclusive Visão geral.
- No celular, abrir o menu por teclado: conferir `aria-expanded`, identificação do diálogo, foco contido, botão Fechar, Escape, clique no fundo e fechamento após selecionar rota. Conferir retorno do foco quando fechar sem navegar.
- Com menu aberto, ampliar para 900 px e voltar ao celular: não deve restar backdrop, bloqueio de rolagem ou menu reaberto. Conferir também navegação com zoom de 200% e altura de tela reduzida, permitindo rolagem do Drawer.
- Conferir controles com área de pelo menos 44 px, ícones com nome acessível e foco visível. Medir contraste de texto (4,5:1), ícones essenciais e foco (3:1), incluindo seleção e hover, nos dois temas.

- Conferir larguras de 320, 375, 768, 1024 e 1440 px, além de zoom de 200%.
- Em telas menores que 900 px, abrir o menu pelo botão e selecionar cada página. O menu deve fechar ao navegar, clicar fora ou pressionar Escape.
- Em telas a partir de 900 px, conferir a barra lateral permanente.
- Conferir que nenhum conteúdo provoca rolagem horizontal da página. A tabela pode ter rolagem dentro do próprio contêiner.
- Usar Tab e conferir foco visível, o link para pular ao conteúdo e acesso às ações.

## Temas

- Sem preferência salva, conferir que o tema inicial acompanha a preferência do sistema.
- Alternar entre claro e escuro nas três páginas e nos diálogos.
- Recarregar e conferir a preferência salva.
- Conferir legibilidade de campos, menus, notificações, valores e botões nos dois temas.

## Transações — redesign de 2026-12-01

**Concluído e aprovado.** O usuário confirmou que os testes manuais funcionais e visuais passaram nos temas claro e escuro, tanto no desktop quanto no mobile.

### Verificações técnicas

- Na reexecução de encerramento, 68 testes passaram, assim como lint e build com TypeScript. O JS principal tem 878,39 kB (256,72 kB gzip), com aviso do Vite acima de 500 kB.
- O ensaio em Chrome headless usou API local, autenticação simulada e dados fictícios. Os estados vazio e preenchido foram conferidos nos dois temas em 320, 375, 599, 600, 768, 899, 900, 1024, 1199, 1200, 1440 e 1920 px.
- O fluxo exercitou seleção por seta, filtro e limpeza da categoria, cadastro inválido, receita e despesa, edição inválida e bem-sucedida, cancelamento e confirmação de exclusão e retorno de foco. O saldo na Visão geral refletiu a edição. Também foram conferidos descrição sem espaços e valor extenso a 320 px, fallback opaco, movimento reduzido e navegação pelas demais páginas.
- O catálogo simulado cobriu carregamento, serviço indisponível e catálogo vazio. A regressão de login e cadastro cobriu os dois temas, seis larguras e a ida e a volta da iluminação a 1440 px.
- A amostragem sobre o fundo composto a 1440 px encontrou contraste mínimo de 4,70:1 no claro e 6,37:1 no escuro para os textos medidos. O seletor preenchido atingiu pelo menos 4,95:1 no claro e 8,23:1 no escuro. A verificação de zoom usou simulação CSS a 200%. Zoom nativo e leitor de tela seguem sem resultado específico documentado. A auditoria completa de acessibilidade permanece pendente.

### Roteiro de regressão de Transações

1. Conferir os dois temas e as larguras acima, além de zoom nativo de 200%. Comparar o acabamento com login e Visão geral. Conferir a visibilidade das ondas, os dois painéis de vidro e o histórico sem recortes, incluindo descrições, categorias e valores grandes.
2. Alternar Receita e Despesa por toque, clique e teclado. Conferir o preenchimento verde ou vermelho, foco visível, filtro de categoria e limpeza da seleção ao trocar de tipo. Conferir carregamento, indisponibilidade e catálogo sem opções, com orientação e acesso a Categorias quando disponível.
3. Cadastrar uma receita e uma despesa fictícias, conferir a data local, os sinais e as cores dos valores, a notificação e os totais na Visão geral. Conferir a mensagem com campos inválidos ou valor fora da precisão aceita.
4. Editar um lançamento no diálogo e verificar que o tipo continua em dropdown. Exercitar cancelamento, salvamento e erro de edição. Cancelar e confirmar uma exclusão. Conferir Enter, Escape, foco inicial, retorno ao acionador e foco no título do histórico após excluir o último item.
5. Conferir o fallback opaco sem desfoque e os estados de foco, seleção e erro nos dois temas. Repetir com movimento reduzido e, com leitor de tela, verificar o grupo de tipo e os nomes das ações da lista. O aviso de transações temporárias permanece abaixo do histórico.

## Categorias e integridade dos vínculos

### Redesign de Categorias — 2026-12-01

**Concluído e aprovado após validação manual.** O usuário confirmou que os testes funcionais passaram e que o resultado visual nos temas claro e escuro corresponde ao conceito aprovado.

#### Verificações técnicas

- Na reexecução de encerramento, 68 testes, lint, build com TypeScript e `git diff --check` passaram. O Vite manteve o aviso de bundle acima de 500 kB.
- Chrome headless com dados fictícios, API local e autenticação simulada. Foram verificadas 40 combinações dos estados vazio e preenchido nos dois temas, de 320 a 1920 px, incluindo 899 e 900 px. Os três painéis ficaram visíveis, os grupos empilharam abaixo de 900 px e passaram a duas colunas a partir desse ponto. Não houve rolagem horizontal da página nem consultas adicionais ao mudar o tema ou a largura. Também foram conferidos um grupo vazio e nomes longos.
- O ensaio cobriu nome inválido, normalização, duplicidade, cadastro, renomeação refletida em Transações, mudança de grupo, cancelamento, exclusão, bloqueios por vínculo, gravação pendente, reconciliação de resposta incerta e nova tentativa após falha de carga. Os contadores acompanharam o catálogo confirmado.
- Foram conferidos teclado, retorno de foco ao fechar os diálogos, foco no título quando a ação de origem desaparece, fallback opaco e movimento reduzido. O contraste amostral de texto a 1440 px ficou em pelo menos 4,93:1 no tema claro e 6,46:1 no escuro.
- A regressão de Transações passou nos dois temas, incluindo seleção de tipo, filtro e limpeza da categoria e fluxos de gravação. Login e cadastro também foram verificados. O zoom de 200% foi simulado por CSS. Zoom nativo, leitor de tela e auditoria completa de acessibilidade ficam para verificação manual.

### Roteiro de regressão

No YFC-Development, o usuário confirmou criação, edição, exclusão, bloqueio de duplicidade e persistência das categorias após F5 e após logout e login. Os registros foram conferidos no Supabase. Os itens abaixo complementam o roteiro para vínculos locais, responsividade e acessibilidade.

- Entrar com a conta de teste e abrir Categorias. Conferir o catálogo da conta, o estado vazio em uma conta sem registros e o formulário Tipo → Nome → Cadastrar.
- Criar “Salário” como Receita e “Alimentação” como Despesa. Nome vazio ou somente espaços deve ser recusado; espaços externos e internos repetidos devem ser normalizados. “ SALÁRIO ” deve duplicar “Salário” no mesmo tipo; o mesmo nome no outro tipo pode existir. Acentos permanecem significativos.
- Editar uma categoria sem vínculos: mudar nome e tipo; tentar duplicar outra categoria do tipo de destino. Em recusa, conferir alerta dentro do diálogo, campos preservados e lista intacta. Cancelar e Escape não devem salvar.
- Criar receita e despesa em Transações: conferir que somente as categorias compatíveis aparecem. Trocar o tipo deve limpar a categoria sem selecionar outra, inclusive ao editar. Sem categorias do tipo escolhido, conferir orientação e link para Categorias, sem aceitar envio inválido. O link da edição deve informar que o rascunho será descartado.
- Voltar a Categorias: conferir contagens. Renomear categoria vinculada e verificar o nome novo na lista de Transações e nas últimas transações de Início, sem alteração dos valores, totais, datas ou ordem.
- Em categoria vinculada, conferir tipo desabilitado com explicação. Ao abrir Excluir, conferir quantidade de vínculos, orientação de reclassificação e confirmação desabilitada, sem remoção de transações.
- Reclassificar uma transação para outra categoria do mesmo tipo e conferir atualização das duas contagens. Excluir categoria agora sem vínculos: cancelar deve preservar; confirmar deve remover somente a categoria. Repetir com o último item para conferir estado vazio e foco no título da lista após remoção do acionador.
- Conferir nomes acessíveis Editar/Excluir incluindo nome e tipo da categoria, Tab/Shift+Tab, Enter/Espaço, foco visível, foco inicial no Nome ao editar e em Cancelar ao excluir, Escape, contenção e retorno de foco MUI. Conferir anúncio de erros por leitor de tela.
- Repetir nos temas claro/escuro, em 320, 375, 768, 1024, 1440 e 1920 px, transições de breakpoints e zoom de 200%. Usar nomes extensos, sem espaços, tanto na lista quanto nas opções do seletor. Conferir quebra de texto e ausência de rolagem horizontal da página ou sobreposição de controles.
- Conferir contraste composto de texto normal (4,5:1), texto grande/controles essenciais (3:1), alvos de ação de pelo menos 44 px e fallback opaco ao desativar `@supports`. Categorias deve ter três superfícies independentes com blur de 8 px e sem filtros internos. Repetir a seleção com movimento reduzido.
- Sair e entrar novamente na mesma conta e recarregar. As categorias devem reaparecer e as transações em memória devem iniciar vazias. Preferência de tema continua independente. Usar apenas dados fictícios.

## Acesso e cadastro com Supabase

### Redesign da autenticação — concluído e aprovado em 2026-12-01

O usuário confirmou a validação manual e a fidelidade à referência visual aprovada.

- [x] Login e cadastro no tema escuro.
- [x] Login e cadastro no tema claro.
- [x] Iluminação da esquerda para a direita ao abrir o cadastro.
- [x] Iluminação no sentido inverso ao retornar ao login.
- [x] Responsividade em dispositivos móveis.
- [x] Funcionamento dos formulários nos testes manuais.

O fundo `fundo-yfc-ondas.webp` faz parte da identidade visual oficial do YFC. O arquivo, o componente `FundoYFC`, a paleta de cinza/grafite e verde esmeralda nos dois temas, os efeitos de iluminação e a variante de glassmorphism `acesso` de `SuperficieVidro` são as referências aprovadas.

Na verificação local de 2026-12-01, `npm test` passou com 68 testes e zero falhas. `npm run lint` e `npm run build` também passaram, incluindo a compilação TypeScript. O bundle JavaScript principal ficou em 862,51 kB (252,13 kB gzip), com aviso do Vite acima de 500 kB.

O dashboard e o layout principal, incluindo a sidebar, já receberam essa identidade. A sequência de refinamento proposta está no [Roadmap do MVP](../docs/04%20-%20Roadmap.md).

### Roteiro de regressão e verificações anteriores


- Abrir `/acesso` em 1672 × 941 px no tema escuro e comparar com a referência aprovada. Conferir o vale das ondas, os pontos de luz inferiores, a região central escura, o cartão translúcido e a marca oficial. Repetir no cadastro e no tema claro.
- Abrir `/cadastro` diretamente e recarregar. Alternar para Entrar e voltar para Cadastrar. Usar Voltar e Avançar no navegador e clicar rapidamente entre os links. Conferir a seleção pela URL, a iluminação nos dois sentidos, o cartão e a marca estáveis e apenas um formulário interativo.
- Ativar movimento reduzido e repetir a alternância. Desabilitar `backdrop-filter` e conferir legibilidade e foco no fallback opaco. Em janelas estreitas e baixas, rolar até os destaques e testar com teclado virtual.
- Com uma conta de teste no ambiente de desenvolvimento, conferir os estados de envio, credenciais inválidas, cadastro com confirmação por e-mail e entrada imediata quando a configuração permitir. Confirmar a restauração da sessão e a saída.
- Verificação em Chrome headless no build local. As duas rotas, o histórico, as trocas rápidas, a estabilidade do cartão, a ativação por Enter, os dois temas, o movimento reduzido e a ausência de rolagem horizontal em sete larguras no tema claro passaram. O envio, o erro de credenciais e a confirmação de cadastro foram exercitados com respostas de autenticação interceptadas. A autenticação real foi verificada manualmente, conforme os resultados abaixo. Medição de contraste e zoom seguem no roteiro complementar.

**Resultados confirmados pelo usuário no navegador**

- [x] Cadastro real, recebimento do e-mail e confirmação da conta.
- [x] Login bloqueado com senha incorreta e concluído com senha correta.
- [x] Acesso ao dashboard após login e logout concluído.
- [x] Transação fictícia descartada após logout e novo login.

A primeira tentativa de cadastro apresentou `ERR_NAME_NOT_RESOLVED` porque o frontend usava a URL ilustrativa do Supabase. Corrigir `frontend/.env.local` e reiniciar o Vite resolveu o problema sem alteração de código.

**Histórico visual e verificações complementares**

Etapa 6 — 59 testes, lint, build e verificação de espaços do Git passaram. O build mantém o aviso sobre o bundle principal acima de 500 kB. O favicon de 32 × 32 px tem 2.225 bytes e canal alfa. Na prévia de 16 × 16 px, a silhueta esmeralda é reconhecível e as letras perdem definição.

Refinamento do painel institucional — Chrome headless verificou 28 combinações de página, tema e largura (320, 375, 768, 899, 900, 1024 e 1440 px). Em 1440 × 900 px, o painel esquerdo mediu 720 × 900 px com o gradiente histórico aplicado, sem fundo opaco nos elementos internos ou pseudo-elementos do painel. A direita mediu o fundo esperado nos dois temas. Acima ou a partir de 900 px, o emblema mediu 80 px. Abaixo disso, o painel ficou oculto e a marca compacta mediu 32 px. Essas medições registram a versão anterior do painel institucional.

- Conferir a marca completa no painel desktop e a compacta no topo móvel. Em 899/900 px e com zoom de 200%, deve aparecer uma única marca e um único alternador de tema. Verificar 320, 375, 768, 1024 e 1440 px nos dois temas. A 200%, usar também janela de 640 px a 100% para chegar a cerca de 320 px efetivos. Rolar até a última ação em janelas baixas e verificar ausência de cortes, sobreposição ou rolagem horizontal a partir de 320 px efetivos.
- Simular falha do emblema e conferir o fallback no espaço reservado. Comparar os dois temas com Sidebar e cabeçalho móvel, e medir contraste de texto normal (4,5:1), texto grande, foco e indicadores essenciais (3:1). Conferir alvos principais de 44 × 44 px e foco sem recorte.
- Percorrer campos, controles de senha, tema e links com Tab e Shift+Tab. Enviar por Enter e acionar os botões de tema e visibilidade com Enter ou Espaço. Verificar foco e valores ao alternar o tema, preenchimento automático e associação dos erros aos campos com leitor de tela.
- Em desenvolvimento e no preview do build, abrir uma aba num perfil novo e recarregar. Conferir o favicon na aba e a resposta do PNG com dimensões de 32 × 32 px, transparência e ausência de requisição ao ícone anterior.

- Abrir `/` sem sessão e conferir o redirecionamento para `/acesso`.
- Conferir as duas páginas em 320, 375, 768, 1024 e 1440 px e nos dois temas.
- Usar Tab para navegar pelos campos, mostrar/ocultar senha, enviar e alternar entre acesso e cadastro.
- Enviar acesso vazio ou com e-mail inválido e conferir mensagens nos campos.
- Conferir que mostrar/ocultar senha não envia o formulário.
- No cadastro, testar nome vazio, e-mail inválido, senha curta, somente espaços e confirmação diferente.
- Conferir o aviso de confirmação e o destino do link de e-mail. Em ambiente sem confirmação obrigatória, conferir a entrada imediata.
- Conferir `GET /api/v1/me` com status 200 na aba Rede, sem copiar o token.
- Abrir uma rota interna diretamente e recarregar. A restauração deve manter a conta conectada e recarregar suas categorias. Transações, metas e aportes devem começar vazios.
- Testar a troca de conta e conferir que apenas as categorias da nova conta aparecem. Transações, metas e aportes devem começar vazios.
- Parar a API local e recarregar o painel autenticado. Conferir o aviso de indisponibilidade. Reiniciar a API e usar **Tentar novamente** para voltar ao painel.
- Clicar em Sair e conferir o retorno ao acesso. Voltar pelo navegador não deve reabrir o painel sem sessão.
- Conferir que nenhuma senha é adicionada a localStorage, sessionStorage ou à URL.
