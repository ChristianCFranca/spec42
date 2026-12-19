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
| V1. Tipo do uso | Os SEV restantes do grupo são nomes que não resolvem (`A::a`, V4) e `PathExpressions`; o `include b.uc1` já é julgado pelos tipos do caso de uso incluído | parser (`sysml-v2-parser`) e lowering |
| V2. Acessibilidade e pontas | Resta 1 FN `validateConnectorTypeFeaturing` no Xpect (`FeaturePath_Invalid:46`, `part g = f::a`: o binding implícito da FeatureReferenceExpression não passa pela checagem de pontas). Fora da contagem: o pilot também acusa `validateConnectorRelatedFeatures` em connection/interface usage sem nenhuma ponta escrita (`interface i : I;`), que o Spec42 ainda aceita. Dívida: o modelo dá TypeFeaturing implícito aos valores de enum (variantes), que o pilot não dá; a General View depende disso para listar os valores, então a checagem de acesso trata a variante à parte até a vista deixar de depender | `check/access.rs`, `check/connection_ends.rs`, `resolve/implied.rs` e a General View |
| V3. Parser e membros não modelados | Resta: `alias` em view (ViewTest), a semântica de import filtrado (`unsupported_filtered_import`, inclusive `X::*[...]`, plano abaixo) e os FP de orientação: `subsetting_target_not_accessible` no Annex A (4, causa abaixo), `connection_endpoint_not_port` (Annex A:1478, part ligada a porta), `attribute_value_type_mismatch` (15_12:28 como erro; avisos "not proven" em TimeVaryingAttribute:41, CalculationTest:67 e no guia, vindos da tipagem do resultado de operador/função da biblioteca) | parser vendorizado (`vendor/sysml-v2-parser`), lowering e `resolve/names.rs` |
| V4. Resolução de nomes | FP_WARNING `unresolved_reference`/`unresolved_type_reference` (50 no corpus, 10 no Xpect) e SEV `Linking` (22 no Xpect). Causas que restam no corpus: fins nomeados de `interface`/`connection` (`x ::> a.b`) não viram feature (AHFSequences, Annex A), parâmetro de payload de `accept`/`send` não é declarado (mensagens, sucessão condicional), `include use case` em corpo de part não modelado, cadeias por mensagens/eventos de sequência (ServerSequence*) | lowering de fins e payloads, resolução de cadeias |
| V5. Case, requisito, estado, variação, metadata | Resta: SEV `invalidateMetadataFeatureBody` (MetadataUsage_Invalid:83 depende do parser, `x = ~3` sai como `unsupported_attribute_member`; :86 precisa da avaliabilidade em nível de modelo do valor de uma feature de corpo de metadata, hoje derivada só para filtros); os SEV de metadata do guia (BrokenTrace) são nomes que não resolvem (V4). Divergência aceita: FN `validateCase{Usage,Definition}OnlyOneObjective` em CaseSubjectObjective_Invalid:64/77 (ver abaixo) | checagens específicas |

Divergência aceita (V5), CaseSubjectObjective_Invalid:64/77: quando o caso geral declara dois
objetivos, `checkRequirementUsageObjectiveRedefinition` (SysML 8.3.21.9) manda o objetivo próprio
redefinir "o" objetivo do geral, o que a spec não define para dois. O pilot escolhe o primeiro
herdado, deixa o segundo herdado e acusa também o primeiro objetivo próprio; o Spec42 não decide
qual dos dois é redefinido e acusa só o que é certo (o segundo objetivo próprio, ou a declaração
que herda dois). Copiar a escolha do pilot seria depender da ordem de herança, não da spec.

Divergência aceita (V3), `extraneous input '}' expecting EOF`: é o segundo erro que a recuperação
do ANTLR no pilot emite depois do erro real, quando um `}` fica órfão. O Spec42 já dá o erro real na
linha anterior e não repete o `}`: Xpect `validation/invalid/Import_Visibility_Invalid.sysml.xt:26`
(o Spec42 dá `missing_import_visibility`, erro, na linha 24, onde o pilot dá `mismatched input
'import'`); guia `ch03/P1_deliberate-error.sysml:4` (`missing_import_visibility` na linha 2) e
`ch07/BrakingSpec_deliberate-error.sysml:15` (`result_expression_semicolon` na linha 13).

Causa conhecida (V3), `subsetting_target_not_accessible` no Annex A (VehicleViews 635/647,
SimpleVehicleModel 1069/1082): `import VehicleConfiguration_b::**` alcança o item anônimo `:>
envelopingShapes : Box` e traz o `length` que ele herda de `RectangularCuboid`, que então esconde
`ISQ::length`. Mas esse item redefine `length` (`length1 :>> length`), e KerML 8.3.3.1.10
(`Type::inheritedMemberships`, `removeRedefinedFeatures`) tira das associações herdadas toda
feature redefinida por uma feature própria; o pilot faz isso (conferido com modelos mínimos). O índice
de herdados (`build_inherited_name_index_for_scopes`) só exclui o resultado redefinido. Plano: levar a
exclusão a toda Redefinition assentada (autoral e implícita) da feature própria, guardando o membro
excluído num índice à parte, como `redefined_results`, para a própria Redefinition continuar
resolvendo; a exclusão depende de desfechos de Redefinition da passada anterior, então entra no
mesmo ponto fixo das relações de expressão.

Plano (V3), import filtrado `X::*[...]`/`X::**[...]`: o avaliador de filtro de pacote/expose
(`InspectionQueries::view_selection`) roda sobre a publicação já resolvida, e o índice de imports é
montado dentro do ponto fixo de nomes. Ligar os dois sem um segundo avaliador: (1) no lowering, o
import filtrado vira um `FilterImport` com as condições como expressões próprias (já existe o
`ReferenceKind::FilterImport`), (2) na construção dos imports efetivos, os candidatos do import
filtrado entram como provisórios, (3) depois do ponto fixo, o avaliador canônico decide cada
candidato e a publicação refaz uma passada de nomes só com os aceitos, como as relações de
metadata já fazem (realimentação limitada); candidato indecidível fica explícito (`unsupported`),
nunca aceito por padrão. O risco é o custo de mais uma passada e a ordem entre filtro e metadata
semântica, que o próprio filtro lê (`@Safety`).

Um aviso que o Spec42 dá de propósito e o pilot não procura (dimensão de unidade, orientação de
modelagem) não é divergência: entra em `conformance/own_rules.json` com a base, um caso no corpus
de snapshots e a evidência conferida (`conformance/README.md`). Erro nunca entra nessa lista.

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
| R2. Interconnection (IBD) | `src/kinds/interconnection.ts` | Detalhes do protótipo aprovado: flow sobre connection numa linha com pílula, `~`, famílias de porta, interfaces, binding, portas proxy em fronteiras aninhadas |
| R3. Action Flow | `src/kinds/action-flow.ts` + produto | Raias de `perform` (o produto não publica alocações); corpo de `if`/`loop`; nome do payload do `accept` e payload do `send` (o produto só traz o tipo e o alvo); `action x send ...` nomeado sai como `ActionUsage` no produto (núcleo) |
| R4. State Transition | `src/kinds/state-transition.ts` | Restante: o rótulo mostra só o tipo aceito; falta `via <porta>` e gatilhos de tempo/mudança (`at`, `after`, `when`), que o produto ainda não publica |
| R6. Requisitos | `src/notations/requirement.ts` | Falta: valores no compartimento de metadata (`level = essential`, Tabela 26) e de atributo redefinido (`limit = 240 [s]`), que o produto não publica; `#refinement dependency` com o rótulo (o produto não traz a metadata de prefixo de uma dependency); aresta «frame» em vez da tipagem do concern emoldurado; `satisfy R by x` liga ao subject homônimo de `R` em vez da part `x` (traceabilidade do núcleo) |

Pendências comuns, fora das seis frentes:

- `viewpoint` e `frame` da vista: a fachada ainda não publica esses fatos; estender
  `InspectionQueries` antes de desenhar no quadro.
- Grid (matrizes), textual e browser ainda saem pelo desenho genérico com aviso.
- VS Code: exportar PNG; manter zoom e posição ao atualizar a vista.
- General View: o produto não traz o que falta para três notações. `import` entre pacotes
  (8.2.3.5) precisa da visibilidade e de `*`/`**` do import; a linha de um `metadata` usage
  precisa do nome da metadata def; uma `connection` sem nome precisa das suas pontas. Estender o
  produto antes de desenhar.

## Decisões pendentes do Christian

- Nome e identidade da extensão do fork (id no VS Code, ícone) e se ela vai para o Marketplace.
  Até decidir, nada é publicado.
