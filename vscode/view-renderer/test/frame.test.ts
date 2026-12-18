import { describe, expect, it } from "vitest";
import { buildFrame, predicateText, relativeName } from "../src/frame.ts";
import type { FilterPredicate } from "../../src/generated/view-specification/FilterPredicate.ts";
import { fixture } from "./support.ts";

const text = (line: { text: string }[]) => line.map((part) => part.text).join("");
const label = (qualifiedName: string) => ({ name: qualifiedName.split("::").pop()!, shortName: null, qualifiedName, source: null });

describe("filter conditions", () => {
  it("are worded as SysML, parenthesised only where precedence needs it", () => {
    const safety = { kind: "metadata", target: { status: "resolved", element: label("P::Safety") } } as const;
    const mandatory = {
      kind: "truthy",
      operand: { kind: "metadata-feature", metadata: label("P::Safety"), feature: label("P::Safety::isMandatory") },
    } as const;
    const done = {
      kind: "compare",
      operator: "ne",
      left: { kind: "metadata-feature", metadata: label("P::Status"), feature: label("P::Status::status") },
      right: { kind: "element", element: label("P::StatusKind::done") },
    } as const;
    const predicate: FilterPredicate = { kind: "and", left: safety, right: { kind: "or", left: mandatory, right: { kind: "not", operand: done } } };
    expect(predicateText(predicate)).toBe("@Safety and ((as Safety).isMandatory or not (as Status).status != StatusKind::done)");
    expect(predicateText({ kind: "metadata", target: { status: "unresolved" } })).toBe("@(unresolved)");
    expect(predicateText({ kind: "unsupported" })).toBe("(condition not evaluated)");
  });

  it("shortens qualified names to what differs from the view's namespace", () => {
    expect(relativeName(label("Filters::Parts"), label("Filters::mandatory"))).toBe("Parts");
    expect(relativeName(label("Other::Parts"), label("Filters::mandatory"))).toBe("Other::Parts");
  });
});

describe("the view frame", () => {
  it("names the view and its definition and lists what it exposes, filters and keeps", () => {
    const frame = buildFrame(fixture("filters-mandatory"), []);
    expect(text(frame.title)).toBe("«view» mandatory : SafetyView");
    expect(frame.specification.map(text)).toEqual([
      "expose Parts::*;  1 of 3",
      "filter (as Safety).isMandatory;",
      "filter @Safety;  from SafetyView",
      "1 exposed · 2 excluded by filters",
    ]);
    expect(frame.warnings).toEqual([]);
  });

  it("says why a view may be partial instead of drawing an empty frame silently", () => {
    const frame = buildFrame(fixture("filters-unknown"), []);
    expect(frame.specification.map(text)).toContain("filter @(unresolved);");
    expect(frame.warnings.length).toBeGreaterThan(0);
    expect(frame.specification.map(text)).toContain("0 exposed · 4 undecided");
  });

  it("adds the module's notices as warnings", () => {
    const frame = buildFrame(fixture("webshop-connections"), ["Something was not drawn."]);
    expect(frame.warnings.map(text)).toEqual(["Something was not drawn."]);
    expect(frame.specification.map(text)).toEqual(["expose WebShopExample::webshopSystem;"]);
  });
});
