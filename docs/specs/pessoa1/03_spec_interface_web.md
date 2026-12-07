# SPEC-P1-03 — Interface web e integração visual

## Direção visual provisória
Interface clara e organizada, inspirada em sinalização de campus: fundo claro, texto escuro, verde e azul como destaques, cartões discretos, boa hierarquia e mapa como foco principal. Incorporar as skills que o usuário enviar; registrar quais orientações foram aplicadas. Não usar logotipos oficiais sem material fornecido.

## Layout
Desktop: cabeçalho curto, mapa amplo à esquerda e painel de operações à direita. Mobile: mapa acima dos controles, sem rolagem horizontal da página. Manter SVG responsivo; permitir ampliar/reduzir mapa e voltar ao enquadramento inicial se os rótulos ficarem pequenos.

Painel com duas seções ou abas:
1. “Buscar rota”: origem, destino, botão e resultado BFS.
2. “Consultar alcance”: origem compartilhada, botão e listas DFS.
Controles de caminhos bloqueados acessíveis em seção própria do mesmo painel.

## Interações
- Seleção por dropdown é obrigatória; cliques em nós são opcionais.
- Bloquear/desbloquear por lista de caminhos com nomes dos dois extremos. Cliques no mapa podem ser atalho, nunca a única forma.
- Usar nomes dos locais nas mensagens, não IDs internos.
- Rota encontrada: linha de destaque e sequência textual.
- Bloqueio: linha tracejada e símbolo/legenda; não depender apenas de cor.
- DFS: nós com marcação de alcançável/inalcançável; legenda textual.
- Origem/destino: marcadores distinguíveis e com rótulos.
- Ordem visual: caminhos base, bloqueios, rota e nós/rótulos; rota nunca inclui arestas bloqueadas.
- “Restaurar caminhos” remove todos os bloqueios e atualiza as consultas ativas.
- Não animar como se a DFS buscasse o menor caminho: sua função é percorrer todos os alcançáveis.

## Estados obrigatórios
Inicial sem consulta, resultado válido, sem rota, entrada incompleta, grafo inválido e todos os caminhos bloqueados. No carregamento local de JSON não é necessário inventar espera de rede.

## Acessibilidade da interface
Labels em campos; foco visível; navegação por teclado; áreas de clique confortáveis; contraste legível; informações do mapa também disponíveis em texto. Anunciar resultados via região `aria-live` quando apropriado. Evitar animação obrigatória e respeitar preferência de movimento reduzido.

## Aceitação
Testar em larguras de 1440 e 390 pixels; conferir texto legível, ausência de conteúdo cortado, controles alcançáveis por teclado e estados de erro. A foto e as skills futuras orientam o refinamento final; sem elas o visual permanece uma proposta provisória.
