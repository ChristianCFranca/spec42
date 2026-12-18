# Fork: frentes da Fase 1

Plano ativo do fork (ver [`FORK.md`](../FORK.md)). Cada frente é um PR contra `main` do fork, com
a linha de base de conformidade atualizada no mesmo PR. Regra comum: **nenhum PR aumenta
divergência** (`conformance/README.md`). Números de 2026-12-18, linha de base de `main`.

## A. Validação (podem rodar em paralelo)

O alvo de cada frente é zerar ou reduzir as divergências da sua categoria sem criar outras.
Correções no núcleo seguem o `AGENTS.md` do upstream (regra no dono certo, caso no corpus de
snapshots com cláusula da spec) e, quando forem gerais, viram PR também no `elan8/spec42`.

| Frente | Divergências-alvo | Onde mexe |
|---|---|---|
| V1. Tipo do uso | FN/SEV `validate*UsageType_` (part, item, occurrence, requirement, use case, calc, case, analysis, port, state, enum, constraint, interface, connection): 25 FN no Xpect, mais SEV do mesmo grupo | checagens de tipo em `sysml_resolution/src/check` |
| V2. Acessibilidade e pontas | FN `validateSubsettingFeaturingTypes`, `validateConnectorTypeFeaturing` (14), pontas de connection/flow/interface (fim que não é uso ou porta, mais de dois fins, flow sem ponto: 10) | checagens de features e conectores |
| V3. Parser e membros não modelados | FP_ERROR de recuperação em arquivos válidos (6 no corpus, 15 no Xpect: `port` em interface usage, `assume`, corpo de use case, decisão) e FP_WARNING `unsupported_*_member` (37 no corpus) | parser (repo `sysml-v2-parser`) e lowering |
| V4. Resolução de nomes | FP_WARNING `unresolved_reference`/`unresolved_type_reference` (61 no corpus, 10 no Xpect) e SEV `Linking` (22 no Xpect). Causas que restam no corpus: fins nomeados de `interface`/`connection` (`x ::> a.b`) não viram feature (12), parâmetro de payload de `accept`/`send` não é declarado (7), `:>>` em `requirement` usage perdido pelo parser (8), `include use case` em corpo de part não modelado (4), cadeias por mensagens/eventos de sequência (6) | lowering de fins e payloads, parser (`sysml-v2-parser`), resolução de cadeias |
| V5. Case, requisito, estado, variação, metadata | FN de subject primeiro, objetivo único, estado paralelo com transição, transição com accepter, variação/variante, metadata, individual (14) | checagens específicas |
| V6. Regras próprias do Spec42 | FP do Spec42 que o pilot não tem: `implicit_redefinition_without_operator` (4 erros), `redefinition_direction_mismatch` (8), `perform_target_invalid_kind` (7), `duplicate_root_package` (3) | decidir caso a caso: alinhar ao pilot e à spec, ou documentar por que o Spec42 está certo e marcar como exceção |

Achados reais que o pilot não verifica (dimensão de unidade, direção de flow) não são erro do
Spec42. Quem cuidar deles deve registrar a exceção com a cláusula da spec, não apagar a checagem.

## B. Vistas (em série até a etapa 3, depois em paralelo)

O pilot ignora filtros no `%view`, então aqui o gabarito é o texto da spec (9.2.20, 8.2.3.x) e
casos esperados escritos à mão, em suíte própria a criar na etapa 2.

| Etapa | Entrega |
|---|---|
| 0 | Zerar os 12 FP_WARNING `unsupported_package_member` que o patch de filtros criou em `expose X::**[(as M).f ...]` (corpus, guia, AWOS) |
| 1. Costura no núcleo | Publicar na fachada (`sysml_query`) a condição de cada `filter`, os alvos de `expose` antes do filtro e o `render` escolhido (200 a 400 linhas). Tentar PR no upstream |
| 2. Crate `views` | expose (membro, `::*`, `::**`, `[cond]`), filtro por metaclasse e por valor de metadado, filtros herdados da `view def`, `viewpoint`/`frame`, escolha de render; suíte de casos esperados |
| 3. Ligar no produto | `diagram_query` usa o conjunto exposto do crate novo; desenho e webview do upstream intactos |
| R1–R6 (paralelo) | General/tree com notação de use case e requisitos; interconnection; action flow; state transition; tabela/grid (matrizes); textual e browser |
| 4. VS Code | Estilo aprovado do protótipo (tokens claro/escuro), seletor por `view`, atualização ao digitar, exportar SVG/PNG |

## Decisões pendentes do Christian

- Nome e identidade da extensão do fork (id no VS Code, ícone) e se ela vai para o Marketplace.
  Até decidir, nada é publicado.
