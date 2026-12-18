// General View (SysML v2 9.2.20.2.1; notation 8.2.3.3-8.2.3.10).
//
// Owner: the "general view" work stream. Today it draws the exposed roots as boxes with their
// members in compartments (the generic drawing) and the relationships between them as edges.
// To do here: the relationship glyphs of 8.2.3.6 (specialization, subsetting, redefinition,
// feature typing, reference subsetting), membership/containment edges with the owner glyph,
// package nesting, and a compact depth policy for large structures.
import { genericContent } from "../generic.ts";
import type { RendererModule } from "../registry.ts";

export const generalModule: RendererModule = {
  id: "general",
  kinds: [
    {
      kind: "general-view",
      build(context) {
        const content = genericContent(context, { depth: 0 });
        // Boxes do not nest at depth 0, so components can be packed (ELK packs components only
        // without INCLUDE_CHILDREN).
        return { ...content, layoutOptions: { "elk.direction": "DOWN", "elk.hierarchyHandling": "SEPARATE_CHILDREN" } };
      },
    },
  ],
};
