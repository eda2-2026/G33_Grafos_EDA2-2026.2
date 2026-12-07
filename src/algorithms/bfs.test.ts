import { describe, expect, it } from 'vitest';
import { bfsRoute } from './bfs';
import fixture from '../data/grafo-de-teste.json';
import campus from '../data/campus.json';
import type { Adjacency, CampusGraph, EdgeId } from '../shared/types';

// Adjacência construída localmente segundo o contrato (duas direções,
// vizinhos em ordem lexicográfica), para testar a BFS sem depender dos
// módulos da Pessoa 2.
function adjacencyOf(graph: CampusGraph, blocked: EdgeId[] = []): Adjacency {
  const adj: Adjacency = new Map(graph.nodes.map((n) => [n.id, []]));
  for (const e of graph.edges) {
    if (blocked.includes(e.id)) continue;
    adj.get(e.source)!.push({ nodeId: e.target, edgeId: e.id });
    adj.get(e.target)!.push({ nodeId: e.source, edgeId: e.id });
  }
  for (const l of adj.values()) l.sort((a, b) => (a.nodeId < b.nodeId ? -1 : 1));
  return adj;
}

const testGraph = fixture as CampusGraph;

describe('bfsRoute — cenários da fixture (SPEC-C03)', () => {
  it('rota normal A → F: A-B-C-F com 3 trechos', () => {
    const r = bfsRoute(adjacencyOf(testGraph), 'A', 'F');
    expect(r.status).toBe('found');
    expect(r.path).toEqual(['A', 'B', 'C', 'F']);
    expect(r.edgePath).toEqual(['AB', 'BC', 'CF']);
    expect(r.hops).toBe(3);
  });

  it('desvio: bloquear BC leva a A-D-E-F', () => {
    const r = bfsRoute(adjacencyOf(testGraph, ['BC']), 'A', 'F');
    expect(r.path).toEqual(['A', 'D', 'E', 'F']);
    expect(r.edgePath).toEqual(['AD', 'DE', 'EF']);
    expect(r.hops).toBe(3);
  });

  it('isolamento: bloquear CF e EF deixa sem rota (hops null, não zero)', () => {
    const r = bfsRoute(adjacencyOf(testGraph, ['CF', 'EF']), 'A', 'F');
    expect(r.status).toBe('unreachable');
    expect(r.path).toEqual([]);
    expect(r.edgePath).toEqual([]);
    expect(r.hops).toBeNull();
  });

  it('origem igual ao destino: [C], zero trechos', () => {
    const r = bfsRoute(adjacencyOf(testGraph), 'C', 'C');
    expect(r).toEqual({
      status: 'found',
      path: ['C'],
      edgePath: [],
      hops: 0,
      visitedOrder: ['C'],
    });
  });

  it('entrada desconhecida gera invalid com listas vazias e mensagem', () => {
    for (const [o, d] of [['Z', 'A'], ['A', 'Z']]) {
      const r = bfsRoute(adjacencyOf(testGraph), o, d);
      expect(r.status).toBe('invalid');
      expect(r.path).toEqual([]);
      expect(r.edgePath).toEqual([]);
      expect(r.visitedOrder).toEqual([]);
      expect(r.message).toBeTruthy();
    }
  });

  it('ciclos não geram repetição: cada vértice descoberto uma vez', () => {
    const r = bfsRoute(adjacencyOf(testGraph), 'A', 'F');
    expect(new Set(r.visitedOrder).size).toBe(r.visitedOrder.length);
    // Marca ao enfileirar: A, depois B e D (camada 1), C e E (camada 2), F.
    expect(r.visitedOrder).toEqual(['A', 'B', 'D', 'C', 'E', 'F']);
  });

  it('todos os caminhos bloqueados: sem rota', () => {
    const all = testGraph.edges.map((e) => e.id);
    const r = bfsRoute(adjacencyOf(testGraph, all), 'A', 'F');
    expect(r.status).toBe('unreachable');
    expect(r.visitedOrder).toEqual(['A']);
  });

  it('não altera a adjacência recebida', () => {
    const adj = adjacencyOf(testGraph);
    const snapshot = JSON.stringify([...adj]);
    bfsRoute(adj, 'A', 'F');
    expect(JSON.stringify([...adj])).toBe(snapshot);
  });

  it('empate decidido pela ordem dos vizinhos (B antes de D)', () => {
    // A-B-C-F e A-D-E-F têm 3 trechos; B < D lexicograficamente.
    const r = bfsRoute(adjacencyOf(testGraph), 'A', 'F');
    expect(r.path[1]).toBe('B');
  });
});

describe('bfsRoute — mapa do campus', () => {
  const g = campus as CampusGraph;

  it('rota é sequência válida de arestas liberadas, sem contar pontos via', () => {
    const r = bfsRoute(adjacencyOf(g), 'entrada_rotatoria', 'labs');
    expect(r.status).toBe('found');
    expect(r.hops).toBe(r.edgePath.length);
    expect(r.path.length).toBe(r.edgePath.length + 1);
    r.edgePath.forEach((id, i) => {
      const e = g.edges.find((x) => x.id === id)!;
      expect([e.source, e.target].sort()).toEqual([r.path[i], r.path[i + 1]].sort());
    });
  });

  it('bloquear um trecho da rota leva a outra rota ou a "sem rota"', () => {
    const first = bfsRoute(adjacencyOf(g), 'entrada_rotatoria', 'labs');
    const blocked = [first.edgePath[first.edgePath.length - 1]];
    const second = bfsRoute(adjacencyOf(g, blocked), 'entrada_rotatoria', 'labs');
    expect(second.status).toBe('found');
    expect(second.edgePath).not.toContain(blocked[0]);
  });

  it('cenário de isolamento do bloco de laboratórios', () => {
    const r = bfsRoute(
      adjacencyOf(g, ['containers__labs', 'labs__quadra']),
      'entrada_rotatoria',
      'labs',
    );
    expect(r.status).toBe('unreachable');
  });
});
