// Action Flow View (SysML v2 9.2.20.2.3; notation 8.2.3.18-8.2.3.22).
//
// Owner: the "action flow view" work stream. Today it nests actions inside their owner and draws
// successions as arrows. To do here: parameters as pins on the action border, start/done and
// control nodes (fork, join, decision, merge) with their own shapes, guards on successions,
// item flows between pins, perform/accept/send action notation, swimlanes for allocations.
import { genericContent } from "../generic.ts";
import type { RendererModule } from "../registry.ts";

export const actionFlowModule: RendererModule = {
  id: "action-flow",
  kinds: [
    {
      kind: "action-flow-view",
      build(context) {
        const content = genericContent(context, { depth: Number.POSITIVE_INFINITY });
        return { ...content, layoutOptions: { "elk.direction": "RIGHT" } };
      },
    },
  ],
};
