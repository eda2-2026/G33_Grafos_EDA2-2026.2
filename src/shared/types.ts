// Contrato de integração v1 (SPEC-C02).
// Arquivo único de tipos compartilhados entre Pessoa 1 e Pessoa 2.
// Qualquer alteração deve ser revisada pela dupla antes do merge.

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
