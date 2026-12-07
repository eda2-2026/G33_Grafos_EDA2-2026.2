// Elementos decorativos (NÃO navegáveis) do mapa esquemático.
// As formas foram traçadas sobre a imagem de referência
// `referencias/pontos-aprovados-pelo-usuario.png` (2408 × 1521 px) e
// convertidas para o viewBox 1000 × 700 pela mesma transformação usada nos
// vértices de `campus.json`. Detalhes em `referencias/correspondencia_mapa.md`.

type Pt = [number, number];

/** Transformação imagem de referência → viewBox (sem escala métrica). */
export function toSvg([px, py]: Pt): Pt {
  return [Math.round((px - 180) * 0.82 + 40), Math.round((py - 450) * 0.72 + 30)];
}

const rect = (x1: number, y1: number, x2: number, y2: number): Pt[] => [
  [x1, y1],
  [x2, y1],
  [x2, y2],
  [x1, y2],
];

export interface DecorShape {
  id: string;
  kind: 'campus' | 'road' | 'building' | 'parking' | 'court' | 'small';
  label?: string;
  points: Pt[];
}

const raw: DecorShape[] = [
  {
    id: 'area-campus',
    kind: 'campus',
    points: [[1152, 453], [1262, 580], [1279, 1090], [1073, 1360], [755, 1328], [437, 1105], [182, 1152]],
  },
  { id: 'df-480', kind: 'road', label: 'DF-480', points: [[970, 168], [1130, 168], [127, 1171], [127, 1011]] },
  { id: 'estac-principal', kind: 'parking', points: [[950, 566], [1098, 541], [1195, 619], [1200, 800], [1105, 797], [961, 646]] },
  { id: 'estac-quadra', kind: 'parking', points: rect(1168, 947, 1266, 1061) },
  { id: 'uac', kind: 'building', label: 'UAC', points: [[731, 724], [834, 633], [988, 790], [882, 887]] },
  { id: 'ued', kind: 'building', label: 'UED', points: [[503, 970], [636, 811], [732, 889], [604, 1043]] },
  { id: 'ru', kind: 'building', label: 'RU', points: [[960, 890], [1022, 843], [1077, 902], [1015, 968]] },
  { id: 'quadra', kind: 'court', points: rect(1037, 971, 1125, 1063) },
  { id: 'labs', kind: 'building', label: 'LABS', points: [[958, 1102], [1033, 1101], [1033, 1278], [964, 1278]] },
  { id: 'container-1', kind: 'small', points: [[852, 928], [891, 896], [920, 931], [884, 964]] },
  { id: 'container-2', kind: 'small', points: rect(823, 1035, 858, 1069) },
  { id: 'container-3', kind: 'small', points: rect(855, 1066, 896, 1101) },
  { id: 'container-4', kind: 'small', points: rect(839, 1144, 871, 1219) },
  { id: 'container-5', kind: 'small', points: rect(879, 1146, 909, 1268) },
  { id: 'container-6', kind: 'small', points: rect(922, 1106, 950, 1267) },
  { id: 'container-7', kind: 'small', points: rect(874, 1281, 901, 1336) },
];

export const decorShapes: DecorShape[] = raw.map((s) => ({ ...s, points: s.points.map(toSvg) }));
