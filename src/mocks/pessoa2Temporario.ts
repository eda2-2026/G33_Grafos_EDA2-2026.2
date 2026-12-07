// ⚠️ IMPLEMENTAÇÃO TEMPORÁRIA — NÃO É ENTREGA DA PESSOA 1.
//
// Substitui provisoriamente os módulos da Pessoa 2 (validação, adjacência,
// bloqueios e DFS) apenas para a interface funcionar enquanto a entrega
// oficial não chega (P1-06). Segue o contrato v1 (SPEC-C02) de forma direta.
//
// Quando a Pessoa 2 entregar `src/graph/*` e `src/algorithms/dfs.ts`, trocar
// as importações em `src/app/graphModules.ts` e APAGAR este arquivo.

import type {
  Adjacency,
  CampusGraph,
  EdgeId,
  NodeId,
  ReachabilityResult,
} from '../shared/types';

export function validateGraph(graph: CampusGraph): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!graph || typeof graph !== 'object') return { valid: false, errors: ['Dados ausentes.'] };
  if (graph.schemaVersion !== 1) errors.push('schemaVersion deve ser 1.');
  if (!Array.isArray(graph.nodes) || !Array.isArray(graph.edges)) {
    return { valid: false, errors: [...errors, 'nodes e edges devem ser listas.'] };
  }
  const ids = new Set<NodeId>();
  for (const n of graph.nodes) {
    if (!n.id || /\s/.test(n.id)) errors.push(`ID de vértice inválido: "${n.id}".`);
    if (ids.has(n.id)) errors.push(`Vértice duplicado: "${n.id}".`);
    ids.add(n.id);
    if (!(n.x >= 0 && n.x <= 1000 && n.y >= 0 && n.y <= 700)) {
      errors.push(`Coordenadas fora do mapa: "${n.id}".`);
    }
  }
  const edgeIds = new Set<EdgeId>();
  const pairs = new Set<string>();
  for (const e of graph.edges) {
    if (edgeIds.has(e.id)) errors.push(`Aresta duplicada: "${e.id}".`);
    edgeIds.add(e.id);
    if (!ids.has(e.source) || !ids.has(e.target)) {
      errors.push(`Aresta "${e.id}" liga vértice inexistente.`);
    }
    if (e.source === e.target) errors.push(`Laço não permitido: "${e.id}".`);
    const key = [e.source, e.target].sort().join('|');
    if (pairs.has(key)) errors.push(`Aresta paralela: "${e.id}".`);
    pairs.add(key);
  }
  return { valid: errors.length === 0, errors };
}

export function buildAdjacency(graph: CampusGraph, blocked: ReadonlySet<EdgeId>): Adjacency {
  const adj: Adjacency = new Map();
  for (const n of graph.nodes) adj.set(n.id, []);
  for (const e of graph.edges) {
    if (blocked.has(e.id)) continue;
    adj.get(e.source)!.push({ nodeId: e.target, edgeId: e.id });
    adj.get(e.target)!.push({ nodeId: e.source, edgeId: e.id });
  }
  for (const list of adj.values()) {
    list.sort((a, b) => (a.nodeId < b.nodeId ? -1 : a.nodeId > b.nodeId ? 1 : 0));
  }
  return adj;
}

export function setEdgeBlocked(
  graph: CampusGraph,
  blocked: ReadonlySet<EdgeId>,
  edgeId: EdgeId,
  value: boolean,
): Set<EdgeId> {
  if (!graph.edges.some((e) => e.id === edgeId)) {
    throw new Error(`Caminho inexistente: "${edgeId}".`);
  }
  const next = new Set(blocked);
  if (value) next.add(edgeId);
  else next.delete(edgeId);
  return next;
}

export function resetBlocks(): Set<EdgeId> {
  return new Set();
}

export function dfsReachability(adjacency: Adjacency, originId: NodeId): ReachabilityResult {
  if (!adjacency.has(originId)) {
    return {
      status: 'invalid',
      originId,
      reachable: [],
      unreachable: [],
      visitedOrder: [],
      message: `Local inexistente: "${originId}".`,
    };
  }
  const visited = new Set<NodeId>();
  const order: NodeId[] = [];
  const visit = (id: NodeId) => {
    visited.add(id);
    order.push(id);
    for (const { nodeId } of adjacency.get(id) ?? []) {
      if (!visited.has(nodeId)) visit(nodeId);
    }
  };
  visit(originId);
  const all = [...adjacency.keys()].sort();
  return {
    status: 'ok',
    originId,
    reachable: all.filter((id) => visited.has(id)),
    unreachable: all.filter((id) => !visited.has(id)),
    visitedOrder: order,
  };
}
