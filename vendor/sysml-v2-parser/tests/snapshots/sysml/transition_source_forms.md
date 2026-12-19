# META
~~~sexpr
(snapshot (type semantic) (description "SysML 8.2.2.17.3 TransitionUsage = 'transition' ( UsageDeclaration 'first' )? FeatureChainMember ...: without `first`, the reference after `transition` is the source; a declared transition names its source after `first`; an unnamed `first` source marks an initial transition."))
~~~
# SOURCE
~~~sysml
package TransitionSources {
    state def S {
        entry action init;
        state a;
        state b;
        transition init accept Go then a;
        transition a then b;
        transition t first a accept Go then b;
        transition first b then a;
    }
}
~~~
# DIAGNOSTICS
~~~sexpr
(fixture-diagnostics
  (document "transition_source_forms.md"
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
    (reference r0 (scope relative) (span (offset 126) (line 6) (column 20) (len 4)) (segments (segment 0 (token "init") (name "init") (separator none) (span (offset 126) (line 6) (column 20) (len 4)))))
    (reference r1 (scope relative) (span (offset 138) (line 6) (column 32) (len 2)) (segments (segment 0 (token "Go") (name "Go") (separator none) (span (offset 138) (line 6) (column 32) (len 2)))))
    (reference r2 (scope relative) (span (offset 146) (line 6) (column 40) (len 1)) (segments (segment 0 (token "a") (name "a") (separator none) (span (offset 146) (line 6) (column 40) (len 1)))))
    (reference r3 (scope relative) (span (offset 168) (line 7) (column 20) (len 1)) (segments (segment 0 (token "a") (name "a") (separator none) (span (offset 168) (line 7) (column 20) (len 1)))))
    (reference r4 (scope relative) (span (offset 175) (line 7) (column 27) (len 1)) (segments (segment 0 (token "b") (name "b") (separator none) (span (offset 175) (line 7) (column 27) (len 1)))))
    (reference r5 (scope relative) (span (offset 205) (line 8) (column 28) (len 1)) (segments (segment 0 (token "a") (name "a") (separator none) (span (offset 205) (line 8) (column 28) (len 1)))))
    (reference r6 (scope relative) (span (offset 214) (line 8) (column 37) (len 2)) (segments (segment 0 (token "Go") (name "Go") (separator none) (span (offset 214) (line 8) (column 37) (len 2)))))
    (reference r7 (scope relative) (span (offset 222) (line 8) (column 45) (len 1)) (segments (segment 0 (token "b") (name "b") (separator none) (span (offset 222) (line 8) (column 45) (len 1)))))
    (reference r8 (scope relative) (span (offset 250) (line 9) (column 26) (len 1)) (segments (segment 0 (token "b") (name "b") (separator none) (span (offset 250) (line 9) (column 26) (len 1)))))
    (reference r9 (scope relative) (span (offset 257) (line 9) (column 33) (len 1)) (segments (segment 0 (token "a") (name "a") (separator none) (span (offset 257) (line 9) (column 33) (len 1)))))
  )
  (root (package (visibility none) (name "TransitionSources") (body brace (state-def (name "S") (modifiers) (body brace (entry (action (action (name "init") (short-name none) (typing none) (multiplicity none) (multiplicity-modifiers (ordering none) (uniqueness none)) (subsets none) (redefines none) (references none) (crosses none) (intersects none)) (value none)) (body semicolon)) (state-usage (name "a") (short-name none) (prefix (direction none) (derived false) (abstract false) (reference false) (individual false)) (typing none) (multiplicity none) (multiplicity-modifiers (ordering none) (uniqueness none)) (subsets none) (redefines none) (body semicolon)) (state-usage (name "b") (short-name none) (prefix (direction none) (derived false) (abstract false) (reference false) (individual false)) (typing none) (multiplicity none) (multiplicity-modifiers (ordering none) (uniqueness none)) (subsets none) (redefines none) (body semicolon)) (transition (name none) (short-name none) (source (expression (span (offset 126) (line 6) (column 20) (len 4)) (ref r0))) (initial false) (accept (shorthand (expression (span (offset 138) (line 6) (column 32) (len 2)) (ref r1)) (via none))) (guard none) (effect none) (target (expression (span (offset 146) (line 6) (column 40) (len 1)) (ref r2))) (body semicolon)) (transition (name none) (short-name none) (source (expression (span (offset 168) (line 7) (column 20) (len 1)) (ref r3))) (initial false) (accept none) (guard none) (effect none) (target (expression (span (offset 175) (line 7) (column 27) (len 1)) (ref r4))) (body semicolon)) (transition (name "t") (short-name none) (source (expression (span (offset 205) (line 8) (column 28) (len 1)) (ref r5))) (initial false) (accept (shorthand (expression (span (offset 214) (line 8) (column 37) (len 2)) (ref r6)) (via none))) (guard none) (effect none) (target (expression (span (offset 222) (line 8) (column 45) (len 1)) (ref r7))) (body semicolon)) (transition (name none) (short-name none) (source (expression (span (offset 250) (line 9) (column 26) (len 1)) (ref r8))) (initial true) (accept none) (guard none) (effect none) (target (expression (span (offset 257) (line 9) (column 33) (len 1)) (ref r9))) (body semicolon)))))))
)
~~~
