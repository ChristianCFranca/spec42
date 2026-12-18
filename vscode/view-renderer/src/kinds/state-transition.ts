// State Transition View (SysML v2 9.2.20.2.4; notation 8.2.3.23-8.2.3.26).
//
// Owner: the "state transition view" work stream. Today it nests states inside their machine
// and draws transitions as arrows. To do here: initial and final pseudostates, transition labels
// `trigger [guard] / effect` from the product's state-transition scene, entry/do/exit
// compartments, parallel regions, and the machine as the frame's content.
import { genericContent } from "../generic.ts";
import type { RendererModule } from "../registry.ts";

export const stateTransitionModule: RendererModule = {
  id: "state-transition",
  kinds: [
    {
      kind: "state-transition-view",
      build(context) {
        const content = genericContent(context, { depth: Number.POSITIVE_INFINITY });
        return { ...content, layoutOptions: { "elk.direction": "DOWN" } };
      },
    },
  ],
};
