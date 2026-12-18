# Suíte de conformidade diferencial (fork)

Compara os diagnósticos do Spec42 com os do pilot da OMG (`jupyter-sysml-kernel` 0.64.0) e
guarda as diferenças numa linha de base versionada. O CI falha se um PR criar qualquer
divergência que a linha de base não tenha. A regra do fork é: **nenhum PR aumenta divergência**.

## Suítes

| Suíte | Fonte | Modo | No CI |
|---|---|---|---|
| `omg-corpus` | `sysml/src` do pilot, tag `2026-10` (255 arquivos válidos) | um workspace | sim |
| `xpect` | testes Xpect `*.sysml.xt` do pilot, mesma tag (128, 49 inválidos de propósito) | um arquivo por vez | sim |
| `guide` | listagens do guia SRR v2.0 (79; 4 que dependem de outras listagens ficam fora) | um arquivo por vez | não (local) |
| `awos` | modelo AWOS v2 (10 arquivos) | um workspace | não (local) |

`guide` e `awos` são material do Christian e não entram no repositório público. Rodam só onde
`CONFORMANCE_GUIDE_DIR` e `CONFORMANCE_AWOS_DIR` apontam para as pastas; oráculo e linha de base
delas ficam em `$CONFORMANCE_LOCAL_STATE/<suíte>/` (no projeto: `fork-spec42/conformance-local/`).

## Divergências

Mesma linha ±1 conta como "pegou" (`line_tolerance` em `sources.json`).

| Tipo | Significa |
|---|---|
| `FN` | o pilot dá erro e o Spec42 não diz nada ali (falso negativo) |
| `SEV` | o pilot dá erro e o Spec42 só dá warning/info ali (pegou com severidade menor) |
| `FP_ERROR` | o Spec42 dá erro onde o pilot não diz nada (falso positivo) |
| `FP_WARNING` | o Spec42 dá warning/info onde o pilot não diz nada |

Identidade de uma divergência: `(tipo, arquivo, linha, código)`. A mensagem é só informativa.
Os relatórios trazem também contagens por categoria (código do pilot para FN/SEV, código do
Spec42 para FP).

## Linha de base (branch de integração, 2026-12-18)

| Suíte | Erros do pilot | Pegos (como erro) | FN | SEV | FP erro | FP warning | Arquivos calados | Exercícios |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| omg-corpus | 0 | 0 | 0 | 0 | 13 | 141 | 0 | |
| xpect | 254 | 189 (79) | 65 | 110 | 18 | 32 | 8 | |
| guide | 32 | 27 (13) | 5 | 14 | 0 | 9 | 2 | 7/9 |
| awos | 0 | 0 | 0 | 0 | 0 | 7 | 0 | |

O `main` do upstream (94f1738) sem os patches dá 259 FP warning no corpus, 5 no guia e 0 no
AWOS. Os 12 a mais vêm do patch de filtros por valor: ele passou a baixar a condição de
`expose X::**[...]`, e formas que ele não modela, como `(as StatusInfo).status`, caem no aviso
existente `unsupported_package_member`. Fica registrado aqui e é a primeira coisa que a frente de
vistas deve zerar.

## Uso

    # uma vez (rede, versões fixadas, sha256 conferido)
    python3 conformance/conformance.py fetch

    cargo build --release -p server
    python3 conformance/conformance.py run        # Spec42 em todas as suítes disponíveis
    python3 conformance/conformance.py compare    # target/conformance/report.{json,md}
    python3 conformance/conformance.py check      # falha se houver divergência nova

    # depois de uma melhoria: grave a linha de base nova e faça commit dela
    python3 conformance/conformance.py baseline

    # comparar dois commits
    python3 conformance/conformance.py diff old/report.json target/conformance/report.json

Suítes locais (guia e AWOS):

    export CONFORMANCE_GUIDE_DIR=.../guia-srr-sysml/listings-v2
    export CONFORMANCE_AWOS_DIR=.../guia-srr-sysml/awos-model-v2
    export CONFORMANCE_LOCAL_STATE=.../fork-spec42/conformance-local

O oráculo (`oracle/*.json`) é a saída do pilot já normalizada. Só muda quando muda o pilot, o
corpus ou o driver; para regerar precisa de Java 21:

    python3 conformance/conformance.py oracle

## CI (`.github/workflows/conformance.yml`)

- **Conformance ratchet**: compila o Spec42 em release, roda `run`, `compare` e `check`, e
  publica o relatório no resumo do job e como artefato. Em PR, também roda `guard`: a linha de
  base do PR não pode ter divergência que a da base não tenha. Para aceitar uma regressão de
  propósito, o PR precisa do rótulo `conformance-regression-accepted` e de justificativa.
- **Pilot oracle is reproducible**: em PR que mexe em `conformance/`, toda segunda-feira e sob
  demanda, baixa o pilot (cacheado), regera o oráculo e falha se ele não bater com o versionado.

O build e os testes do upstream continuam no `ci.yml`, sem mudança.

## Licenças

O pilot é EPL-2.0. O jar é baixado do conda-forge com sha256 fixo e fica só no cache; nunca entra
no repositório. Rodá-lo como oráculo é uso, não distribuição. Os drivers em `pilot/` são código
nosso (MIT) que chama a API pública do `SysMLInteractive`; nenhum código do pilot foi copiado.
O corpus e os testes Xpect são baixados na hora (clone parcial na tag fixada) e também não entram
no repositório. Os arquivos de `oracle/` guardam só os diagnósticos que o pilot emite sobre eles.
