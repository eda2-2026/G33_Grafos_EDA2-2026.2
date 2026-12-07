# Correspondência entre as referências e o mapa esquemático

Mapa esquemático acadêmico inspirado no campus UnB Gama. É uma simplificação didática,
não um levantamento oficial. Não há escala métrica: as distâncias em pixels não são usadas
pelos algoritmos.

## Referências usadas

| Arquivo | Recebido em | Origem | Uso |
|---|---|---|---|
| `pontos-aprovados-pelo-usuario.png` (2408 × 1521 px) | 07/12/2026 | Esquema "UnB Gama — pontos para aprovação", enviado pelo integrante (Pessoa 1) com os locais marcados por ele | Posições dos vértices e formas decorativas |
| Captura do Google Maps, modo mapa (não versionada) | 07/12/2026 | Enviada pelo integrante | Confirmação dos nomes UAC e UED e da disposição geral |
| Captura do Google Maps, modo satélite (não versionada) | 07/12/2026 | Enviada pelo integrante | Conferência visual de volumes, estacionamentos, quadra e containers |

As capturas do Google Maps **não foram colocadas no repositório** porque as imagens do
Google têm termos de uso próprios e o repositório é público. Se a dupla quiser guardá-las,
basta adicioná-las a esta pasta.

### Limitações
- As posições vêm do esquema aprovado, que já é aproximado. Não há medição.
- O esquema aprovado diz "Sem rotas definidas". Por isso **todos os caminhos (arestas) foram
  inferidos** pela disposição dos prédios e pelas trilhas visíveis no satélite. Nenhum deles foi
  confirmado como caminho real. Ver a tabela de arestas.
- Os pontos 23 e 24 (possíveis pontos de ônibus) estavam marcados como "confirmar" e ficaram fora
  do grafo.

## Transformação de coordenadas

Para cada ponto (px, py) da imagem de referência:

```
x = (px − 180) × 0,82 + 40
y = (py − 450) × 0,72 + 30
```

A transformação recorta a parte superior da rodovia e preenche o viewBox 1000 × 700. Por isso
há uma leve diferença entre as escalas horizontal e vertical, aceitável num mapa sem escala.
A mesma função (`toSvg` em `src/data/campusDecor.ts`) desenha as construções decorativas.

## Vértices (11)

| ID | Rótulo | Ponto no esquema | Posição na imagem (px) | SVG (x, y) | Evidência | Confiança |
|---|---|---|---|---|---|---|
| `entrada_rotatoria` | Entrada da rotatória | 01 | (1183, 497) | (862, 64) | Marcado pelo usuário; rotatória visível no satélite | Alta |
| `entrada_sudoeste` | Entrada inferior esquerda | 02 | (226, 1146) | (78, 531) | Marcado pelo usuário | Alta |
| `estac_principal` | Estacionamento principal | 03 | (1088, 667) | (785, 186) | Marcado pelo usuário; estacionamento visível no satélite | Alta |
| `estac_quadra` | Estacionamento da quadra | 04 | (1215, 1006) | (889, 430) | Marcado pelo usuário | Alta |
| `uac` | UAC — Unidade Acadêmica | 20 | (880, 885)* | (612, 346) | Nome no Google Maps e no esquema | Alta |
| `ued` | UED — Unidade de Ensino e Docência | 22 | (667, 954) | (439, 393) | Nome no Google Maps e no esquema | Alta |
| `vagas_ued` | Vagas da UED | 09 (representa 07–11) | (506, 871) | (307, 333) | Marcado pelo usuário | Alta |
| `ru` | Restaurante Universitário (RU) | 19 | (987, 948) | (702, 389) | Marcado pelo usuário | Alta |
| `quadra` | Quadra poliesportiva | 12 | (1080, 1014) | (778, 436) | Marcado pelo usuário; quadra visível no satélite | Alta |
| `containers` | Containers | 14 (representa 13–17) | (848, 1013) | (588, 435) | Marcado pelo usuário; acessos com nomes provisórios | Média |
| `labs` | Bloco de laboratórios | 18 | (974, 1122) | (691, 514) | Marcado pelo usuário; Google Maps mostra LTDTEA e Lab Livre na área | Alta |

\* O vértice da UAC foi deslocado cerca de 30 px na imagem, do ponto 20 para o canto inferior do
prédio, junto ao mesmo acesso. Assim os caminhos vindos do estacionamento e do RU chegam sem
atravessar o prédio nem o container menor.

Pontos agrupados para manter o grafo entre 8 e 12 vértices:
- 05 e 06 (vagas da UAC) foram representados pela curva do caminho `uac__vagas_ued` e não viraram vértices;
- 07, 08, 10 e 11 (vagas da UED) foram agrupados em `vagas_ued`;
- 13, 15, 16 e 17 (acessos dos containers) foram agrupados em `containers`;
- 21 (entrada da UED junto às vagas) é o ponto por onde a aresta `ued__vagas_ued` atravessa o prédio.

## Arestas (14) — todas inferidas, a confirmar

| ID | Liga | Tipo | Justificativa |
|---|---|---|---|
| `entrada_rotatoria__estac_principal` | Entrada da rotatória ↔ Estacionamento principal | inferido | Acesso da rotatória ao estacionamento |
| `estac_principal__estac_quadra` | Estacionamento principal ↔ Estacionamento da quadra | inferido | Via lateral leste visível no satélite |
| `estac_principal__uac` | Estacionamento principal ↔ UAC | inferido | Contorna a UAC pelo lado do RU |
| `estac_quadra__quadra` | Estacionamento da quadra ↔ Quadra | inferido | Vizinhos imediatos |
| `labs__quadra` | Laboratórios ↔ Quadra | inferido | Vizinhos imediatos |
| `quadra__ru` | Quadra ↔ RU | inferido | Vizinhos imediatos |
| `ru__uac` | RU ↔ UAC | inferido | Pátio entre os prédios |
| `containers__uac` | Containers ↔ UAC | inferido | Pátio central |
| `containers__labs` | Containers ↔ Laboratórios | inferido | Pátio sul |
| `uac__ued` | UAC ↔ UED | inferido | Pátio arborizado entre os prédios |
| `ued__vagas_ued` | UED ↔ Vagas da UED | inferido | **Atravessa a UED** pelas entradas 21 e 22 marcadas pelo usuário |
| `uac__vagas_ued` | UAC ↔ Vagas da UED | inferido | Faixa de vagas ao longo da DF-480 (pontos 05–08) |
| `entrada_sudoeste__vagas_ued` | Entrada inferior ↔ Vagas da UED | inferido | Faixa de vagas ao longo da rodovia |
| `containers__entrada_sudoeste` | Containers ↔ Entrada inferior | **fictício provável** | Trilhas de terra vistas no satélite; incluído para formar um caminho alternativo |

Uma rotina de conferência garantiu que nenhum caminho atravessa uma construção decorativa,
exceto o da UED (justificado acima), e que nenhum caminho cruza outro sem vértice.

## Cenários de demonstração no mapa do campus

| Cenário | Ação | Resultado |
|---|---|---|
| Rota normal | BFS Entrada da rotatória → Laboratórios | Rotatória → Est. principal → Est. quadra → Quadra → Laboratórios (4 trechos). Empata com o caminho pela UAC e é escolhida pela ordem dos IDs |
| Rota alternativa | Bloquear Laboratórios ↔ Quadra | Rotatória → Est. principal → UAC → Containers → Laboratórios (4 trechos) |
| Isolamento | Bloquear também Laboratórios ↔ Containers | Sem rota; a DFS a partir da rotatória lista só Laboratórios como inalcançável |
