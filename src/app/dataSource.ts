import type { CampusGraph } from '../shared/types';
import campus from '../data/campus.json';
import fixture from '../data/grafo-de-teste.json';
import invalid from '../data/grafo-invalido.json';

export type DataSourceId = 'campus' | 'teste' | 'invalido';

export interface DataSource {
  id: DataSourceId;
  graph: CampusGraph;
  /** Mapa do campus usa o desenho decorativo; os demais, apenas o grafo. */
  decorated: boolean;
  description: string;
}

const sources: Record<DataSourceId, DataSource> = {
  campus: {
    id: 'campus',
    graph: campus as CampusGraph,
    decorated: true,
    description: 'Mapa esquemático acadêmico inspirado no campus UnB Gama',
  },
  teste: {
    id: 'teste',
    graph: fixture as CampusGraph,
    decorated: false,
    description: 'Grafo de teste sintético (SPEC-C03) — não representa construções reais',
  },
  invalido: {
    id: 'invalido',
    graph: invalid as unknown as CampusGraph,
    decorated: false,
    description: 'Dados propositalmente inválidos, para demonstrar o estado de erro',
  },
};

/** Lê `?dados=teste` ou `?dados=invalido` da URL; padrão: campus. */
export function selectDataSource(search: string = window.location.search): DataSource {
  const id = new URLSearchParams(search).get('dados');
  return id === 'teste' || id === 'invalido' ? sources[id] : sources.campus;
}
