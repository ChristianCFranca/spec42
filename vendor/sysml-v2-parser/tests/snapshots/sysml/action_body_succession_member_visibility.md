# META
~~~sexpr
(snapshot (type semantic) (description "Guarded successions and first statements take a MemberPrefix visibility in an action body. SysML textual BNF GuardedSuccessionMember = MemberPrefix GuardedSuccession and InitialNodeMember = MemberPrefix 'first' ...; Pilot DecisionTest.sysml."))
~~~
# SOURCE
~~~sysml
action def DecisionTest {
    attribute x = 1;
    action A1;
    action A2;
    action A3;
    public succession S first A1 if x == 0 then A2;
    private first A3;
    if x > 0 then A1;
    protected first A1 then A2;
}
~~~
# DIAGNOSTICS
~~~sexpr
(fixture-diagnostics
  (document "action_body_succession_member_visibility.md"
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
    (reference r0 (scope relative) (span (offset 122) (line 6) (column 31) (len 2)) (segments (segment 0 (token "A1") (name "A1") (separator none) (span (offset 122) (line 6) (column 31) (len 2)))))
    (reference r1 (scope relative) (span (offset 128) (line 6) (column 37) (len 1)) (segments (segment 0 (token "x") (name "x") (separator none) (span (offset 128) (line 6) (column 37) (len 1)))))
    (reference r2 (scope relative) (span (offset 140) (line 6) (column 49) (len 2)) (segments (segment 0 (token "A2") (name "A2") (separator none) (span (offset 140) (line 6) (column 49) (len 2)))))
    (reference r3 (scope relative) (span (offset 162) (line 7) (column 19) (len 2)) (segments (segment 0 (token "A3") (name "A3") (separator none) (span (offset 162) (line 7) (column 19) (len 2)))))
    (reference r4 (scope relative) (span (offset 173) (line 8) (column 8) (len 1)) (segments (segment 0 (token "x") (name "x") (separator none) (span (offset 173) (line 8) (column 8) (len 1)))))
    (reference r5 (scope relative) (span (offset 208) (line 9) (column 21) (len 2)) (segments (segment 0 (token "A1") (name "A1") (separator none) (span (offset 208) (line 9) (column 21) (len 2)))))
    (reference r6 (scope relative) (span (offset 216) (line 9) (column 29) (len 2)) (segments (segment 0 (token "A2") (name "A2") (separator none) (span (offset 216) (line 9) (column 29) (len 2)))))
  )
  (root (action-def (name "DecisionTest") (modifiers) (specializes none) (body brace (attribute-usage) (action-usage (keyword action) (name "A1") (short-name none) (prefix (abstract false) (variation false) (reference false) (individual false)) (typing none) (multiplicity none) (multiplicity-modifiers (ordering none) (uniqueness none)) (subsets none) (redefines none) (body semicolon)) (action-usage (keyword action) (name "A2") (short-name none) (prefix (abstract false) (variation false) (reference false) (individual false)) (typing none) (multiplicity none) (multiplicity-modifiers (ordering none) (uniqueness none)) (subsets none) (redefines none) (body semicolon)) (action-usage (keyword action) (name "A3") (short-name none) (prefix (abstract false) (variation false) (reference false) (individual false)) (typing none) (multiplicity none) (multiplicity-modifiers (ordering none) (uniqueness none)) (subsets none) (redefines none) (body semicolon)) (guarded-succession (visibility public (span (offset 96) (line 6) (column 5) (len 7))) (succession (keyword (span (offset 103) (line 6) (column 12) (len 10))) (declaration (name "S") (short-name none) (typing none) (multiplicity none) (multiplicity-modifiers (ordering none) (uniqueness none)) (subsets none) (redefines none) (references none) (crosses none) (intersects none)))) (first (ref r0)) (if (span (offset 125) (line 6) (column 34) (len 2))) (guard (expression (span (offset 128) (line 6) (column 37) (len 6)) (binary (operator "==") (left (expression (span (offset 128) (line 6) (column 37) (len 1)) (ref r1))) (right (expression (span (offset 133) (line 6) (column 42) (len 1)) (integer 0)))))) (then (span (offset 135) (line 6) (column 44) (len 4))) (target (connector-end (multiplicity none) (target (ref r2)))) (body semicolon)) (first (visibility private (span (offset 148) (line 7) (column 5) (len 8))) (source (expression (span (offset 162) (line 7) (column 19) (len 2)) (ref r3))) (target none) (body semicolon (span (span (offset 164) (line 7) (column 21) (len 1))))) (if (condition (expression (span (offset 173) (line 8) (column 8) (len 5)) (binary (operator ">") (left (expression (span (offset 173) (line 8) (column 8) (len 1)) (ref r4))) (right (expression (span (offset 177) (line 8) (column 12) (len 1)) (integer 0)))))) (then (body shorthand (then-action))) (else none)) (first (visibility protected (span (offset 192) (line 9) (column 5) (len 10))) (source (expression (span (offset 208) (line 9) (column 21) (len 2)) (ref r5))) (target (expression (span (offset 216) (line 9) (column 29) (len 2)) (ref r6))) (body semicolon (span (span (offset 218) (line 9) (column 31) (len 1))))))))
)
~~~
