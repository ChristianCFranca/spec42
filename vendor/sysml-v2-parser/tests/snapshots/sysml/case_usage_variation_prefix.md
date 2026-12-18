# META
~~~sexpr
(snapshot (type semantic) (description "A case usage takes the variation alternative of BasicUsagePrefix, like use case and verification usages. SysML textual BNF BasicUsagePrefix and CaseUsage; Pilot VariabilityTest.sysml variation case uc1."))
~~~
# SOURCE
~~~sysml
package CaseUsageVariationPrefix {
    variation case uc1 {
        variant use case uc11;
        variant use case uc12;
    }
    abstract case c2;
}
~~~
# DIAGNOSTICS
~~~sexpr
(fixture-diagnostics
  (document "case_usage_variation_prefix.md"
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
  )
  (root (package (visibility none) (name "CaseUsageVariationPrefix") (body brace (case-usage (declaration (name "uc1") (short-name none) (abstract false) (type none) (subsets none)) (variation true) (body brace (variant-usage (target none) (usage (use-case-usage (declaration (name "uc11") (short-name none) (abstract false) (type none) (subsets none)) (variation false) (body semicolon))) (body absent)) (variant-usage (target none) (usage (use-case-usage (declaration (name "uc12") (short-name none) (abstract false) (type none) (subsets none)) (variation false) (body semicolon))) (body absent)))) (case-usage (declaration (name "c2") (short-name none) (abstract true) (type none) (subsets none)) (body semicolon)))))
)
~~~
