// Use case notation (SysML v2 8.2.3.25-8.2.3.27, Table 18), in whatever view draws use cases.
//
// Owner: the "use case" work stream. Today use cases are generic boxes with subject and actors in
// compartments. To do here: an `ElementNotation` for use case definitions and usages (ellipse
// shape), actors as figures connected to the use case, the subject as a boundary box around its
// use cases, and `EdgeNotation`s for `include-use-case`, `case-subject` and `case-actor`.
import type { RendererModule } from "../registry.ts";

export const useCaseModule: RendererModule = {
  id: "use-case",
  elements: [],
  edges: [],
  shapes: [],
};
