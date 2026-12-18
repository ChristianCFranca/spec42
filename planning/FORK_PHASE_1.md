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
| V1. Tipo do uso | Restam 3 FN `validate*UsageType_` no Xpect que dependem de outras frentes: tipagem múltipla que o parser perde em `occurrence x : A, B` e `assert constraint c : A, B` (V3) e `include b.uc1` (alvo de include); os SEV restantes do grupo são nomes que não resolvem (`A::a`, V4) e `PathExpressions` | parser (`sysml-v2-parser`) e lowering |
| V2. Acessibilidade e pontas | Resta 1 FN `validateConnectorTypeFeaturing` no Xpect (`FeaturePath_Invalid:46`, `part g = f::a`: o binding implícito da FeatureReferenceExpression não passa pela checagem de pontas). Fora da contagem: o pilot também acusa `validateConnectorRelatedFeatures` em connection/interface usage sem nenhuma ponta escrita (`interface i : I;`), que o Spec42 ainda aceita. Dívida: o modelo dá TypeFeaturing implícito aos valores de enum (variantes), que o pilot não dá; a General View depende disso para listar os valores, então a checagem de acesso trata a variante à parte até a vista deixar de depender | `check/access.rs`, `check/connection_ends.rs`, `resolve/implied.rs` e a General View |
| V3. Parser e membros não modelados | Resta: recuperação de parser em arquivo válido (EVSample1 `end ::> x { ... }`, `end` sem corpo na AST) e nos Xpect inválidos (allocation em corpo de part usage, action em corpo de attribute, interface com tipagem múltipla); `unsupported_*_member` de `bind` em occurrence def (AHFSequences), `assign` em action usage, `part g = new A()...` (FeaturePathTest), comentário em connection def e `ref :>> x = ... { }` em interface def (2a). `alias` em view e a semântica de import filtrado (`unsupported_filtered_import`, inclusive `X::*[...]`) ficam com B0 | parser vendorizado (`vendor/sysml-v2-parser`) e lowering |
| V4. Resolução de nomes | FP_WARNING `unresolved_reference`/`unresolved_type_reference` (50 no corpus, 10 no Xpect) e SEV `Linking` (22 no Xpect). Causas que restam no corpus: fins nomeados de `interface`/`connection` (`x ::> a.b`) não viram feature (AHFSequences, Annex A), parâmetro de payload de `accept`/`send` não é declarado (mensagens, sucessão condicional), `include use case` em corpo de part não modelado, cadeias por mensagens/eventos de sequência (ServerSequence*) | lowering de fins e payloads, resolução de cadeias |
| V5. Case, requisito, estado, variação, metadata | FN de subject primeiro, objetivo único, estado paralelo com transição, transição com accepter, variação/variante, metadata, individual (14) | checagens específicas |

Um aviso que o Spec42 dá de propósito e o pilot não procura (dimensão de unidade, orientação de
modelagem) não é divergência: entra em `conformance/own_rules.json` com a base, um caso no corpus
de snapshots e a evidência conferida (`conformance/README.md`). Erro nunca entra nessa lista.

## B. Vistas (em série até a etapa 3, depois em paralelo)

O pilot ignora filtros no `%view`, então aqui o gabarito é o texto da spec (9.2.20, 8.2.3.x) e
casos esperados escritos à mão, em suíte própria a criar na etapa 2.

| Etapa | Entrega |
|---|---|
| 1. Costura no núcleo | Tentar PR no upstream da costura que já está em `main` (`InspectionQueries::view_specification`, `view_selection`, `view_rendering`, `view_exposure_groups`, e `(as M).f` resolvido no núcleo) |
| 2. Crate `views` | Consome `view_specification` (exposes, membros antes do filtro, condições classificadas com origem) e `exposed_elements`/`view_selection` para o conjunto final, sem avaliar filtro por conta própria; `viewpoint`/`frame`, escolha de render; suíte de casos esperados |
| 3. Ligar no produto | `diagram_query` usa o conjunto exposto do crate novo; desenho e webview do upstream intactos |
| R1–R6 (paralelo) | General/tree com notação de use case e requisitos; interconnection; action flow; state transition; tabela/grid (matrizes); textual e browser |
| 4. VS Code | Estilo aprovado do protótipo (tokens claro/escuro), seletor por `view`, atualização ao digitar, exportar SVG/PNG |

## Decisões pendentes do Christian

- Nome e identidade da extensão do fork (id no VS Code, ícone) e se ela vai para o Marketplace.
  Até decidir, nada é publicado.
