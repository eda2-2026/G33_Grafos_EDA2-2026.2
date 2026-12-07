# SPEC-P1-02 — Rota com BFS

## Comportamento
Receber adjacência já filtrada, origem e destino. Explorar por camadas e retornar caminho com menor número de arestas. Não prometer menor distância física nem menor tempo de caminhada.

## Implementação
Usar fila com índice de leitura, Set de descobertos e Map de predecessores contendo vértice anterior e aresta usada. Marcar na entrada da fila para evitar repetição em ciclos. Ao retirar destino, reconstruir caminho em ordem da origem ao destino. Não usar Dijkstra, pesos, bibliotecas prontas de caminho mínimo ou DFS dentro da BFS.

Complexidade com lista de adjacência: O(V + E) no pior caso; memória auxiliar O(V), sem contar a adjacência. Evitar `shift()` repetido em arrays para preservar o custo linear esperado.

## Interface produzida pela Pessoa 1
Seletores origem/destino, botão “Buscar rota”, sequência de locais, total de trechos e mensagem quando indisponível. Métrica de vértices descobertos pode aparecer em uma seção educacional discreta.

## Aceitação e testes
- Menor caminho no grafo de teste compartilhado.
- Origem igual ao destino: zero trechos.
- Destino isolado: sem rota, não zero trechos.
- Entrada inválida: resultado `invalid`.
- Ciclos não geram repetição infinita.
- Bloquear um trecho da rota leva a outra rota ou a “sem rota”.
- Empate é resolvido pela ordem de vizinhos estabelecida no contrato.
- Não contar pontos SVG `via` como trechos extras.

Na apresentação, explicar fila, camadas e reconstrução por predecessores usando um exemplo do mapa.
