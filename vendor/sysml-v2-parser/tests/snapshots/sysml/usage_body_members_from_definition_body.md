# META
~~~sexpr
(snapshot (type semantic) (description "UsageBody = DefinitionBody: an allocation usage and definition in a part usage body, an action usage in an item usage body, and an end feature with its own UsageBody in a flow body"))
~~~
# SOURCE
~~~sysml
package P {
    part p {
        part b;
        part c;
        allocation def BC;
        allocation bc : BC allocate b to c;
    }
    item i {
        attribute a;
        action d;
    }
    flow {
        end ::> p {
            attribute :>> sourceOutput :>> b;
        }
        end ::> i;
    }
}
~~~
# DIAGNOSTICS
~~~sexpr
(fixture-diagnostics
  (document "usage_body_members_from_definition_body.md"
    (diagnostics
    )
  )
)
~~~
# FORMAT
~~~sysml
package P {
    part p {
        part b;
        part c;
        allocation def BC;
        allocation bc : BC allocate b to c;
    }
    item i {
        attribute a;
        action d;
    }
    flow {
        end ::> p {
            attribute :>> sourceOutput, b;
        }
        end ::> i;
    }
}
~~~
# AST
~~~sexpr
(parsed-document
  (name-language sysml)
  (references
    (reference r0 (scope relative) (span (offset 108) (line 6) (column 25) (len 2)) (segments (segment 0 (token "BC") (name "BC") (separator none) (span (offset 108) (line 6) (column 25) (len 2)))))
    (reference r1 (scope relative) (span (offset 120) (line 6) (column 37) (len 1)) (segments (segment 0 (token "b") (name "b") (separator none) (span (offset 120) (line 6) (column 37) (len 1)))))
    (reference r2 (scope relative) (span (offset 125) (line 6) (column 42) (len 1)) (segments (segment 0 (token "c") (name "c") (separator none) (span (offset 125) (line 6) (column 42) (len 1)))))
    (reference r3 (scope relative) (span (offset 219) (line 13) (column 17) (len 1)) (segments (segment 0 (token "p") (name "p") (separator none) (span (offset 219) (line 13) (column 17) (len 1)))))
    (reference r4 (scope relative) (span (offset 249) (line 14) (column 27) (len 12)) (segments (segment 0 (token "sourceOutput") (name "sourceOutput") (separator none) (span (offset 249) (line 14) (column 27) (len 12)))))
    (reference r5 (scope relative) (span (offset 266) (line 14) (column 44) (len 1)) (segments (segment 0 (token "b") (name "b") (separator none) (span (offset 266) (line 14) (column 44) (len 1)))))
    (reference r6 (scope relative) (span (offset 295) (line 16) (column 17) (len 1)) (segments (segment 0 (token "i") (name "i") (separator none) (span (offset 295) (line 16) (column 17) (len 1)))))
  )
  (root (package (visibility none) (name "P") (body brace (part-usage (then false) (prefix (direction none) (derived false) (variance none) (constant false) (reference false) (individual false) (portion none) (extensions)) (declaration-name "p") (short-name none) (typing none) (multiplicity none) (multiplicity-modifiers (ordering none) (uniqueness none)) (subsets none) (redefines none) (references none) (crosses none) (intersects none) (value none) (body brace (part-usage (then false) (prefix (direction none) (derived false) (variance none) (constant false) (reference false) (individual false) (portion none) (extensions)) (declaration-name "b") (short-name none) (typing none) (multiplicity none) (multiplicity-modifiers (ordering none) (uniqueness none)) (subsets none) (redefines none) (references none) (crosses none) (intersects none) (value none) (body semicolon)) (part-usage (then false) (prefix (direction none) (derived false) (variance none) (constant false) (reference false) (individual false) (portion none) (extensions)) (declaration-name "c") (short-name none) (typing none) (multiplicity none) (multiplicity-modifiers (ordering none) (uniqueness none)) (subsets none) (redefines none) (references none) (crosses none) (intersects none) (value none) (body semicolon)) (allocation-def) (allocation-usage (name "bc") (short-name none) (typing (typing (kind typing) (conjugated false) (implied false) (targets (ref r0)))) (ends (connector-end (multiplicity none) (target (ref r1))) (connector-end (multiplicity none) (target (ref r2)))) (body semicolon)))) (item-usage (prefix (direction none) (derived false) (variance none) (constant false) (reference false) (individual false) (portion none) (extensions)) (declaration "i") (short-name none) (type none) (multiplicity none) (multiplicity-modifiers (ordering none) (uniqueness none)) (subsets none) (redefines none) (value none) (body brace (attribute-usage (declaration-name "a") (direction none) (derived false) (usage-prefix none) (constant false) (reference false) (end false) (typing none) (subsets none) (redefines none) (references none) (crosses none) (intersects none) (value none) (body semicolon)) (action-usage))) (flow-usage (kind flow) (visibility none) (declaration (declared (name none) (short-name none) (typing none) (multiplicity none) (multiplicity-modifiers (ordering none) (uniqueness none)) (subsets none) (redefines none) (references none) (crosses none) (intersects none)) (value none) (payloads) (endpoints none))) (body (body brace (end (prefix (direction none) (derived false) (constant false) (variance none)) (introducer bare) (extensions) (short-name none) (identity anonymous) (typing none) (references (relationship (kind references) (spelling operator) (target (ref r3)))) (multiplicity none) (redefines none) (crosses none) (body brace (attribute-usage (declaration-name none) (direction none) (derived false) (usage-prefix none) (constant false) (reference false) (end false) (typing none) (subsets none) (redefines (relationship (kind redefines) (implied false) (targets (ref r4) (ref r5)))) (references none) (crosses none) (intersects none) (value none) (body semicolon)))) (end (prefix (direction none) (derived false) (constant false) (variance none)) (introducer bare) (extensions) (short-name none) (identity anonymous) (typing none) (references (relationship (kind references) (spelling operator) (target (ref r6)))) (multiplicity none) (redefines none) (crosses none))))))))
)
~~~
