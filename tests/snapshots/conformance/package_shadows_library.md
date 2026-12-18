# META
~~~ini
description=Modeling guidance package_shadows_library: a workspace package named like a standard library root package that the workspace reaches by that name hides the library one; a same-named package nothing reaches by that name is not reported
libraries=standard
type=file
~~~
# SOURCE
~~~sysml
package Vehicle {
    package ISQ {
        attribute def Local;
    }
    private import ISQ::*;
    attribute mass : MassValue;
    package Requirements {
        requirement def Range;
    }
}
~~~
# EXPECTED DIAGNOSTICS
~~~sexpr
(fixture-diagnostics
  (document "memory://snapshot/package_shadows_library.md"
    (diagnostics
      (diagnostic
        (severity warning)
        (code "package_shadows_library")
        (source "semantic")
        (range (start 1 4) (end 3 5))
        (related-information
          (related
            (uri "memory://snapshot/sysml.library/isq.md")
            (range (start 0 0) (end 41 1))
          )
        )
      )
      (diagnostic
        (severity warning)
        (code "unresolved_type_reference")
        (source "semantic")
        (range (start 5 21) (end 5 30))
      )
    )
  )
)
~~~
# DIAGNOSTICS
~~~sexpr
(fixture-diagnostics
  (document "memory://snapshot/package_shadows_library.md"
    (diagnostics
      (diagnostic
        (severity warning)
        (code "package_shadows_library")
        (source "semantic")
        (range (start 1 4) (end 3 5))
        (related-information
          (related
            (uri "memory://snapshot/sysml.library/isq.md")
            (range (start 0 0) (end 41 1))
          )
        )
      )
      (diagnostic
        (severity warning)
        (code "unresolved_type_reference")
        (source "semantic")
        (range (start 5 21) (end 5 30))
      )
    )
  )
)
~~~
# SMG
~~~sexpr
(semantic-model
  (publication (phase resolved) (completeness complete) (has-evaluation true) (source-digest "blake3:cd77a8ab54521c84f18192da86e7b1496837d169f1b8d25c1fd2c172bca6d6a8") (admitted (standard-library 94)))
  (declarations
    (declaration (id (node (document "memory://snapshot/package_shadows_library.md") (qualified-name "Vehicle"))) (kind package) (membership (kind owning) (visibility default)))
    (declaration (id (node (document "memory://snapshot/package_shadows_library.md") (path (named (kind package) (name "Vehicle")) (anonymous (kind import) (ordinal 0))))) (kind import) (membership (kind import) (visibility private)) (authored (membership (kind import) (visibility private)) (relationships (namespaceImport (reference "ISQ") (import (shape namespace) (recursive false))))))
    (declaration (id (node (document "memory://snapshot/package_shadows_library.md") (qualified-name "Vehicle::ISQ"))) (kind package) (membership (kind owning) (visibility default)))
    (declaration (id (node (document "memory://snapshot/package_shadows_library.md") (qualified-name "Vehicle::ISQ::Local"))) (kind attribute-def) (membership (kind owning) (visibility default)))
    (declaration (id (node (document "memory://snapshot/package_shadows_library.md") (qualified-name "Vehicle::Requirements"))) (kind package) (membership (kind owning) (visibility default)))
    (declaration (id (node (document "memory://snapshot/package_shadows_library.md") (qualified-name "Vehicle::Requirements::Range"))) (kind requirement-def) (membership (kind owning) (visibility default)))
    (declaration (id (node (document "memory://snapshot/package_shadows_library.md") (qualified-name "Vehicle::mass"))) (kind attribute) (membership (kind feature) (visibility default)) (authored (membership (kind feature) (visibility default)) (relationships (featureTyping (reference "MassValue")))))
  )
  (references
    (reference (id (source (node (document "memory://snapshot/package_shadows_library.md") (path (named (kind package) (name "Vehicle")) (anonymous (kind import) (ordinal 0))))) (kind namespaceImport) (ordinal 0))
      (authored-target "ISQ")
      (outcome (status resolved) (target (node (document "memory://snapshot/package_shadows_library.md") (qualified-name "Vehicle::ISQ")))))
    (reference (id (source (node (document "memory://snapshot/package_shadows_library.md") (qualified-name "Vehicle::mass"))) (kind featureTyping) (ordinal 0))
      (authored-target "MassValue")
      (outcome (status unresolved)))
  )
  (relationships
    (relationship (kind specialization) (source (node (document "memory://snapshot/package_shadows_library.md") (qualified-name "Vehicle::ISQ::Local"))) (target (node (document "memory://snapshot/sysml.library/base.md") (qualified-name "Base::DataValue"))) (provenance implied))
    (relationship (kind specialization) (source (node (document "memory://snapshot/package_shadows_library.md") (qualified-name "Vehicle::Requirements::Range"))) (target (node (document "memory://snapshot/sysml.library/requirements.md") (qualified-name "Requirements::RequirementCheck"))) (provenance implied))
    (relationship (kind subsetting) (source (node (document "memory://snapshot/package_shadows_library.md") (qualified-name "Vehicle::mass"))) (target (node (document "memory://snapshot/sysml.library/base.md") (qualified-name "Base::dataValues"))) (provenance implied))
  )
  (evaluation
  )
)
~~~
# TYPES
~~~sexpr
(types
    (declaration (id (node (document "memory://snapshot/package_shadows_library.md") (qualified-name "Vehicle::ISQ::Local")))
      (supertype (node (document "memory://snapshot/sysml.library/base.md") (qualified-name "Base::Anything")) (scopes any subclassification))
      (supertype (node (document "memory://snapshot/sysml.library/base.md") (qualified-name "Base::DataValue")) (scopes any subclassification))
    )
    (declaration (id (node (document "memory://snapshot/package_shadows_library.md") (qualified-name "Vehicle::Requirements::Range")))
      (supertype (node (document "memory://snapshot/sysml.library/base.md") (qualified-name "Base::Anything")) (scopes any subclassification))
      (supertype (node (document "memory://snapshot/sysml.library/constraints.md") (qualified-name "Constraints::ConstraintCheck")) (scopes any subclassification))
      (supertype (node (document "memory://snapshot/sysml.library/occurrences.md") (qualified-name "Occurrences::Occurrence")) (scopes any subclassification))
      (supertype (node (document "memory://snapshot/sysml.library/performances.md") (qualified-name "Performances::BooleanEvaluation")) (scopes any subclassification))
      (supertype (node (document "memory://snapshot/sysml.library/performances.md") (qualified-name "Performances::Evaluation")) (scopes any subclassification))
      (supertype (node (document "memory://snapshot/sysml.library/performances.md") (qualified-name "Performances::Performance")) (scopes any subclassification))
      (supertype (node (document "memory://snapshot/sysml.library/requirements.md") (qualified-name "Requirements::RequirementCheck")) (scopes any subclassification))
      (supertype (node (document "memory://snapshot/sysml.library/requirements.md") (qualified-name "Requirements::RequirementConstraintCheck")) (scopes any subclassification))
    )
    (declaration (id (node (document "memory://snapshot/package_shadows_library.md") (qualified-name "Vehicle::mass")))
      (effective-type (node (document "memory://snapshot/sysml.library/base.md") (qualified-name "Base::Anything")) (source inherited) (from (node (document "memory://snapshot/sysml.library/base.md") (qualified-name "Base::things"))))
      (effective-type (node (document "memory://snapshot/sysml.library/base.md") (qualified-name "Base::DataValue")) (source inherited) (from (node (document "memory://snapshot/sysml.library/base.md") (qualified-name "Base::dataValues"))))
      (supertype (node (document "memory://snapshot/sysml.library/base.md") (qualified-name "Base::Anything")) (scopes any))
      (supertype (node (document "memory://snapshot/sysml.library/base.md") (qualified-name "Base::DataValue")) (scopes any))
      (supertype (node (document "memory://snapshot/sysml.library/base.md") (qualified-name "Base::dataValues")) (scopes any feature))
      (supertype (node (document "memory://snapshot/sysml.library/base.md") (qualified-name "Base::things")) (scopes any feature))
    )
)
~~~
# NAVIGATION
~~~sexpr
(navigation
  (query (document "memory://snapshot/package_shadows_library.md") (range (start 4 19) (end 4 25)) (probe (position 4 19))
    (reference (id (source (node (document "memory://snapshot/package_shadows_library.md") (path (named (kind package) (name "Vehicle")) (anonymous (kind import) (ordinal 0))))) (kind namespaceImport) (ordinal 0) (authored-target "ISQ")
      (outcome (status resolved) (target (node (document "memory://snapshot/package_shadows_library.md") (qualified-name "Vehicle::ISQ")))))
    )
  )
  (query (document "memory://snapshot/package_shadows_library.md") (range (start 5 21) (end 5 30)) (probe (position 5 21))
    (reference (id (source (node (document "memory://snapshot/package_shadows_library.md") (qualified-name "Vehicle::mass"))) (kind featureTyping) (ordinal 0) (authored-target "MassValue")
      (outcome (status unresolved)))
    )
  )
)
~~~
