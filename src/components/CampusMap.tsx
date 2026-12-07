import { useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import type {
  CampusEdge,
  CampusGraph,
  CampusNode,
  EdgeId,
  NodeId,
  ReachabilityResult,
  RouteResult,
} from '../shared/types';
import { decorShapes } from '../data/campusDecor';
import { labelPlacement } from './mapLabels';

const W = 1000;
const H = 700;
const MIN_SCALE = 1;
const MAX_SCALE = 3;

interface Props {
  graph: CampusGraph;
  decorated: boolean;
  blocked: ReadonlySet<EdgeId>;
  route: RouteResult | null;
  reach: ReachabilityResult | null;
  originId: NodeId;
  destinationId: NodeId;
  onEdgeClick?: (edgeId: EdgeId) => void;
  onNodeClick?: (nodeId: NodeId) => void;
}

interface View {
  scale: number;
  cx: number;
  cy: number;
}

const INITIAL_VIEW: View = { scale: 1, cx: W / 2, cy: H / 2 };

function clampView(v: View): View {
  const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, v.scale));
  const halfW = W / 2 / scale;
  const halfH = H / 2 / scale;
  return {
    scale,
    cx: Math.min(W - halfW, Math.max(halfW, v.cx)),
    cy: Math.min(H - halfH, Math.max(halfH, v.cy)),
  };
}

function edgePoints(edge: CampusEdge, pos: Map<NodeId, CampusNode>) {
  const a = pos.get(edge.source)!;
  const b = pos.get(edge.target)!;
  return [{ x: a.x, y: a.y }, ...(edge.via ?? []), { x: b.x, y: b.y }];
}

function pathD(points: { x: number; y: number }[]) {
  return points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x} ${p.y}`).join(' ');
}

/** Ponto no meio do comprimento da polilinha, para o símbolo de bloqueio. */
function midpoint(points: { x: number; y: number }[]) {
  const lens = points.slice(1).map((p, i) => Math.hypot(p.x - points[i].x, p.y - points[i].y));
  let half = lens.reduce((s, l) => s + l, 0) / 2;
  for (let i = 0; i < lens.length; i++) {
    if (half <= lens[i]) {
      const t = lens[i] === 0 ? 0 : half / lens[i];
      return {
        x: points[i].x + (points[i + 1].x - points[i].x) * t,
        y: points[i].y + (points[i + 1].y - points[i].y) * t,
      };
    }
    half -= lens[i];
  }
  return points[0];
}

export function CampusMap({
  graph,
  decorated,
  blocked,
  route,
  reach,
  originId,
  destinationId,
  onEdgeClick,
  onNodeClick,
}: Props) {
  const [view, setView] = useState<View>(INITIAL_VIEW);
  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef<{ x: number; y: number; view: View; moved: boolean } | null>(null);
  const suppressClick = useRef(false);

  const pos = useMemo(() => new Map(graph.nodes.map((n) => [n.id, n])), [graph]);
  const routeEdges = useMemo(() => new Set(route?.status === 'found' ? route.edgePath : []), [route]);
  const reachable = useMemo(() => new Set(reach?.status === 'ok' ? reach.reachable : []), [reach]);
  const reachActive = reach?.status === 'ok';

  const vw = W / view.scale;
  const vh = H / view.scale;
  const viewBox = `${view.cx - vw / 2} ${view.cy - vh / 2} ${vw} ${vh}`;

  const zoom = (factor: number) => setView((v) => clampView({ ...v, scale: v.scale * factor }));
  const pan = (dx: number, dy: number) =>
    setView((v) => clampView({ ...v, cx: v.cx + dx / v.scale, cy: v.cy + dy / v.scale }));

  const onPointerDown = (e: PointerEvent<SVGSVGElement>) => {
    if (view.scale === 1) return;
    drag.current = { x: e.clientX, y: e.clientY, view, moved: false };
  };
  const onPointerMove = (e: PointerEvent<SVGSVGElement>) => {
    const d = drag.current;
    const svg = svgRef.current;
    if (!d || !svg) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 4) return;
    if (!d.moved) svg.setPointerCapture(e.pointerId);
    d.moved = true;
    const rect = svg.getBoundingClientRect();
    const unit = Math.max(vw / rect.width, vh / rect.height);
    setView(clampView({ ...d.view, cx: d.view.cx - dx * unit, cy: d.view.cy - dy * unit }));
  };
  const onPointerUp = () => {
    suppressClick.current = !!drag.current?.moved;
    drag.current = null;
  };
  const guardedClick = (fn: () => void) => () => {
    if (suppressClick.current) {
      suppressClick.current = false;
      return;
    }
    fn();
  };

  const onKeyDown = (e: KeyboardEvent<SVGSVGElement>) => {
    const step = 60;
    const actions: Record<string, () => void> = {
      ArrowLeft: () => pan(-step, 0),
      ArrowRight: () => pan(step, 0),
      ArrowUp: () => pan(0, -step),
      ArrowDown: () => pan(0, step),
      '+': () => zoom(1.25),
      '=': () => zoom(1.25),
      '-': () => zoom(0.8),
      '0': () => setView(INITIAL_VIEW),
    };
    const action = actions[e.key];
    if (action) {
      e.preventDefault();
      action();
    }
  };

  const drawable = graph.edges.filter((e) => pos.has(e.source) && pos.has(e.target));

  return (
    <div className="map">
      <div className="map__toolbar" role="group" aria-label="Controles de visualização do mapa">
        <button type="button" onClick={() => zoom(1.25)} aria-label="Ampliar mapa" disabled={view.scale >= MAX_SCALE}>
          +
        </button>
        <button type="button" onClick={() => zoom(0.8)} aria-label="Reduzir mapa" disabled={view.scale <= MIN_SCALE}>
          −
        </button>
        <button type="button" onClick={() => setView(INITIAL_VIEW)} disabled={view === INITIAL_VIEW}>
          Enquadramento inicial
        </button>
      </div>

      <svg
        ref={svgRef}
        className={`map__svg${view.scale > 1 ? ' map__svg--pannable' : ''}`}
        viewBox={viewBox}
        preserveAspectRatio="xMidYMid meet"
        role="group"
        tabIndex={0}
        aria-label="Mapa esquemático. Setas movem o mapa ampliado; + e − mudam o zoom; 0 volta ao enquadramento inicial. As mesmas informações estão nos painéis em texto."
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <defs>
          <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="8" className="map__hatch" />
          </pattern>
        </defs>

        <rect x="0" y="0" width={W} height={H} className="map__bg" />

        {decorated && (
          <g aria-hidden="true">
            {decorShapes.map((s) => (
              <polygon key={s.id} points={s.points.map((p) => p.join(',')).join(' ')} className={`decor decor--${s.kind}`} />
            ))}
            <text x="250" y="290" className="decor__road-label" transform="rotate(-41 250 290)">
              DF-480
            </text>
          </g>
        )}

        {/* 1. caminhos base */}
        <g aria-hidden="true">
          {drawable.map((e) =>
            blocked.has(e.id) ? null : (
              <path key={e.id} d={pathD(edgePoints(e, pos))} className="edge edge--base" />
            ),
          )}
        </g>

        {/* 2. bloqueios: tracejado + símbolo */}
        <g aria-hidden="true">
          {drawable
            .filter((e) => blocked.has(e.id))
            .map((e) => {
              const pts = edgePoints(e, pos);
              const m = midpoint(pts);
              return (
                <g key={e.id}>
                  <path d={pathD(pts)} className="edge edge--blocked" />
                  <g transform={`translate(${m.x} ${m.y})`} className="blocked-mark">
                    <circle r="10" />
                    <path d="M-4.5 -4.5 L4.5 4.5 M4.5 -4.5 L-4.5 4.5" />
                  </g>
                </g>
              );
            })}
        </g>

        {/* 3. rota BFS (nunca inclui arestas bloqueadas) */}
        <g aria-hidden="true">
          {drawable
            .filter((e) => routeEdges.has(e.id) && !blocked.has(e.id))
            .map((e) => {
              const d = pathD(edgePoints(e, pos));
              return (
                <g key={e.id}>
                  <path d={d} className="edge edge--route-halo" />
                  <path d={d} className="edge edge--route" />
                </g>
              );
            })}
        </g>

        {/* áreas de clique (atalho; a lista no painel é a forma principal) */}
        {onEdgeClick && (
          <g aria-hidden="true">
            {drawable.map((e) => (
              <path
                key={e.id}
                d={pathD(edgePoints(e, pos))}
                className="edge edge--hit"
                onClick={guardedClick(() => onEdgeClick(e.id))}
              >
                <title>{blocked.has(e.id) ? 'Clique para liberar este caminho' : 'Clique para bloquear este caminho'}</title>
              </path>
            ))}
          </g>
        )}

        {/* 4. nós e rótulos */}
        <g aria-hidden="true">
          {graph.nodes.map((n) => {
            const lp = labelPlacement(n.id, n.label);
            const isOrigin = n.id === originId;
            const isDest = n.id === destinationId;
            const reachClass = reachActive ? (reachable.has(n.id) ? ' node--reachable' : ' node--unreachable') : '';
            return (
              <g
                key={n.id}
                transform={`translate(${n.x} ${n.y})`}
                className={`node node--${n.kind}${reachClass}${onNodeClick ? ' node--clickable' : ''}`}
                onClick={onNodeClick ? guardedClick(() => onNodeClick(n.id)) : undefined}
              >
                <title>{n.label}</title>
                <circle r="20" className="node__hit" />
                {n.kind === 'entrance' ? (
                  <rect x="-9" y="-9" width="18" height="18" rx="3" className="node__shape" transform="rotate(45)" />
                ) : n.kind === 'junction' ? (
                  <circle r="6" className="node__shape" />
                ) : (
                  <circle r="10" className="node__shape" />
                )}
                {reachActive && !reachable.has(n.id) && (
                  <path d="M-5 -5 L5 5 M5 -5 L-5 5" className="node__cross" />
                )}
                {reachActive && reachable.has(n.id) && <path d="M-5 0 L-1.5 4 L5 -4" className="node__check" />}
                {(isOrigin || isDest) && (
                  <g className={`marker ${isOrigin ? 'marker--origin' : 'marker--dest'}`} transform="translate(0 -30)">
                    <path d="M0 14 L-6 6 A11 11 0 1 1 6 6 Z" />
                    <text y="2" textAnchor="middle">
                      {isOrigin && isDest ? 'O=D' : isOrigin ? 'O' : 'D'}
                    </text>
                  </g>
                )}
                <text x={lp.dx} y={lp.dy} textAnchor={lp.anchor} className="node__label">
                  {lp.short}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
