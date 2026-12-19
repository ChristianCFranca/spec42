# META
~~~sexpr
(snapshot (type semantic) (description "A plain port usage is a typed member of a connect interface usage body, beside the end-led form. SysML textual BNF InterfaceBodyItem -> DefinitionBodyItem -> StructureUsageElement -> PortUsage; Pilot ConjugationTest.sysml interface i."))
~~~
# SOURCE
~~~sysml
package InterfaceUsageBodyPortUsage {
    interface i : I connect p.p1 to p.p2 {
        port p3 : P;
        port p4 : ~P;
        end port p5 : P;
    }
}
~~~
# DIAGNOSTICS
~~~sexpr
(fixture-diagnostics
  (document "interface_usage_body_port_usage.md"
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
    (reference r0 (scope relative) (span (offset 56) (line 2) (column 19) (len 1)) (segments (segment 0 (token "I") (name "I") (separator none) (span (offset 56) (line 2) (column 19) (len 1)))))
    (reference r1 (scope relative) (span (offset 66) (line 2) (column 29) (len 4)) (segments (segment 0 (token "p") (name "p") (separator none) (span (offset 66) (line 2) (column 29) (len 1))) (segment 1 (token "p1") (name "p1") (separator dot) (span (offset 68) (line 2) (column 31) (len 2)))))
    (reference r2 (scope relative) (span (offset 74) (line 2) (column 37) (len 4)) (segments (segment 0 (token "p") (name "p") (separator none) (span (offset 74) (line 2) (column 37) (len 1))) (segment 1 (token "p2") (name "p2") (separator dot) (span (offset 76) (line 2) (column 39) (len 2)))))
    (reference r3 (scope relative) (span (offset 99) (line 3) (column 19) (len 1)) (segments (segment 0 (token "P") (name "P") (separator none) (span (offset 99) (line 3) (column 19) (len 1)))))
    (reference r4 (scope relative) (span (offset 121) (line 4) (column 20) (len 1)) (segments (segment 0 (token "P") (name "P") (separator none) (span (offset 121) (line 4) (column 20) (len 1)))))
    (reference r5 (scope relative) (span (offset 146) (line 5) (column 23) (len 1)) (segments (segment 0 (token "P") (name "P") (separator none) (span (offset 146) (line 5) (column 23) (len 1)))))
  )
  (root (package (visibility none) (name "InterfaceUsageBodyPortUsage") (body brace (interface-usage (form typed-connect) (prefix (direction none) (derived false) (variance none) (constant false) (reference false) (individual false) (portion none) (extensions)) (name "i") (short-name none) (type (typing (kind typing) (conjugated false) (implied false) (targets (ref r0)))) (multiplicity none) (multiplicity-modifiers (ordering none) (uniqueness none)) (part (binary (from (interface-end (multiplicity none) (target (ref r1)))) (to (interface-end (multiplicity none) (target (ref r2)))))) (body brace (port-usage (prefix (direction none) (derived false) (variance none) (constant false) (reference false) (individual false) (portion none) (extensions)) (declaration-name "p3") (short-name none) (typing (typing (kind typing) (conjugated false) (implied false) (targets (ref r3)))) (multiplicity none) (multiplicity-modifiers (ordering none) (uniqueness none)) (subsets none) (redefines none) (references none) (crosses none) (intersects none) (value none) (body semicolon)) (port-usage (prefix (direction none) (derived false) (variance none) (constant false) (reference false) (individual false) (portion none) (extensions)) (declaration-name "p4") (short-name none) (typing (typing (kind typing) (conjugated true) (implied false) (targets (ref r4)))) (multiplicity none) (multiplicity-modifiers (ordering none) (uniqueness none)) (subsets none) (redefines none) (references none) (crosses none) (intersects none) (value none) (body semicolon)) (port-usage (prefix (end (cross none)) (extensions)) (declaration-name "p5") (short-name none) (typing (typing (kind typing) (conjugated false) (implied false) (targets (ref r5)))) (multiplicity none) (multiplicity-modifiers (ordering none) (uniqueness none)) (subsets none) (redefines none) (references none) (crosses none) (intersects none) (value none) (body semicolon)))))))
)
~~~
