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
| V4. Resolução de nomes | FP_WARNING `unresolved_reference`/`unresolved_type_reference` (177 no corpus, 12 no Xpect) e SEV `Linking` (22 no Xpect) | resolução de cadeias de features por herança/redefinição |
| V5. Case, requisito, estado, variação, metadata | FN de subject primeiro, objetivo único, estado paralelo com transição, transição com accepter, variação/variante, metadata, individual (14) | checagens específicas |
| V6. Regras próprias do Spec42 | FP do Spec42 que o pilot não tem: `implicit_redefinition_without_operator` (4 erros), `redefinition_direction_mismatch` (8), `perform_target_invalid_kind` (7), `duplicate_root_package` (3) | decidir caso a caso: alinhar ao pilot e à spec, ou documentar por que o Spec42 está certo e marcar como exceção |

Achados reais que o pilot não verifica (dimensão de unidade, direção de flow) não são erro do
Spec42. Quem cuidar deles deve registrar a exceção com a cláusula da spec, não apagar a checagem.

## B. Vistas

O pilot ignora filtros no `%view`, então aqui o gabarito é o texto da spec (9.2.20, 8.2.3.x) e
casos esperados escritos à mão (`crates/views/tests`, fixtures e goldens do renderizador).

A base está pronta: o crate `views` publica a especificação da vista (`spec42/viewSpecification`,
`spec42 diagram --format view-input`) a partir da fachada, e `vscode/view-renderer` desenha
produto + especificação com ELK, SVG e tokens próprios, no comando **Open View (Fork Renderer)**.
Contrato de extensão e regras em [`vscode/view-renderer/README.md`](../vscode/view-renderer/README.md).

| Frente | Arquivo dono | Entrega |
|---|---|---|
| B1. Costura no upstream | — | Tentar PR no `elan8/spec42` da costura de `main` (`InspectionQueries::view_specification`, `view_selection`, `view_rendering`, `view_exposure_groups`, `(as M).f` no núcleo) |
| R1. General View | `src/kinds/general.ts` | Notação de definições, usos, pacotes e relações (8.2.3.1–8.2.3.10); compartimentos; especialização e composição |
| R2. Interconnection (IBD) | `src/kinds/interconnection.ts` | Detalhes do protótipo aprovado: flow sobre connection numa linha com pílula, `~`, famílias de porta, interfaces, binding, portas proxy em fronteiras aninhadas |
| R3. Action Flow | `src/kinds/action-flow.ts` | Pinos, nós de controle (fork, join, decision, merge), successions, flows, `perform` |
| R4. State Transition | `src/kinds/state-transition.ts` | Pseudoestados, transição com rótulo (trigger, guard, effect) numa aresta só, estados paralelos; hoje sai transição e succession duplicadas e um nó "succession" no inicial |
| R5. Use case | `src/notations/use-case.ts` | Use case, actor, subject, include (8.2.3.25) em qualquer vista |
| R6. Requisitos | `src/notations/requirement.ts` | Requirement, concern, stakeholder, satisfy/verify/derive/refine (8.2.3.23–8.2.3.24) |

Pendências comuns, fora das seis frentes:

- `viewpoint` e `frame` da vista: a fachada ainda não publica esses fatos; estender
  `InspectionQueries` antes de desenhar no quadro.
- Parser descarta `expose X::*[...]` (colchete em wildcard não recursivo, válido na gramática):
  `recovered_view_body_element`. É da frente V3.
- Grid (matrizes), textual e browser ainda saem pelo desenho genérico com aviso.
- VS Code: exportar PNG; manter zoom e posição ao atualizar a vista.

## Decisões pendentes do Christian

- Nome e identidade da extensão do fork (id no VS Code, ícone) e se ela vai para o Marketplace.
  Até decidir, nada é publicado.
