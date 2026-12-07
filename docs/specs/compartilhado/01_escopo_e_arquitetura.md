# SPEC-C01 — Escopo e arquitetura

## Objetivo
Responder a duas perguntas distintas sobre o mesmo mapa:
1. Qual rota liga dois locais usando o menor número de trechos? BFS.
2. Quais locais permanecem alcançáveis a partir de uma origem após bloquear caminhos? DFS.

“Alcançável” significa conectividade no grafo. Não representa certificação de acessibilidade física, rampas ou condições reais do campus.

## Requisitos funcionais
- RF01: exibir mapa esquemático com locais e caminhos identificáveis.
- RF02: escolher origem e destino por controles com rótulos claros.
- RF03: calcular e destacar a rota BFS, informando sequência de locais e número de trechos.
- RF04: bloquear/desbloquear caminhos de mão dupla.
- RF05: executar DFS a partir de uma origem e listar alcançáveis e inalcançáveis.
- RF06: representar visualmente bloqueios e resultados, com legenda.
- RF07: atualizar resultados ativos após qualquer bloqueio ou desbloqueio.
- RF08: restaurar todos os caminhos ao estado liberado.
- RF09: informar entrada inválida, destino inalcançável e grafo inválido sem quebrar a tela.

## Limites
Grafo simples, não direcionado e sem pesos; 8 a 12 vértices no MVP, incluindo cruzamentos quando necessários. Arestas representam trechos transitáveis nos dois sentidos. Sem Dijkstra, geolocalização, distâncias reais, cadastro, mapas externos ou edição livre da topologia pela interface. A foto serve como referência, não como serviço de navegação real.

## Stack proposta
React + TypeScript + Vite; CSS e SVG para o mapa; Vitest para testes unitários. Fixar versões compatíveis na implementação e entregar lockfile. Não é necessário framework de backend. Evitar dependências gráficas pesadas para esse tamanho de grafo.

## Estrutura futura do código
```text
src/
  app/                 # Pessoa 1: estado de apresentação e composição
  components/          # Pessoa 1: mapa, painéis, legenda e controles
  styles/              # Pessoa 1
  data/campus.json     # Pessoa 1
  assets/              # Pessoa 1
  algorithms/bfs.ts    # Pessoa 1
  algorithms/dfs.ts    # Pessoa 2
  graph/               # Pessoa 2: validação, adjacência e bloqueios
  shared/types.ts      # Contrato compartilhado; Pessoa 1 cria o arquivo
  tests/integration/   # Pessoa 2
```

## Estado e fluxo
App mantém `graph`, `blockedEdgeIds`, `originId`, `destinationId` e indicadores de consultas já executadas. Pessoa 2 fornece operações puras para alterar bloqueios. Pessoa 1 chama essas operações a partir da interface.

Dados do mapa → validação → adjacência filtrada por bloqueios → BFS/DFS → resultados → renderização.

Ao alterar bloqueios, recalcular automaticamente consultas já executadas e com entradas válidas. Ao trocar origem/destino, limpar o resultado relacionado até nova consulta. Não manter uma rota antiga destacada quando ela deixa de ser válida. Resultados de BFS e DFS podem coexistir.

Estado apenas em memória; recarregar a página restaura o mapa liberado. Executar com `npm install` e `npm run dev`; disponibilizar também `npm run build` e `npm test`. Após instalar dependências, a aplicação não deve depender de rede.
