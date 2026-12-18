# META
~~~sexpr
(snapshot (type semantic) (description "A case-body return ref keeps the ValuePart of its reference usage. SysML textual BNF ReturnParameterMember = MemberPrefix? 'return' UsageElement; Pilot AnalysisTest.sysml return ref result = v.m."))
~~~
# SOURCE
~~~sysml
analysis def AnalysisCase {
    subject v : V;
    return ref result = v.m;
}
~~~
# DIAGNOSTICS
~~~sexpr
(fixture-diagnostics
  (document "case_return_ref_value.md"
    (diagnostics
    )
  )
)
~~~
# FORMAT
~~~sexpr
(stable-idempotent)
~~~
# AST
~~~sexpr
(parsed-document
  (name-language sysml)
  (references
    (reference r0 (scope relative) (span (offset 44) (line 2) (column 17) (len 1)) (segments (segment 0 (token "V") (name "V") (separator none) (span (offset 44) (line 2) (column 17) (len 1)))))
    (reference r1 (scope relative) (span (offset 71) (line 3) (column 25) (len 1)) (segments (segment 0 (token "v") (name "v") (separator none) (span (offset 71) (line 3) (column 25) (len 1)))))
    (reference r2 (scope relative) (span (offset 73) (line 3) (column 27) (len 1)) (segments (segment 0 (token "m") (name "m") (separator none) (span (offset 73) (line 3) (column 27) (len 1)))))
  )
  (root (analysis-case-def (name "AnalysisCase") (modifiers) (body brace (subject (name "v") (short-name none) (typing (typing (kind typing) (conjugated false) (implied false) (targets (ref r0)))) (multiplicity none) (multiplicity-modifiers (ordering none) (uniqueness none)) (subsets none) (redefines none) (references none) (crosses none) (intersects none) (value none) (body semicolon)) (return-ref (name "result") (short-name none) (value (feature-value (kind bind) (default false) (expression (expression (span (offset 71) (line 3) (column 25) (len 3)) (member-access (base (expression (span (offset 71) (line 3) (column 25) (len 1)) (ref r1))) (separator dot) (member (ref r2))))))) (body-span (span (offset 74) (line 3) (column 28) (len 1))) (body semicolon)))))
)
~~~
