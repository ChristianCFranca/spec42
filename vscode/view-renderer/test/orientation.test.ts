// Turning a view to the other reading direction (src/orientation.ts): every view kind lays out
// both ways, and a module's side-specific layout rules turn with the flow.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildScene, createDefaultRegistry, renderView, type PlacedNode } from "../src/index.ts";
import { fixture, fixtureNames, GOLDEN_DIR, measurer } from "./support.ts";

const registry = createDefaultRegistry();
const walk = (node: PlacedNode): PlacedNode[] => [node, ...node.children.flatMap(walk)];
const inside = (inner: { x: number; y: number; width: number; height: number }, outer: typeof inner, slack = 0.5) =>
  inner.x >= outer.x - slack && inner.y >= outer.y - slack && inner.x + inner.width <= outer.x + outer.width + slack && inner.y + inner.height <= outer.y + outer.height + slack;

describe("orientation", () => {
  it("keeps each view kind's own direction unless the other is asked for", () => {
    const natural = (name: string) => buildScene(fixture(name), registry).orientation;
    expect(natural("action-flow-fulfilment")).toBe("horizontal");
    expect(natural("webshop-connections")).toBe("horizontal");
    expect(natural("general-structure")).toBe("vertical");
    expect(natural("states-washer-cycle")).toBe("vertical");
    const turned = buildScene(fixture("general-structure"), registry, "horizontal");
    expect(turned.orientation).toBe("horizontal");
    expect(turned.layoutOptions["elk.direction"]).toBe("RIGHT");
    // Asking for the natural direction changes nothing.
    expect(buildScene(fixture("action-flow-fulfilment"), registry, "horizontal")).toEqual(buildScene(fixture("action-flow-fulfilment"), registry));
  });

  it("lays out every fixture both ways, nodes inside their owners and every edge routed", async () => {
    for (const name of fixtureNames()) {
      for (const orientation of ["horizontal", "vertical"] as const) {
        const { layout, scene, svg } = await renderView(fixture(name), { registry, measure: measurer, theme: "light", orientation });
        expect(svg, `${name} ${orientation}`).not.toMatch(/NaN|Infinity|undefined/);
        expect(layout.edges, `${name} ${orientation}`).toHaveLength(scene.edges.length);
        const check = (node: PlacedNode, owner: PlacedNode | undefined) => {
          expect(inside(node.box, owner?.box ?? layout.frame), `${name} ${orientation} ${node.node.id}`).toBe(true);
          node.children.forEach((child) => check(child, node));
        };
        layout.nodes.forEach((node) => check(node, undefined));
      }
    }
  });

  it("turns an action's port rows into columns: control in on top, out at the bottom", async () => {
    const input = fixture("action-flow-fulfilment");
    const { layout } = await renderView(input, { registry, measure: measurer, theme: "light", orientation: "vertical" });
    const placed = layout.nodes.flatMap(walk);
    const names = input.product.projection.nodes;
    const named = (name: string) => placed.find((node) => node.node.ref?.node !== undefined && names[node.node.ref.node].name === name)!;
    const check = named("check");
    const column = check.box.width / 2;
    for (const port of check.ports) {
      const cx = port.box.x + port.box.width / 2 - check.box.x;
      const expected = port.port.shape === "af-control" ? 0.5 : 1.5;
      expect(cx, port.port.id).toBeCloseTo(expected * column, 0);
      expect(port.side, port.port.id).toBe(port.port.id.endsWith(":in") || port.port.direction === "in" ? "north" : "south");
    }
    // Pin labels along the top and bottom do not run into the next column.
    expect(column).toBeGreaterThan(80);
    // Fork and join bars stand across the flow: horizontal when it runs downwards.
    for (const bar of placed.filter((node) => node.node.shape === "af-bar")) expect(bar.box.width).toBeGreaterThan(bar.box.height);
    // The control chain after the decision runs straight down.
    const centreX = (node: PlacedNode) => node.box.x + node.box.width / 2;
    const controlX = (node: PlacedNode) => {
      const port = node.ports.find((candidate) => candidate.port.id.endsWith(":in"))!;
      return port.box.x + port.box.width / 2;
    };
    for (const name of ["rejoin", "notify", "done"]) expect(controlX(named(name)), name).toBeCloseTo(centreX(named("rejoin")), 0);
  });

  it("puts the ports on the border of a box with parts inside on its top and bottom, clear of its corners", async () => {
    const input = fixture("boundary-ports-handover");
    const { layout } = await renderView(input, { registry, measure: measurer, theme: "light", orientation: "vertical" });
    const containers = layout.nodes.flatMap(walk).filter((node) => node.children.length > 0 && node.ports.length > 0);
    expect(containers).toHaveLength(2);
    for (const container of containers) {
      for (const port of container.ports) {
        // In on top, out at the bottom: the painter turns the port's arrow by this side.
        expect(port.side, port.port.id).toBe(port.port.direction === "in" ? "north" : "south");
        const cx = port.box.x + port.box.width / 2;
        expect(cx - container.box.x, port.port.id).toBeGreaterThan(2 * port.box.width);
        expect(container.box.x + container.box.width - cx, port.port.id).toBeGreaterThan(2 * port.box.width);
      }
    }
  });

  it("matches the reviewed vertical action flow golden", async () => {
    const { svg } = await renderView(fixture("action-flow-fulfilment"), { registry, measure: measurer, theme: "light", orientation: "vertical" });
    const golden = path.join(GOLDEN_DIR, "action-flow-fulfilment.vertical.light.svg");
    if (process.env.UPDATE_GOLDENS === "1" || !existsSync(golden)) {
      if (process.env.CI === "true") throw new Error(`missing golden ${golden}`);
      writeFileSync(golden, svg);
    }
    expect(svg, golden).toBe(readFileSync(golden, "utf8"));
  });
});
