// Rótulos curtos e posição dos rótulos no mapa (apenas apresentação).
// O texto completo continua em `label` no campus.json e é usado nos painéis.

export interface LabelPlacement {
  short: string;
  dx: number;
  dy: number;
  anchor: 'start' | 'middle' | 'end';
}

const placements: Record<string, LabelPlacement> = {
  entrada_rotatoria: { short: 'Entrada rotatória', dx: -16, dy: 5, anchor: 'end' },
  entrada_sudoeste: { short: 'Entrada inferior', dx: -14, dy: 34, anchor: 'start' },
  estac_principal: { short: 'Estac. principal', dx: 16, dy: 5, anchor: 'start' },
  estac_quadra: { short: 'Estac. quadra', dx: 0, dy: 32, anchor: 'middle' },
  uac: { short: 'UAC', dx: -14, dy: -12, anchor: 'end' },
  ued: { short: 'UED', dx: -16, dy: 22, anchor: 'end' },
  vagas_ued: { short: 'Vagas UED', dx: -14, dy: -12, anchor: 'end' },
  ru: { short: 'RU', dx: 16, dy: -8, anchor: 'start' },
  quadra: { short: 'Quadra', dx: 12, dy: -14, anchor: 'start' },
  containers: { short: 'Containers', dx: -16, dy: 5, anchor: 'end' },
  labs: { short: 'Laboratórios', dx: 16, dy: 22, anchor: 'start' },
};

export function labelPlacement(id: string, label: string): LabelPlacement {
  return placements[id] ?? { short: label, dx: 0, dy: -18, anchor: 'middle' };
}
