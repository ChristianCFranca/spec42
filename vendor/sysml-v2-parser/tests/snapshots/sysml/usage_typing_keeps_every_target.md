# META
~~~sexpr
(snapshot (type semantic) (description "A UsageDeclaration typing clause keeps every comma-separated target on occurrence usages, assert constraint usages and interface usages"))
~~~
# SOURCE
~~~sysml
package P {
    part def A;
    part q {
        occurrence twoTypes : A, B;
        assert constraint twoConstraints : C1, C2;
        interface original : I1, I2 connect a to b;
        interface declared defined by I1, I2;
    }
}
~~~
# DIAGNOSTICS
~~~sexpr
(fixture-diagnostics
  (document "usage_typing_keeps_every_target.md"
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
    (reference r0 (scope relative) (span (offset 71) (line 4) (column 31) (len 1)) (segments (segment 0 (token "A") (name "A") (separator none) (span (offset 71) (line 4) (column 31) (len 1)))))
    (reference r1 (scope relative) (span (offset 74) (line 4) (column 34) (len 1)) (segments (segment 0 (token "B") (name "B") (separator none) (span (offset 74) (line 4) (column 34) (len 1)))))
    (reference r2 (scope relative) (span (offset 157) (line 6) (column 30) (len 2)) (segments (segment 0 (token "I1") (name "I1") (separator none) (span (offset 157) (line 6) (column 30) (len 2)))))
    (reference r3 (scope relative) (span (offset 161) (line 6) (column 34) (len 2)) (segments (segment 0 (token "I2") (name "I2") (separator none) (span (offset 161) (line 6) (column 34) (len 2)))))
    (reference r4 (scope relative) (span (offset 172) (line 6) (column 45) (len 1)) (segments (segment 0 (token "a") (name "a") (separator none) (span (offset 172) (line 6) (column 45) (len 1)))))
    (reference r5 (scope relative) (span (offset 177) (line 6) (column 50) (len 1)) (segments (segment 0 (token "b") (name "b") (separator none) (span (offset 177) (line 6) (column 50) (len 1)))))
    (reference r6 (scope relative) (span (offset 218) (line 7) (column 39) (len 2)) (segments (segment 0 (token "I1") (name "I1") (separator none) (span (offset 218) (line 7) (column 39) (len 2)))))
    (reference r7 (scope relative) (span (offset 222) (line 7) (column 43) (len 2)) (segments (segment 0 (token "I2") (name "I2") (separator none) (span (offset 222) (line 7) (column 43) (len 2)))))
  )
  (root (package (visibility none) (name "P") (body brace (part-def (name "A") (modifiers) (body semicolon)) (part-usage (then false) (prefix (direction none) (derived false) (variance none) (constant false) (reference false) (individual false) (portion none) (extensions)) (declaration-name "q") (short-name none) (typing none) (multiplicity none) (multiplicity-modifiers (ordering none) (uniqueness none)) (subsets none) (redefines none) (references none) (crosses none) (intersects none) (value none) (body brace (occurrence (prefix (direction none) (derived false) (variance none) (constant false) (reference false) (individual false) (portion none) (extensions)) (declaration "twoTypes") (short-name none) (target none) (type (typing (kind typing) (conjugated false) (implied false) (targets (ref r0) (ref r1)))) (body semicolon)) (assert-constraint) (interface-usage (form typed-connect) (prefix (direction none) (derived false) (variance none) (constant false) (reference false) (individual false) (portion none) (extensions)) (name "original") (short-name none) (type (typing (kind typing) (conjugated false) (implied false) (targets (ref r2) (ref r3)))) (multiplicity none) (multiplicity-modifiers (ordering none) (uniqueness none)) (part (binary (from (interface-end (multiplicity none) (target (ref r4)))) (to (interface-end (multiplicity none) (target (ref r5)))))) (body semicolon)) (interface-usage (form declaration) (prefix (direction none) (derived false) (variance none) (constant false) (reference false) (individual false) (portion none) (extensions)) (name "declared") (short-name none) (type (typing (kind typing) (conjugated false) (implied false) (targets (ref r6) (ref r7)))) (multiplicity none) (multiplicity-modifiers (ordering none) (uniqueness none)) (part none) (body semicolon)))))))
)
~~~
