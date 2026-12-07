import type { CampusGraph, EdgeId, NodeId, ReachabilityResult, RouteResult } from '../shared/types';

type LabelOf = (id: NodeId) => string;

function NodeSelect({
  id,
  label,
  value,
  graph,
  disabled,
  onChange,
}: {
  id: string;
  label: string;
  value: NodeId;
  graph: CampusGraph;
  disabled: boolean;
  onChange: (v: NodeId) => void;
}) {
  const nodes = [...graph.nodes].sort((a, b) => a.label.localeCompare(b.label, 'pt-BR'));
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)}>
        <option value="">Escolha um local…</option>
        {nodes.map((n) => (
          <option key={n.id} value={n.id}>
            {n.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function RouteSection(props: {
  graph: CampusGraph;
  disabled: boolean;
  originId: NodeId;
  destinationId: NodeId;
  onOrigin: (id: NodeId) => void;
  onDestination: (id: NodeId) => void;
  onSearch: () => void;
  incomplete: boolean;
  result: RouteResult | null;
  labelOf: LabelOf;
}) {
  const { result, labelOf } = props;
  return (
    <div className="section">
      <p className="section__intro">
        Encontra a rota com o <strong>menor número de trechos</strong> (BFS). Não considera distância física nem
        tempo de caminhada.
      </p>
      <NodeSelect id="origem" label="Origem" value={props.originId} graph={props.graph} disabled={props.disabled} onChange={props.onOrigin} />
      <NodeSelect
        id="destino"
        label="Destino"
        value={props.destinationId}
        graph={props.graph}
        disabled={props.disabled}
        onChange={props.onDestination}
      />
      <button type="button" className="btn btn--primary" onClick={props.onSearch} disabled={props.disabled}>
        Buscar rota
      </button>

      <div className="result" aria-live="polite">
        {props.incomplete ? (
          <p className="msg msg--warn">Escolha a origem e o destino antes de buscar.</p>
        ) : !result ? (
          <p className="msg msg--muted">Nenhuma rota consultada ainda.</p>
        ) : result.status === 'invalid' ? (
          <p className="msg msg--error">Entrada inválida. {result.message}</p>
        ) : result.status === 'unreachable' ? (
          <p className="msg msg--error">
            <strong>Sem rota</strong> de {labelOf(props.originId)} até {labelOf(props.destinationId)} com os caminhos
            liberados.
          </p>
        ) : (
          <>
            <p className="msg msg--ok">
              <strong>
                {result.hops === 0 ? 'Origem e destino são o mesmo local' : `Rota com ${result.hops} ${result.hops === 1 ? 'trecho' : 'trechos'}`}
              </strong>
            </p>
            <ol className="route-list">
              {result.path.map((id) => (
                <li key={id}>{labelOf(id)}</li>
              ))}
            </ol>
          </>
        )}
      </div>
      {result && result.status !== 'invalid' && (
        <details className="edu">
          <summary>Como a BFS chegou aqui</summary>
          <p>
            A busca explora o mapa em camadas a partir da origem, usando uma fila. Cada local é marcado ao entrar na
            fila; ao retirar o destino, o caminho é reconstruído pelos predecessores.
          </p>
          <p>
            Locais descobertos: <strong>{result.visitedOrder.length}</strong> — {result.visitedOrder.map(labelOf).join(' → ')}
          </p>
        </details>
      )}
    </div>
  );
}

export function ReachSection(props: {
  graph: CampusGraph;
  disabled: boolean;
  originId: NodeId;
  onOrigin: (id: NodeId) => void;
  onQuery: () => void;
  incomplete: boolean;
  result: ReachabilityResult | null;
  labelOf: LabelOf;
}) {
  const { result, labelOf } = props;
  const byLabel = (ids: NodeId[]) => [...ids].sort((a, b) => labelOf(a).localeCompare(labelOf(b), 'pt-BR'));
  return (
    <div className="section">
      <p className="section__intro">
        Lista os locais que continuam <strong>conectados</strong> à origem (DFS). Indica conectividade no grafo, não
        acessibilidade física.
      </p>
      <NodeSelect id="origem-alcance" label="Origem" value={props.originId} graph={props.graph} disabled={props.disabled} onChange={props.onOrigin} />
      <button type="button" className="btn btn--primary" onClick={props.onQuery} disabled={props.disabled}>
        Consultar alcance
      </button>
      <div className="result" aria-live="polite">
        {props.incomplete ? (
          <p className="msg msg--warn">Escolha a origem antes de consultar.</p>
        ) : !result ? (
          <p className="msg msg--muted">Nenhum alcance consultado ainda.</p>
        ) : result.status === 'invalid' ? (
          <p className="msg msg--error">Entrada inválida. {result.message}</p>
        ) : (
          <div className="reach-lists">
            <div>
              <h3 className="reach-title reach-title--ok">
                <span aria-hidden="true">✓</span> Alcançáveis ({result.reachable.length})
              </h3>
              <ul>
                {byLabel(result.reachable).map((id) => (
                  <li key={id}>{labelOf(id)}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="reach-title reach-title--no">
                <span aria-hidden="true">×</span> Inalcançáveis ({result.unreachable.length})
              </h3>
              {result.unreachable.length === 0 ? (
                <p className="msg msg--muted">Nenhum — todos os locais estão conectados à origem.</p>
              ) : (
                <ul>
                  {byLabel(result.unreachable).map((id) => (
                    <li key={id}>{labelOf(id)}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>
      {result?.status === 'ok' && (
        <details className="edu">
          <summary>Ordem de exploração da DFS</summary>
          <p>
            A DFS percorre todos os locais alcançáveis indo o mais fundo possível antes de voltar. Esta ordem{' '}
            <strong>não</strong> é uma rota.
          </p>
          <p>{result.visitedOrder.map(labelOf).join(' → ')}</p>
        </details>
      )}
    </div>
  );
}

export function BlocksSection(props: {
  graph: CampusGraph;
  disabled: boolean;
  blocked: ReadonlySet<EdgeId>;
  onToggle: (edgeId: EdgeId, value: boolean) => void;
  onReset: () => void;
  labelOf: LabelOf;
}) {
  const { graph, blocked, labelOf } = props;
  const edges = graph.edges
    .map((e) => {
      const [a, b] = [labelOf(e.source), labelOf(e.target)].sort((x, y) => x.localeCompare(y, 'pt-BR'));
      return { id: e.id, name: `${a} ↔ ${b}` };
    })
    .sort((x, y) => x.name.localeCompare(y.name, 'pt-BR'));
  const allBlocked = edges.length > 0 && blocked.size === edges.length;
  return (
    <section className="panel-block" aria-labelledby="bloqueios-titulo">
      <div className="panel-block__head">
        <h2 id="bloqueios-titulo">Caminhos bloqueados</h2>
        <span className="pill" aria-live="polite">
          {blocked.size} de {edges.length}
        </span>
      </div>
      <p className="section__intro">Marque para bloquear um caminho (vale nos dois sentidos). Clicar numa linha do mapa também alterna o bloqueio.</p>
      {allBlocked && <p className="msg msg--warn">Todos os caminhos estão bloqueados: cada local só alcança a si mesmo.</p>}
      <ul className="block-list">
        {edges.map((e) => (
          <li key={e.id}>
            <label className={`check${blocked.has(e.id) ? ' check--on' : ''}`}>
              <input
                type="checkbox"
                checked={blocked.has(e.id)}
                disabled={props.disabled}
                onChange={(ev) => props.onToggle(e.id, ev.target.checked)}
              />
              <span>{e.name}</span>
            </label>
          </li>
        ))}
      </ul>
      <button type="button" className="btn" onClick={props.onReset} disabled={props.disabled || blocked.size === 0}>
        Restaurar caminhos
      </button>
    </section>
  );
}

export function Legend({ decorated }: { decorated: boolean }) {
  return (
    <ul className="legend" aria-label="Legenda do mapa">
      <li>
        <svg width="34" height="14" aria-hidden="true"><line x1="2" y1="7" x2="32" y2="7" className="lg-base" /></svg>
        Caminho liberado
      </li>
      <li>
        <svg width="34" height="14" aria-hidden="true"><line x1="2" y1="7" x2="32" y2="7" className="lg-blocked" /><text x="17" y="11" textAnchor="middle" className="lg-x">×</text></svg>
        Caminho bloqueado (tracejado, ×)
      </li>
      <li>
        <svg width="34" height="14" aria-hidden="true"><line x1="2" y1="7" x2="32" y2="7" className="lg-route" /></svg>
        Rota encontrada (BFS)
      </li>
      <li>
        <svg width="20" height="20" aria-hidden="true"><circle cx="10" cy="10" r="7" className="lg-node" /></svg>
        Prédio
      </li>
      <li>
        <svg width="20" height="20" aria-hidden="true"><rect x="4" y="4" width="12" height="12" rx="2" transform="rotate(45 10 10)" className="lg-node" /></svg>
        Entrada / estacionamento
      </li>
      <li>
        <span className="lg-pin lg-pin--o" aria-hidden="true">O</span>Origem
        <span className="lg-pin lg-pin--d" aria-hidden="true">D</span>Destino
      </li>
      <li>
        <svg width="20" height="20" aria-hidden="true"><circle cx="10" cy="10" r="7" className="lg-node lg-node--ok" /><path d="M6.5 10 L9 12.5 L13.5 7.5" className="lg-check" /></svg>
        Alcançável (DFS)
      </li>
      <li>
        <svg width="20" height="20" aria-hidden="true"><circle cx="10" cy="10" r="7" className="lg-node lg-node--no" /><path d="M7 7 L13 13 M13 7 L7 13" className="lg-cross" /></svg>
        Inalcançável (DFS)
      </li>
      {decorated && (
        <li>
          <svg width="20" height="20" aria-hidden="true"><rect x="3" y="5" width="14" height="10" className="decor decor--building" /></svg>
          Construção (decorativa, não navegável)
        </li>
      )}
    </ul>
  );
}
