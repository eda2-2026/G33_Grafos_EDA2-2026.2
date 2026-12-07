import type { Adjacency, EdgeId, NodeId, RouteResult } from '../shared/types';

/**
 * Busca em largura (BFS) — SPEC-P1-02.
 *
 * Recebe a adjacência já filtrada pelos bloqueios e devolve o caminho com o
 * MENOR NÚMERO DE ARESTAS (trechos) entre origem e destino. Não considera
 * distância física nem tempo de caminhada: o grafo não tem pesos.
 *
 * Estruturas:
 *  - fila: array + índice de leitura `head` (evita `shift()`, que é O(n));
 *  - `discovered`: Set marcado no momento em que o vértice ENTRA na fila,
 *    o que impede repetições em ciclos;
 *  - `predecessor`: Map vértice → { vértice anterior, aresta usada }, usado
 *    para reconstruir o caminho do destino até a origem.
 *
 * Complexidade: O(V + E) no pior caso; memória auxiliar O(V).
 * Empates são decididos pela ordem dos vizinhos na adjacência (ordenados por
 * nodeId, conforme o contrato).
 */
export function bfsRoute(
  adjacency: Adjacency,
  originId: NodeId,
  destinationId: NodeId,
): RouteResult {
  if (!adjacency.has(originId) || !adjacency.has(destinationId)) {
    const missing = !adjacency.has(originId) ? originId : destinationId;
    return {
      status: 'invalid',
      path: [],
      edgePath: [],
      hops: null,
      visitedOrder: [],
      message: `Local inexistente: "${missing}".`,
    };
  }

  const queue: NodeId[] = [originId];
  let head = 0;
  const discovered = new Set<NodeId>([originId]);
  const visitedOrder: NodeId[] = [originId];
  const predecessor = new Map<NodeId, { nodeId: NodeId; edgeId: EdgeId }>();

  while (head < queue.length) {
    const current = queue[head++];

    if (current === destinationId) {
      return buildFound(originId, destinationId, predecessor, visitedOrder);
    }

    for (const { nodeId: neighbor, edgeId } of adjacency.get(current) ?? []) {
      if (discovered.has(neighbor)) continue;
      discovered.add(neighbor);
      visitedOrder.push(neighbor);
      predecessor.set(neighbor, { nodeId: current, edgeId });
      queue.push(neighbor);
    }
  }

  return {
    status: 'unreachable',
    path: [],
    edgePath: [],
    hops: null,
    visitedOrder,
    message: 'Não há rota entre os locais escolhidos com os caminhos liberados.',
  };
}

function buildFound(
  originId: NodeId,
  destinationId: NodeId,
  predecessor: Map<NodeId, { nodeId: NodeId; edgeId: EdgeId }>,
  visitedOrder: NodeId[],
): RouteResult {
  const path: NodeId[] = [];
  const edgePath: EdgeId[] = [];
  let cursor: NodeId = destinationId;
  path.push(cursor);
  while (cursor !== originId) {
    const step = predecessor.get(cursor)!;
    edgePath.push(step.edgeId);
    cursor = step.nodeId;
    path.push(cursor);
  }
  path.reverse();
  edgePath.reverse();
  return { status: 'found', path, edgePath, hops: edgePath.length, visitedOrder };
}
