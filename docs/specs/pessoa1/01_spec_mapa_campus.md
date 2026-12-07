# SPEC-P1-01 — Construção do mapa inspirado no campus UnB Gama

## Entrada
Foto aérea a ser fornecida pelo usuário. Guardar uma cópia autorizada em `referencias/` no projeto e registrar data, nome do arquivo e limitações. O mapa final é uma simplificação didática, não levantamento oficial.

## Processo
1. Inspecionar a imagem completa e reconhecer os volumes principais e os caminhos visíveis.
2. Selecionar construções de maior destaque e entradas; usar cruzamentos como vértices quando necessários para evitar conexões falsas.
3. Priorizar 8 a 12 vértices. Representar construções secundárias como elementos decorativos não navegáveis.
4. Identificar construções apenas quando houver legenda ou confirmação. Para identidade incerta, usar “Bloco A”, “Bloco B” etc.; não presumir biblioteca, restaurante ou laboratório pela aparência.
5. Registrar em `referencias/correspondencia_mapa.md`: ID, rótulo, posição na foto, evidência, confiança e se o caminho é observado ou fictício.
6. Transformar a organização espacial em SVG com `viewBox="0 0 1000 700"`, mantendo posições relativas, sem exigir escala métrica.
7. Criar `src/data/campus.json` segundo o contrato. Posicionar o vértice do prédio próximo ao acesso representado. Caminhos não devem atravessar construções ou obstáculos sem justificativa.
8. Conferir nomes e conexões incertos com o usuário quando necessário; se não houver confirmação, manter rótulos neutros e declarar a simplificação.

## Regras
- Não calcular distância real com base nos pixels.
- O desenho pode sugerir caminhos curvos via `via`, mas os algoritmos usam apenas origem/destino de cada aresta.
- Um cruzamento navegável exige vértice explícito.
- Empregar IDs estáveis e sem espaços; rótulos podem conter acentos.
- Incluir caminhos alternativos para a demonstração somente se plausíveis ou claramente identificados como fictícios.
- Preferir redesenho limpo à foto como fundo da interface; usar a foto como referência de composição.
- Incluir no aplicativo: “Mapa esquemático acadêmico inspirado no campus UnB Gama”.

## Aceitação
- [ ] Arquivo validado pela rotina da Pessoa 2.
- [ ] Todos os locais são legíveis, sem sobreposição grave.
- [ ] Arestas ligam apenas vértices existentes.
- [ ] Nomes não confirmados permanecem neutros.
- [ ] Correspondência entre foto e esquema documentada.
- [ ] Há cenário demonstrável de rota alternativa e de isolamento após bloqueios.
