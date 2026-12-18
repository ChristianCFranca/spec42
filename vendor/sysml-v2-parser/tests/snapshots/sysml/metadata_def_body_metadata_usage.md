# META
~~~sexpr
(snapshot (type semantic) (description "A metadata def body admits the keyword spelling of a metadata usage, as every definition body admits an AnnotatingElement. SysML textual BNF DefinitionElement -> AnnotatingElement -> MetadataUsage; Pilot MetadataTest.sysml metadata def M."))
~~~
# SOURCE
~~~sysml
package MetadataDefBodyMetadataUsage {
    metadata def M {
        metadata M;
        metadata m : M;
        @M;
    }
}
~~~
# DIAGNOSTICS
~~~sexpr
(fixture-diagnostics
  (document "metadata_def_body_metadata_usage.md"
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
    (reference r0 (scope relative) (span (offset 77) (line 3) (column 18) (len 1)) (segments (segment 0 (token "M") (name "M") (separator none) (span (offset 77) (line 3) (column 18) (len 1)))))
    (reference r1 (scope relative) (span (offset 101) (line 4) (column 22) (len 1)) (segments (segment 0 (token "M") (name "M") (separator none) (span (offset 101) (line 4) (column 22) (len 1)))))
    (reference r2 (scope relative) (span (offset 113) (line 5) (column 10) (len 1)) (segments (segment 0 (token "M") (name "M") (separator none) (span (offset 113) (line 5) (column 10) (len 1)))))
  )
  (root (package (visibility none) (name "MetadataDefBodyMetadataUsage") (body brace (metadata-def (name "M") (abstract false) (specializes none) (body brace (metadata-annotation (prefixes) (introducer metadata) (declared-name none) (type (ref r0)) (about) (body semicolon)) (metadata-annotation (prefixes) (introducer metadata) (declared-name (name "m") (short-name none) (typed-by colon)) (type (ref r1)) (about) (body semicolon)) (metadata-annotation (prefixes) (introducer at) (declared-name none) (type (ref r2)) (about) (body semicolon)))))))
)
~~~
