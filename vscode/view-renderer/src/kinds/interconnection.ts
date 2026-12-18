// Interconnection View (SysML v2 9.2.20.2.2; notation 8.2.3.11-8.2.3.17), the IBD.
//
// Owner: the "interconnection view (IBD)" work stream. Today it nests every part below the
// exposed roots, puts ports on their owner's border (in on the west, out on the east) and draws
// connections and flows between them. To do here: the approved prototype's details (flow on a
// connection as one line with the payload pill, `~` conjugation, port families), item flows
// without a connection, binding connectors, interfaces, proxy ports on nested boundaries.
import { genericContent } from "../generic.ts";
import type { RendererModule } from "../registry.ts";

export const interconnectionModule: RendererModule = {
  id: "interconnection",
  kinds: [
    {
      kind: "interconnection-view",
      build(context) {
        const content = genericContent(context, { depth: Number.POSITIVE_INFINITY });
        return { ...content, layoutOptions: { "elk.direction": "RIGHT" } };
      },
    },
  ],
};
