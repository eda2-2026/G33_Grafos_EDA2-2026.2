# Campus em Grafos — EDA2 2026.2 (G33)

Aplicação web local que responde a duas perguntas sobre um mapa esquemático inspirado no
campus UnB Gama:

1. **Qual rota liga dois locais com o menor número de trechos?** → BFS
2. **Quais locais continuam alcançáveis a partir de uma origem depois de bloquear caminhos?** → DFS

"Alcançável" significa conectividade no grafo. Não indica acessibilidade física, rampas ou condições
reais do campus. O mapa é uma simplificação didática, não um mapa oficial.

## Como executar

Requer Node.js 20 ou mais recente.

```bash
npm install
npm run dev      # abre em http://localhost:5173
npm test         # testes unitários (Vitest)
npm run build    # verificação de tipos e build de produção em dist/
```

Depois de instalar as dependências, a aplicação não precisa de rede. O estado fica só em memória:
recarregar a página libera todos os caminhos.

### Outros conjuntos de dados
- `?dados=teste`: grafo sintético A–F da SPEC-C03, para os cenários determinísticos.
- `?dados=invalido`: dados quebrados de propósito, para mostrar o estado de erro.

Exemplo: `http://localhost:5173/?dados=teste`

## Modelo

Grafo simples, não direcionado e sem pesos, com 11 vértices e 14 arestas no mapa do campus.
Os pontos `via` das arestas só mudam o desenho: não criam vértices nem contam como trechos.

| Algoritmo | Estrutura | Complexidade |
|---|---|---|
| BFS (`src/algorithms/bfs.ts`) | Fila com índice de leitura, `Set` de descobertos (marcado ao enfileirar) e `Map` de predecessores | O(V + E) de tempo, O(V) de memória auxiliar |
| DFS (`src/algorithms/dfs.ts`, Pessoa 2) | Recursão e `Set` de visitados (marcado ao entrar) | O(V + E) |

## Estrutura

```text
src/
  app/                 Pessoa 1 — App, fonte de dados e ponto de integração (graphModules.ts)
  components/          Pessoa 1 — mapa SVG, painéis e legenda
  styles/              Pessoa 1
  data/campus.json     Pessoa 1 — mapa do campus (contrato v1)
  data/campusDecor.ts  Pessoa 1 — construções decorativas, não navegáveis
  algorithms/bfs.ts    Pessoa 1
  algorithms/dfs.ts    Pessoa 2 (pendente)
  graph/               Pessoa 2 (pendente) — validação, adjacência e bloqueios
  mocks/               TEMPORÁRIO — substitui a Pessoa 2 até a entrega
  shared/types.ts      Contrato compartilhado (SPEC-C02)
  tests/integration/   Pessoa 2
referencias/           Esquema do campus e correspondência foto ↔ mapa
docs/specs/            Especificações do projeto
```

### Integração com a Pessoa 2
Enquanto `src/graph/*` e `src/algorithms/dfs.ts` não existem, `src/app/graphModules.ts`
reexporta `src/mocks/pessoa2Temporario.ts`, uma implementação provisória do contrato só para a
interface funcionar. Quando a entrega chegar:

1. trocar as importações em `src/app/graphModules.ts`;
2. apagar `src/mocks/`;
3. rodar `npm test` e `npm run build`.

Nenhum componente visual importa os módulos de grafo diretamente.

## Responsáveis
| Entrega | Responsável |
|---|---|
| Projeto web, interface, mapa, `campus.json`, BFS | Pessoa 1 |
| DFS, bloqueios, validação, adjacência e testes integrados | Pessoa 2 |

## Pendências
- Confirmar os caminhos inferidos: veja `referencias/correspondencia_mapa.md`.
- Skills visuais ainda não recebidas. O visual atual é provisório.
- Entrega da Pessoa 2, que substitui o mock.
