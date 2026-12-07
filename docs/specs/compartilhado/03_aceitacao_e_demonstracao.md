# SPEC-C03 — Integração, testes e apresentação

## Etapas e pontos de integração
1. Contrato: Pessoa 1 cria projeto/tipos; ambos conferem a fixture.
2. Trabalho paralelo: Pessoa 1 faz mapa provisório/BFS/interface; Pessoa 2 faz DFS/grafo/bloqueios.
3. Integração: Pessoa 1 liga controles aos módulos; Pessoa 2 verifica resultados da lógica.
4. Referências finais: Pessoa 1 substitui fixture por mapa baseado na foto e aplica skills recebidas.
5. Entrega: ambos executam casos abaixo; Pessoa 1 revisa aparência; Pessoa 2 registra testes.

## Cenários determinísticos da fixture
O arquivo `04_grafo_de_teste.json` é sintético, não representa construções reais.

| Caso | Entrada | Resultado esperado |
|---|---|---|
| Rota normal | BFS A → F, nenhum bloqueio | A-B-C-F, 3 trechos |
| Desvio | Bloquear BC; BFS A → F | A-D-E-F, 3 trechos |
| Isolamento | Bloquear CF e EF; BFS A → F | Sem rota |
| Conectividade após isolamento | CF e EF bloqueadas; DFS A | Alcançáveis A,B,C,D,E; inalcançável F |
| Origem isolada | CF e EF bloqueadas; DFS F | Apenas F alcançável |
| Reset | Restaurar caminhos; BFS A → F | A-B-C-F |
| Mesma origem/destino | BFS C → C | Caminho [C], zero trechos |
| Todos bloqueados | DFS A | Apenas A alcançável |
| Entrada desconhecida | BFS/DFS com Z | Resultado invalid |

Sem bloqueios, DFS recursiva com vizinhos crescentes descobre A,B,C,F,E,D. Não confundir esta ordem de exploração com rota para um destino.

## Verificações de integração
- A rota retornada usa apenas arestas liberadas e liga cada par consecutivo corretamente.
- Se BFS retorna found, o destino está em `reachable` da DFS da mesma origem.
- Se BFS retorna unreachable com entradas válidas, destino está em `unreachable`.
- `reachable` e `unreachable` não se sobrepõem e cobrem todos os vértices.
- Após bloqueio, a interface não exibe resultado anterior incompatível.
- `npm test` e `npm run build` passam; projeto abre localmente conforme README.
- Interface tem mensagens de erro, legenda, navegação por teclado e layout mobile utilizável.

## Roteiro de apresentação sugerido (6 a 8 minutos)
1. Dupla: problema e modelo de grafo sem pesos.
2. Pessoa 1: relação do mapa com a foto; busca BFS e rota obtida.
3. Pessoa 2: bloqueio de um caminho; DFS e alcance a partir da origem.
4. Dupla: bloquear caminhos suficientes para isolar um local; mostrar ausência de rota e resultado DFS coerentes; restaurar.
5. Cada integrante: estrutura de dados, complexidade do próprio algoritmo e sua responsabilidade.

## Fora do MVP
Animação passo a passo, salvamento de cenários, editor de mapa, autenticação, backend, mapas oficiais e publicação. Só adicionar depois de todos os critérios essenciais passarem.
