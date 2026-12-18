// Requirement notation (SysML v2 8.2.3.23-8.2.3.24, Table 17), in whatever view draws them.
//
// Owner: the "requirements" work stream. Today requirements are generic boxes with their
// constraints in compartments, and satisfy/verify/derive are dashed arrows with their keyword.
// To do here: an `ElementNotation` for requirement and concern definitions and usages (id, text,
// subject, require/assume constraints compartments), stakeholders, and the traceability edges'
// direction and glyphs (`satisfy`, `verify`, `derive`, `refine`) as 8.2.3 draws them.
import type { RendererModule } from "../registry.ts";

export const requirementModule: RendererModule = {
  id: "requirement",
  elements: [],
  edges: [],
  shapes: [],
};
