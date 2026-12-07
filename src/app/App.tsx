import { useCallback, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import type { EdgeId, NodeId } from '../shared/types';
import { selectDataSource, type DataSource } from './dataSource';
import {
  bfsRoute,
  buildAdjacency,
  dfsReachability,
  resetBlocks,
  setEdgeBlocked,
  validateGraph,
} from './graphModules';
import { CampusMap } from '../components/CampusMap';
import { BlocksSection, Legend, ReachSection, RouteSection } from '../components/Panels';

type Tab = 'rota' | 'alcance';

export function App({ source = selectDataSource() }: { source?: DataSource }) {
  const { graph, decorated, description } = source;

  // Dados do mapa → validação (antes de qualquer consulta).
  const validation = useMemo(() => {
    try {
      return validateGraph(graph);
    } catch (err) {
      return { valid: false, errors: [err instanceof Error ? err.message : String(err)] };
    }
  }, [graph]);
  const invalidGraph = !validation.valid;

  const [blocked, setBlocked] = useState<Set<EdgeId>>(() => resetBlocks());
  const [originId, setOriginId] = useState<NodeId>('');
  const [destinationId, setDestinationId] = useState<NodeId>('');
  const [routeQueried, setRouteQueried] = useState(false);
  const [reachQueried, setReachQueried] = useState(false);
  const [routeIncomplete, setRouteIncomplete] = useState(false);
  const [reachIncomplete, setReachIncomplete] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('rota');

  // → adjacência filtrada por bloqueios
  const adjacency = useMemo(
    () => (invalidGraph ? null : buildAdjacency(graph, blocked)),
    [graph, blocked, invalidGraph],
  );

  // → BFS/DFS. Recalculadas automaticamente quando os bloqueios mudam (RF07),
  // mas só se a consulta já foi executada e as entradas continuam válidas.
  const route = useMemo(
    () => (adjacency && routeQueried && originId && destinationId ? bfsRoute(adjacency, originId, destinationId) : null),
    [adjacency, routeQueried, originId, destinationId],
  );
  const reach = useMemo(
    () => (adjacency && reachQueried && originId ? dfsReachability(adjacency, originId) : null),
    [adjacency, reachQueried, originId],
  );

  const labels = useMemo(() => new Map(graph.nodes?.map((n) => [n.id, n.label]) ?? []), [graph]);
  const labelOf = useCallback((id: NodeId) => labels.get(id) ?? id, [labels]);

  // Trocar origem/destino limpa o resultado relacionado até nova consulta.
  const changeOrigin = (id: NodeId) => {
    setOriginId(id);
    setRouteQueried(false);
    setReachQueried(false);
    setRouteIncomplete(false);
    setReachIncomplete(false);
  };
  const changeDestination = (id: NodeId) => {
    setDestinationId(id);
    setRouteQueried(false);
    setRouteIncomplete(false);
  };

  const searchRoute = () => {
    const incomplete = !originId || !destinationId;
    setRouteIncomplete(incomplete);
    setRouteQueried(!incomplete);
  };
  const queryReach = () => {
    setReachIncomplete(!originId);
    setReachQueried(!!originId);
  };

  const toggleEdge = (edgeId: EdgeId, value: boolean) => {
    try {
      setBlocked(setEdgeBlocked(graph, blocked, edgeId, value));
      setActionError(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : String(err));
    }
  };
  const restore = () => {
    setBlocked(resetBlocks());
    setActionError(null);
  };

  const onNodeClick = (id: NodeId) => {
    if (tab === 'alcance' || !originId) changeOrigin(id);
    else changeDestination(id);
  };

  const tabRefs = useRef<Record<Tab, HTMLButtonElement | null>>({ rota: null, alcance: null });
  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const next: Tab = tab === 'rota' ? 'alcance' : 'rota';
    setTab(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <div className="app">
      <header className="header">
        <div className="header__brand" aria-hidden="true">
          <svg viewBox="0 0 32 32" width="34" height="34">
            <rect width="32" height="32" rx="8" className="brand-bg" />
            <path d="M9 22 L16 10 L23 22 Z" className="brand-lines" />
            <circle cx="9" cy="22" r="3" className="brand-dot" />
            <circle cx="16" cy="10" r="3" className="brand-dot" />
            <circle cx="23" cy="22" r="3" className="brand-dot" />
          </svg>
        </div>
        <div>
          <h1>Campus em Grafos</h1>
          <p className="header__sub">{description}</p>
        </div>
      </header>

      <main className="layout">
        <section className="map-area" aria-labelledby="mapa-titulo">
          <h2 id="mapa-titulo" className="visually-hidden">
            Mapa
          </h2>
          {invalidGraph ? (
            <div className="msg msg--error msg--block" role="alert">
              <strong>Não foi possível carregar o mapa: os dados do grafo são inválidos.</strong>
              <ul>
                {validation.errors.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
              <p>As consultas ficam desativadas até que os dados sejam corrigidos.</p>
            </div>
          ) : (
            <>
              <CampusMap
                graph={graph}
                decorated={decorated}
                blocked={blocked}
                route={route}
                reach={reach}
                originId={originId}
                destinationId={destinationId}
                onEdgeClick={(id) => toggleEdge(id, !blocked.has(id))}
                onNodeClick={onNodeClick}
              />
              <Legend decorated={decorated} />
            </>
          )}
          <p className="disclaimer">
            {decorated ? (
              <>
                <strong>Mapa esquemático acadêmico inspirado no campus UnB Gama.</strong> Posições aproximadas, sem
                escala; caminhos simplificados para fins didáticos — não é mapa oficial nem indica acessibilidade física.
              </>
            ) : (
              <>{description}.</>
            )}
          </p>
        </section>

        <aside className="panel" aria-label="Operações no grafo">
          {actionError && (
            <p className="msg msg--error" role="alert">
              {actionError}
            </p>
          )}
          <div className="tabs" role="tablist" aria-label="Consultas" onKeyDown={onTabKey}>
            {(
              [
                ['rota', 'Buscar rota'],
                ['alcance', 'Consultar alcance'],
              ] as const
            ).map(([id, text]) => (
              <button
                key={id}
                ref={(el) => {
                  tabRefs.current[id] = el;
                }}
                id={`tab-${id}`}
                role="tab"
                type="button"
                aria-selected={tab === id}
                aria-controls={`painel-${id}`}
                tabIndex={tab === id ? 0 : -1}
                className="tabs__tab"
                onClick={() => setTab(id)}
              >
                {text}
              </button>
            ))}
          </div>
          <div id="painel-rota" role="tabpanel" aria-labelledby="tab-rota" hidden={tab !== 'rota'}>
            <RouteSection
              graph={graph}
              disabled={invalidGraph}
              originId={originId}
              destinationId={destinationId}
              onOrigin={changeOrigin}
              onDestination={changeDestination}
              onSearch={searchRoute}
              incomplete={routeIncomplete}
              result={route}
              labelOf={labelOf}
            />
          </div>
          <div id="painel-alcance" role="tabpanel" aria-labelledby="tab-alcance" hidden={tab !== 'alcance'}>
            <ReachSection
              graph={graph}
              disabled={invalidGraph}
              originId={originId}
              onOrigin={changeOrigin}
              onQuery={queryReach}
              incomplete={reachIncomplete}
              result={reach}
              labelOf={labelOf}
            />
          </div>
          {!invalidGraph && (
            <BlocksSection
              graph={graph}
              disabled={invalidGraph}
              blocked={blocked}
              onToggle={toggleEdge}
              onReset={restore}
              labelOf={labelOf}
            />
          )}
        </aside>
      </main>
    </div>
  );
}
