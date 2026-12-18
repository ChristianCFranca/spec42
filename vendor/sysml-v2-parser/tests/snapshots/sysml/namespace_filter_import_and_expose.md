# META
~~~sexpr
(snapshot (type semantic) (description "A filter package over a namespace import declaration keeps its wildcard: X::*[f] and X::*::**[f] in imports and exposes"))
~~~
# SOURCE
~~~sysml
package P {
    package Q { part a; }
    public import Q::*[@Safety];
    private import Q::*::**[@Safety][true];
    view v { expose Q::*[@Safety]; }
}
~~~
# DIAGNOSTICS
~~~sexpr
(fixture-diagnostics
  (document "namespace_filter_import_and_expose.md"
    (diagnostics
    )
  )
)
~~~
# FORMAT
~~~sysml
package P {
    package Q {
        part a;
    }
    public import Q::* [@Safety];
    private import Q::*::** [@Safety] [true];
    view v {
        expose Q::* [@Safety];
    }
}
~~~
# AST
~~~sexpr
(parsed-document
  (name-language sysml)
  (references
    (reference r0 (scope relative) (span (offset 56) (line 3) (column 19) (len 1)) (segments (segment 0 (token "Q") (name "Q") (separator none) (span (offset 56) (line 3) (column 19) (len 1)))))
    (reference r1 (scope relative) (span (offset 62) (line 3) (column 25) (len 6)) (segments (segment 0 (token "Safety") (name "Safety") (separator none) (span (offset 62) (line 3) (column 25) (len 6)))))
    (reference r2 (scope relative) (span (offset 90) (line 4) (column 20) (len 1)) (segments (segment 0 (token "Q") (name "Q") (separator none) (span (offset 90) (line 4) (column 20) (len 1)))))
    (reference r3 (scope relative) (span (offset 100) (line 4) (column 30) (len 6)) (segments (segment 0 (token "Safety") (name "Safety") (separator none) (span (offset 100) (line 4) (column 30) (len 6)))))
    (reference r4 (scope relative) (span (offset 135) (line 5) (column 21) (len 1)) (segments (segment 0 (token "Q") (name "Q") (separator none) (span (offset 135) (line 5) (column 21) (len 1)))))
    (reference r5 (scope relative) (span (offset 141) (line 5) (column 27) (len 6)) (segments (segment 0 (token "Safety") (name "Safety") (separator none) (span (offset 141) (line 5) (column 27) (len 6)))))
  )
  (root (package (visibility none) (name "P") (body brace (package (visibility none) (name "Q") (body brace (part-usage (then false) (prefix (direction none) (derived false) (variance none) (constant false) (reference false) (individual false) (portion none) (extensions)) (declaration-name "a") (short-name none) (typing none) (multiplicity none) (multiplicity-modifiers (ordering none) (uniqueness none)) (subsets none) (redefines none) (references none) (crosses none) (intersects none) (value none) (body semicolon)))) (import (visibility public) (target (span (span (offset 56) (line 3) (column 19) (len 13))) (all none) (ref r0) (shape (filter (wildcard-suffix (span (span (offset 57) (line 3) (column 20) (len 3))) (separator (span (offset 57) (line 3) (column 20) (len 2))) (marker (span (offset 59) (line 3) (column 22) (len 1)))) (recursive-suffix none) (members (filter-member (span (span (offset 60) (line 3) (column 23) (len 9))) (open (span (offset 60) (line 3) (column 23) (len 1))) (expression (expression (span (offset 61) (line 3) (column 24) (len 7)) (classification (metaclass (ref r1))))) (close (span (offset 68) (line 3) (column 31) (len 1)))))))) (body semicolon)) (import (visibility private) (target (span (span (offset 90) (line 4) (column 20) (len 23))) (all none) (ref r2) (shape (filter (wildcard-suffix (span (span (offset 91) (line 4) (column 21) (len 3))) (separator (span (offset 91) (line 4) (column 21) (len 2))) (marker (span (offset 93) (line 4) (column 23) (len 1)))) (recursive-suffix (span (span (offset 94) (line 4) (column 24) (len 4))) (separator (span (offset 94) (line 4) (column 24) (len 2))) (marker (span (offset 96) (line 4) (column 26) (len 2)))) (members (filter-member (span (span (offset 98) (line 4) (column 28) (len 9))) (open (span (offset 98) (line 4) (column 28) (len 1))) (expression (expression (span (offset 99) (line 4) (column 29) (len 7)) (classification (metaclass (ref r3))))) (close (span (offset 106) (line 4) (column 36) (len 1)))) (filter-member (span (span (offset 107) (line 4) (column 37) (len 6))) (open (span (offset 107) (line 4) (column 37) (len 1))) (expression (expression (span (offset 108) (line 4) (column 38) (len 4)) (boolean true))) (close (span (offset 112) (line 4) (column 42) (len 1)))))))) (body semicolon)) (view (prefix (direction none) (derived false) (variance none) (constant false) (reference false) (individual false) (portion none) (extensions)) (name "v") (short-name none) (typing none) (multiplicity none) (multiplicity-modifiers (ordering none) (uniqueness none)) (subsets none) (references none) (crosses none) (redefines none) (value none) (body brace (expose (target (span (span (offset 135) (line 5) (column 21) (len 13))) (all none) (ref r4) (shape (filter (wildcard-suffix (span (span (offset 136) (line 5) (column 22) (len 3))) (separator (span (offset 136) (line 5) (column 22) (len 2))) (marker (span (offset 138) (line 5) (column 24) (len 1)))) (recursive-suffix none) (members (filter-member (span (span (offset 139) (line 5) (column 25) (len 9))) (open (span (offset 139) (line 5) (column 25) (len 1))) (expression (expression (span (offset 140) (line 5) (column 26) (len 7)) (classification (metaclass (ref r5))))) (close (span (offset 147) (line 5) (column 33) (len 1)))))))) (body semicolon)))))))
)
~~~
