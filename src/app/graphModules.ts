// Ponto único de integração com os módulos da Pessoa 2.
// Enquanto a entrega oficial não chega, reexporta a implementação temporária.
// Depois da entrega, trocar por:
//   export { validateGraph } from '../graph/validateGraph';
//   export { buildAdjacency } from '../graph/adjacency';
//   export { setEdgeBlocked, resetBlocks } from '../graph/blocks';
//   export { dfsReachability } from '../algorithms/dfs';
// (ajustar os nomes dos arquivos aos que a Pessoa 2 criar)
export {
  validateGraph,
  buildAdjacency,
  setEdgeBlocked,
  resetBlocks,
  dfsReachability,
} from '../mocks/pessoa2Temporario';

export { bfsRoute } from '../algorithms/bfs';
