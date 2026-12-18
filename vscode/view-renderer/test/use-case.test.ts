// The use case notation (src/notations/use-case.ts): SysML v2 8.2.3.25 and the shorthand of
// Table 23, on test/models/use-cases and the drone example.
import { describe, expect, it } from "vitest";
import { buildScene, createDefaultRegistry, renderView, TOKENS, type SceneNode } from "../src/index.ts";
import { walkNodes, type TextLine } from "../src/scene.ts";
import { fixture, measurer } from "./support.ts";

const registry = createDefaultRegistry();
const text = (line: TextLine) => line.map((part) => part.text).join("");
const scene = (name: string) => buildScene(fixture(name), registry);

/** The scene node drawing the product node named `name` whose owner is named `owner` (or a root). */
function nodeNamed(name: string, sceneName: string, owner: string | null): SceneNode {
  const input = fixture(sceneName);
  const nodes = input.product.projection.nodes;
  const index = nodes.findIndex((node) => node.name === name && (node.owner === null ? owner === null : nodes[node.owner].name === owner));
  expect(index, `${owner}::${name}`).toBeGreaterThanOrEqual(0);
  const found = [...walkNodes(scene(sceneName).nodes)].find((node) => node.ref?.node === index);
  expect(found, `${owner}::${name} is drawn`).toBeDefined();
  return found!;
}

describe("use case notation", () => {
  it("draws definitions square, usages rounded, with their keywords", () => {
    const definition = nodeNamed("RentBike", "use-case-rental", null);
    expect(definition.shape).toBe("use-case-def");
    expect(text(definition.header[0])).toBe("«use case def»");
    const usage = nodeNamed("rent", "use-case-rental", null);
    expect(usage.shape).toBe("use-case");
    expect(text(usage.header[0])).toBe("«use case»");
  });

  it("puts the objective first, one line per paragraph", () => {
    const definition = nodeNamed("RentBike", "use-case-rental", null);
    expect(definition.compartments[0].title).toBe("objective");
    expect(definition.compartments[0].lines.map(text)).toEqual([
      "The rider rides away on an unlocked bike, and the rental is charged to the rider's account when the bike is returned to any dock of the network.",
    ]);
  });

  it("wraps the objective to its maximum width", () => {
    const definition = nodeNamed("RentBike", "use-case-rental", null);
    const metrics = registry.shape(definition.shape).measure(definition, { tokens: TOKENS, measure: measurer });
    expect(metrics.width).toBeLessThanOrEqual(TOKENS.space.objectiveMaxW + 2 * TOKENS.space.nodePadX);
  });

  it("draws actors as figures and the subject as a box, beside their use case and linked to it", () => {
    const rendered = scene("use-case-rental");
    const rider = nodeNamed("rider", "use-case-rental", "RentBike");
    const dock = nodeNamed("dock", "use-case-rental", "RentBike");
    const useCase = nodeNamed("RentBike", "use-case-rental", null);
    expect(rider.shape).toBe("actor");
    expect(rider.header.map(text)).toEqual(["rider : Rider"]);
    expect(dock.shape).toBe("usage");
    expect(dock.header.map(text)).toEqual(["«subject»", "dock : Dock"]);
    // Beside, not inside: a sibling of the use case, and gone from its compartments.
    expect(rendered.nodes.map((node) => node.id)).toContain(rider.id);
    expect(useCase.compartments.map((compartment) => compartment.title)).not.toContain("actors");
    expect(useCase.compartments.map((compartment) => compartment.title)).not.toContain("subject");
    const links = rendered.edges.filter((edge) => edge.target === useCase.id && edge.style === "use-case-parameter");
    expect(links.map((edge) => edge.source).sort()).toEqual([dock.id, rider.id].sort());
    expect(links.every((edge) => edge.labels.length === 0)).toBe(true);
  });

  it("marks an inherited actor with a caret", () => {
    const rider = nodeNamed("rider", "use-case-rental", "rent");
    expect(rider.header.map(text)).toEqual(["^rider : Rider"]);
  });

  it("draws «include» from the including use case, for owned and referenced includes", () => {
    const rendered = scene("use-case-rental");
    const rent = nodeNamed("rent", "use-case-rental", null);
    const pay = nodeNamed("pay", "use-case-rental", "rent");
    const release = nodeNamed("release", "use-case-rental", null);
    expect(text(pay.header[0])).toBe("«include use case»");
    expect(rendered.nodes.map((node) => node.id)).toContain(pay.id);
    const includes = rendered.edges.filter((edge) => edge.style === "use-case-include");
    expect(includes.map((edge) => [edge.source, edge.target]).sort()).toEqual([[rent.id, pay.id], [rent.id, release.id]].sort());
    expect(includes.every((edge) => edge.labels.map((label) => text(label.line)).join() === "«include»")).toBe(true);
  });

  it("keeps an included use case's subject and actors in its compartments", () => {
    const pay = nodeNamed("pay", "use-case-rental", "rent");
    // The inherited actor (provider) is shown on PayRental, which the view draws (General View rule).
    expect(pay.compartments.map((compartment) => compartment.title)).toEqual(["subject", "actors"]);
    const input = fixture("use-case-rental");
    const nodes = input.product.projection.nodes;
    const drawn = new Set([...walkNodes(scene("use-case-rental").nodes)].map((node) => node.ref?.node));
    nodes.forEach((node, index) => {
      if (node.owner !== null && nodes[node.owner].name === "pay") expect(drawn.has(index), `pay::${node.name}`).toBe(false);
    });
  });

  it("draws a parameter once when it is also an exposed root", () => {
    const input = fixture("use-case-rental");
    const nodes = input.product.projection.nodes;
    const rider = nodes.findIndex((node) => node.name === "rider" && node.owner !== null && nodes[node.owner].name === "RentBike");
    input.product.projection.exposedRoots = [rider, ...input.product.projection.exposedRoots];
    const drawn = [...walkNodes(buildScene(input, registry).nodes)].filter((node) => node.ref?.node === rider);
    expect(drawn).toHaveLength(1);
    expect(drawn[0].shape).toBe("actor");
  });

  it("draws every use case of the drone missions with its actor and subject", async () => {
    const rendered = scene("drone-missions");
    expect(rendered.nodes.filter((node) => node.shape === "use-case-def")).toHaveLength(6);
    expect(rendered.nodes.filter((node) => node.shape === "actor")).toHaveLength(6);
    expect(rendered.edges.filter((edge) => edge.style === "use-case-parameter")).toHaveLength(12);
    const { svg } = await renderView(fixture("drone-missions"), { registry, measure: measurer, theme: "light" });
    expect(svg.match(/class="vr-node vr-shape-actor"/g)).toHaveLength(6);
  });
});
