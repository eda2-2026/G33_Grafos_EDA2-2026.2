# SPEC-C02 — Contrato de integração v1

Estabilizar este contrato antes de implementar os módulos. Qualquer alteração deve ser alinhada entre os dois integrantes.

## Tipos TypeScript
```ts
export type NodeId = string;
export type EdgeId = string;
export interface CampusNode {
  id: NodeId;
  label: string;
  kind: 'building' | 'entrance' | 'junction';
  x: number; // coordenada SVG entre 0 e 1000
  y: number; // coordenada SVG entre 0 e 700
}
export interface CampusEdge {
  id: EdgeId;
  source: NodeId;
  target: NodeId;
  via?: { x: number; y: number }[]; // apenas desenho; não cria vértices
}
export interface CampusGraph {
  schemaVersion: 1;
  nodes: CampusNode[];
  edges: CampusEdge[];
}
export type Adjacency = Map<NodeId, { nodeId: NodeId; edgeId: EdgeId }[]>;
export interface RouteResult {
  status: 'found' | 'unreachable' | 'invalid';
  path: NodeId[];
  edgePath: EdgeId[];
  hops: number | null;
  visitedOrder: NodeId[];
  message?: string;
}
export interface ReachabilityResult {
  status: 'ok' | 'invalid';
  originId: NodeId;
  reachable: NodeId[];
  unreachable: NodeId[];
  visitedOrder: NodeId[];
  message?: string;
}
```

## Funções públicas
Pessoa 2 entrega:
```ts
validateGraph(graph: CampusGraph): { valid: boolean; errors: string[] };
buildAdjacency(graph: CampusGraph, blocked: ReadonlySet<EdgeId>): Adjacency;
setEdgeBlocked(graph: CampusGraph, blocked: ReadonlySet<EdgeId>, edgeId: EdgeId, value: boolean): Set<EdgeId>;
resetBlocks(): Set<EdgeId>;
dfsReachability(adjacency: Adjacency, originId: NodeId): ReachabilityResult;
```
Pessoa 1 entrega:
```ts
bfsRoute(adjacency: Adjacency, originId: NodeId, destinationId: NodeId): RouteResult;
```

## Semântica obrigatória
- Grafo validado antes de montar adjacência. Dados inválidos impedem consultas e geram mensagem visível.
- `buildAdjacency` inclui vértices isolados e insere as duas direções de cada aresta liberada.
- Vizinhos ordenados por `nodeId` com comparação lexicográfica simples para resultados determinísticos.
- ID de bloqueio inexistente é erro explícito; não remover silenciosamente nem alterar estado. Funções de grafo podem lançar `Error`; App captura e apresenta mensagem.
- Nenhuma função altera seus argumentos. Operações de bloqueio retornam um novo Set.
- BFS/DFS retornam `invalid` para origem/destino inexistente, com listas vazias e mensagem.
- `visitedOrder` conta vértices descobertos uma única vez. BFS marca ao enfileirar, DFS marca ao entrar no vértice.
- BFS encerra quando retira o destino da fila; pode ter descoberto outros vértices anteriormente.
- Origem igual ao destino: BFS retorna `found`, `path: [origem]`, `edgePath: []`, `hops: 0` e `visitedOrder: [origem]`.
- Destino inalcançável: `unreachable`, caminhos vazios e `hops: null`.
- DFS inclui a própria origem entre os alcançáveis. As listas `reachable` e `unreachable` ficam ordenadas por ID; `visitedOrder` mantém a ordem real da busca.
- `edgePath` é reconstruído com os predecessores da BFS e acompanha exatamente `path`.
- Cruzamento visual sem vértice não significa conexão. Um ponto `via` muda apenas a aparência da linha.

## Integração sem sobreposição
Pessoa 2 não cria componentes visuais nem um segundo App. Pessoa 1 não duplica as regras de bloqueio/DFS em componentes. Ambos importam os tipos de um único arquivo. Alterações no contrato são revisadas pela dupla antes do merge.
