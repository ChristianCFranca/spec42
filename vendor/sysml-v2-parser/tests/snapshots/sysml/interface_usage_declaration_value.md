# META
~~~sexpr
(snapshot (type semantic) (description "A declared interface usage keeps its ValuePart, with or without a connect clause. SysML textual BNF InterfaceUsageDeclaration = UsageDeclaration ValuePart? ('connect' InterfacePart)?; Pilot InterfaceTest.sysml abstract interface i = i1."))
~~~
# SOURCE
~~~sysml
part def InterfaceUsageDeclarationValue {
    interface i1 : I1 connect x.p1 to y.p2;
    abstract interface i = i1;
    interface j : I1 = i1;
    interface k : I1 = i1 connect x.p1 to y.p2;
}
~~~
# DIAGNOSTICS
~~~sexpr
(fixture-diagnostics
  (document "interface_usage_declaration_value.md"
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
    (reference r0 (scope relative) (span (offset 61) (line 2) (column 20) (len 2)) (segments (segment 0 (token "I1") (name "I1") (separator none) (span (offset 61) (line 2) (column 20) (len 2)))))
    (reference r1 (scope relative) (span (offset 72) (line 2) (column 31) (len 4)) (segments (segment 0 (token "x") (name "x") (separator none) (span (offset 72) (line 2) (column 31) (len 1))) (segment 1 (token "p1") (name "p1") (separator dot) (span (offset 74) (line 2) (column 33) (len 2)))))
    (reference r2 (scope relative) (span (offset 80) (line 2) (column 39) (len 4)) (segments (segment 0 (token "y") (name "y") (separator none) (span (offset 80) (line 2) (column 39) (len 1))) (segment 1 (token "p2") (name "p2") (separator dot) (span (offset 82) (line 2) (column 41) (len 2)))))
    (reference r3 (scope relative) (span (offset 113) (line 3) (column 28) (len 2)) (segments (segment 0 (token "i1") (name "i1") (separator none) (span (offset 113) (line 3) (column 28) (len 2)))))
    (reference r4 (scope relative) (span (offset 135) (line 4) (column 19) (len 2)) (segments (segment 0 (token "I1") (name "I1") (separator none) (span (offset 135) (line 4) (column 19) (len 2)))))
    (reference r5 (scope relative) (span (offset 140) (line 4) (column 24) (len 2)) (segments (segment 0 (token "i1") (name "i1") (separator none) (span (offset 140) (line 4) (column 24) (len 2)))))
    (reference r6 (scope relative) (span (offset 162) (line 5) (column 19) (len 2)) (segments (segment 0 (token "I1") (name "I1") (separator none) (span (offset 162) (line 5) (column 19) (len 2)))))
    (reference r7 (scope relative) (span (offset 167) (line 5) (column 24) (len 2)) (segments (segment 0 (token "i1") (name "i1") (separator none) (span (offset 167) (line 5) (column 24) (len 2)))))
    (reference r8 (scope relative) (span (offset 178) (line 5) (column 35) (len 4)) (segments (segment 0 (token "x") (name "x") (separator none) (span (offset 178) (line 5) (column 35) (len 1))) (segment 1 (token "p1") (name "p1") (separator dot) (span (offset 180) (line 5) (column 37) (len 2)))))
    (reference r9 (scope relative) (span (offset 186) (line 5) (column 43) (len 4)) (segments (segment 0 (token "y") (name "y") (separator none) (span (offset 186) (line 5) (column 43) (len 1))) (segment 1 (token "p2") (name "p2") (separator dot) (span (offset 188) (line 5) (column 45) (len 2)))))
  )
  (root (part-def (name "InterfaceUsageDeclarationValue") (modifiers) (body brace (interface-usage (form typed-connect) (prefix (direction none) (derived false) (variance none) (constant false) (reference false) (individual false) (portion none) (extensions)) (name "i1") (short-name none) (type (typing (kind typing) (conjugated false) (implied false) (targets (ref r0)))) (multiplicity none) (multiplicity-modifiers (ordering none) (uniqueness none)) (part (binary (from (interface-end (multiplicity none) (target (ref r1)))) (to (interface-end (multiplicity none) (target (ref r2)))))) (body semicolon)) (interface-usage (form declaration) (prefix (direction none) (derived false) (variance abstract) (constant false) (reference false) (individual false) (portion none) (extensions)) (name "i") (short-name none) (type none) (multiplicity none) (multiplicity-modifiers (ordering none) (uniqueness none)) (value (feature-value (kind bind) (default false) (expression (expression (span (offset 113) (line 3) (column 28) (len 2)) (ref r3))))) (part none) (body semicolon)) (interface-usage (form declaration) (prefix (direction none) (derived false) (variance none) (constant false) (reference false) (individual false) (portion none) (extensions)) (name "j") (short-name none) (type (typing (kind typing) (conjugated false) (implied false) (targets (ref r4)))) (multiplicity none) (multiplicity-modifiers (ordering none) (uniqueness none)) (value (feature-value (kind bind) (default false) (expression (expression (span (offset 140) (line 4) (column 24) (len 2)) (ref r5))))) (part none) (body semicolon)) (interface-usage (form typed-connect) (prefix (direction none) (derived false) (variance none) (constant false) (reference false) (individual false) (portion none) (extensions)) (name "k") (short-name none) (type (typing (kind typing) (conjugated false) (implied false) (targets (ref r6)))) (multiplicity none) (multiplicity-modifiers (ordering none) (uniqueness none)) (value (feature-value (kind bind) (default false) (expression (expression (span (offset 167) (line 5) (column 24) (len 2)) (ref r7))))) (part (binary (from (interface-end (multiplicity none) (target (ref r8)))) (to (interface-end (multiplicity none) (target (ref r9)))))) (body semicolon)))))
)
~~~
