// The generic content builder: a faithful, notation-neutral drawing of any diagram product.
// View-kind modules start from it and specialise what their view needs; a kind without a module
// is drawn with it as is.
//
// It reads only typed product facts: exposed roots, node ownership, compartments, metaclass,
// notation role, typing labels and edges. It decides presentation (what is a box, what is a
// compartment line, where an edge attaches when its end is not drawn), never model meaning.
import type { ProductEdge, ProductNode } from "./input.ts";
import type { BuildContext } from "./registry.ts";
import { run, walkNodes, type SceneCompartment, type SceneContent, type SceneEdge, type SceneNode, type ScenePort, type TextLine } from "./scene.ts";

/** Edge kinds that state ownership; the generic builder nests or lists instead of drawing them. */
export const MEMBERSHIP_EDGE_KINDS: ReadonlySet<string> = new Set(["containment", "noncomposite-membership"]);

export interface GenericOptions {
  /**
   * How many levels below the exposed roots are drawn as nested boxes. Deeper members are listed
   * in their owner's compartments. `Infinity` nests everything.
   */
  depth: number;
  /** Metaclasses drawn as ports on their owner's border instead of as boxes. */
  portMetaclasses?: ReadonlySet<string>;
  /** Draw annotating elements (documentation, comments) as boxes rather than skipping them. */
  annotations?: boolean;
}

const DEFAULT_PORTS: ReadonlySet<string> = new Set(["PortUsage"]);

const KEYWORDS: Record<string, string> = {
  ReferenceUsage: "ref",
  AttributeUsage: "attribute",
  AttributeDefinition: "attribute def",
  CalculationUsage: "calc",
  CalculationDefinition: "calc def",
  EnumerationUsage: "enum",
  EnumerationDefinition: "enum def",
  PerformActionUsage: "perform",
  AcceptActionUsage: "accept",
  SendActionUsage: "send",
  AssignmentActionUsage: "assign",
  ExhibitStateUsage: "exhibit",
  SatisfyRequirementUsage: "satisfy",
  IncludeUseCaseUsage: "include",
  AssertConstraintUsage: "assert constraint",
  BindingConnectorAsUsage: "binding",
  SuccessionAsUsage: "succession",
  AnalysisCaseUsage: "analysis",
  AnalysisCaseDefinition: "analysis def",
  VerificationCaseUsage: "verification",
  VerificationCaseDefinition: "verification def",
  Documentation: "doc",
  Comment: "comment",
  MetadataUsage: "metadata",
  MetadataDefinition: "metadata def",
  LibraryPackage: "library package",
};

/** The SysML keyword a node's metaclass is declared with (`PartDefinition` -> `part def`). */
export function keywordOf(metaclass: string): string {
  const known = KEYWORDS[metaclass];
  if (known) return known;
  const words = metaclass
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .toLowerCase()
    .split(" ");
  const last = words[words.length - 1];
  if (last === "usage") return words.slice(0, -1).join(" ");
  if (last === "definition") return [...words.slice(0, -1), "def"].join(" ");
  return words.join(" ");
}

/** The labels of a node's resolved types; unsettled typing is said in words, never guessed. */
export function typeLabels(node: ProductNode): string[] {
  switch (node.typing.status) {
    case "resolved":
    case "partial":
      return node.typing.types.map((type) => type.label);
    case "absent":
      return [];
    case "ambiguous":
      return ["(ambiguous type)"];
    default:
      return [`(${node.typing.status} type)`];
  }
}

/** `name : Type [m]`, the name line of a box. */
export function nameLine(node: ProductNode): TextLine {
  const types = typeLabels(node);
  const line: TextLine = [];
  if (node.name) line.push(run(node.name, "name"));
  if (types.length > 0) line.push(run(node.name ? " : " : ": ", "type"), run(types.join(", "), "type"));
  if (node.multiplicity) line.push(run(` ${node.multiplicity}`, "type"));
  if (line.length === 0) line.push(run(`(${keywordOf(node.metaclass)})`, "keyword"));
  return line;
}

/** `name : Type [m]` as a compartment line; `^` marks an inherited member (8.2.3.4). */
export function memberLine(node: ProductNode, inherited: boolean): TextLine {
  const types = typeLabels(node);
  const line: TextLine = [];
  if (inherited) line.push(run("^", "memberType"));
  if (node.direction) line.push(run(`${node.direction} `, "memberType"));
  line.push(run(node.name ?? keywordOf(node.metaclass), "member"));
  if (types.length > 0) line.push(run(" : ", "memberType"), run(types.join(", "), "memberType"));
  if (node.multiplicity) line.push(run(` ${node.multiplicity}`, "memberType"));
  return line;
}

/** The shape painter a notation role is drawn with by default. */
export function shapeForRole(node: ProductNode): string {
  switch (node.notationRole) {
    case "definition":
      return "definition";
    case "usage":
      return "usage";
    case "reference-usage":
      return "reference";
    case "namespace":
      return "package";
    case "annotation":
      return "note";
    case "unsupported":
      return "unsupported";
  }
}

export const nodeId = (index: number) => `n${index}`;
export const edgeId = (index: number) => `e${index}`;

/** The draft node for one product node, before any notation decorates it. */
export function draftNode(node: ProductNode, index: number): SceneNode {
  return {
    id: nodeId(index),
    shape: shapeForRole(node),
    header: [[run(`«${keywordOf(node.metaclass)}»`, "keyword")], nameLine(node)],
    compartments: [],
    children: [],
    ports: [],
    ref: { node: index },
  };
}

function portDirection(node: ProductNode): ScenePort["direction"] {
  const direction = node.direction ?? node.featureDirection;
  return direction === "in" || direction === "out" || direction === "inout" ? direction : undefined;
}

export function draftPort(node: ProductNode, index: number): ScenePort {
  const types = typeLabels(node);
  const label: TextLine = [run(node.name ?? "", "port")];
  if (types.length > 0) label.push(run(" : ", "portType"), run(`${node.conjugated ? "~" : ""}${types.join(", ")}`, "portType"));
  return {
    id: nodeId(index),
    shape: "port",
    direction: portDirection(node),
    conjugated: node.conjugated,
    label,
    ref: { node: index },
  };
}

/** The product edges that are drawn as edges rather than as nodes: their origin is a node of its own. */
export function edgeElementNodes(edges: readonly ProductEdge[]): Set<number> {
  const origins = new Set<number>();
  for (const edge of edges) {
    if (MEMBERSHIP_EDGE_KINDS.has(edge.kind)) continue;
    if (edge.origin !== edge.source && edge.origin !== edge.target) origins.add(edge.origin);
  }
  return origins;
}

/** Builds the generic content of the product in `context`. */
export function genericContent(context: BuildContext, options: GenericOptions): SceneContent {
  const { projection, registry } = context;
  const nodes = projection.nodes;
  const ports = options.portMetaclasses ?? DEFAULT_PORTS;
  const edgeElements = edgeElementNodes(projection.edges);
  const children = new Map<number, number[]>();
  nodes.forEach((node, index) => {
    if (node.owner === null) return;
    const list = children.get(node.owner) ?? [];
    list.push(index);
    children.set(node.owner, list);
  });

  /** Scene id each drawn product node got: a box or a port. */
  const drawn = new Map<number, string>();
  const isAnnotation = (node: ProductNode) => node.notationRole === "annotation" && !options.annotations;

  const decorate = (draft: SceneNode, index: number): SceneNode => {
    const notation = registry.element(nodes[index], context);
    return notation ? notation.decorate(draft, nodes[index], index, context) : draft;
  };

  const placement = (index: number) => registry.element(nodes[index], context)?.placement?.(nodes[index], index, context);

  /** The box of a product node. Members placed `beside` it are added to `siblings`, after it. */
  const box = (index: number, level: number, siblings: SceneNode[]): SceneNode => {
    const node = nodes[index];
    const draft = draftNode(node, index);
    drawn.set(index, draft.id);
    const nested = new Set<number>();
    const beside: SceneNode[] = [];
    for (const child of children.get(index) ?? []) {
      const childNode = nodes[child];
      if (edgeElements.has(child) || isAnnotation(childNode)) continue;
      if (placement(child) === "beside") {
        // A member that is also an exposed root is drawn once.
        if (!drawn.has(child)) box(child, level, beside);
        nested.add(child);
      } else if (ports.has(childNode.metaclass)) {
        draft.ports.push(draftPort(childNode, child));
        drawn.set(child, nodeId(child));
        nested.add(child);
      } else if (level < options.depth) {
        box(child, level + 1, draft.children);
        nested.add(child);
      }
    }
    draft.compartments = node.compartments
      .map((compartment): SceneCompartment => ({
        title: compartment.kind,
        lines: compartment.members
          // Relationship elements (connections, successions, transitions) are drawn as edges,
          // not listed as features.
          .filter((member) => !nested.has(member) && !edgeElements.has(member))
          .map((member) => memberLine(nodes[member], compartment.provenance === "inherited")),
      }))
      .filter((compartment) => compartment.lines.length > 0);
    const decorated = decorate(draft, index);
    siblings.push(decorated, ...beside);
    return decorated;
  };

  const roots = projection.exposedRoots.filter((root) => !isAnnotation(nodes[root]) || options.annotations);
  const sceneNodes: SceneNode[] = [];
  for (const root of roots) if (!drawn.has(root)) box(root, 0, sceneNodes);

  // An edge whose end is not drawn attaches to the nearest drawn owner of that end. When both
  // ends meet in one box the edge says nothing the box does not, so it is left out.
  const attach = (index: number): string | undefined => {
    let current: number | null = index;
    while (current !== null) {
      const id = drawn.get(current);
      if (id) return id;
      current = nodes[current]?.owner ?? null;
    }
    return undefined;
  };

  const sceneEdges: SceneEdge[] = [];
  projection.edges.forEach((edge, index) => {
    if (MEMBERSHIP_EDGE_KINDS.has(edge.kind)) return;
    const source = attach(edge.source);
    const target = attach(edge.target);
    if (!source || !target || source === target) return;
    const draft: SceneEdge = {
      id: edgeId(index),
      source,
      target,
      style: "relationship",
      labels: [],
      ref: { edge: index, node: edge.origin },
    };
    const notation = registry.edge(edge, context);
    const decorated = notation ? notation.decorate(draft, edge, index, context) : draft;
    if (decorated) sceneEdges.push(decorated);
  });

  return withoutBoxesDrawnAsEdges({ nodes: sceneNodes, edges: sceneEdges, layoutOptions: {}, notices: [] }, edgeElements);
}

/**
 * An exposed relationship element (a connection, a derivation) that is drawn as an edge is not
 * also drawn as a box, as for nested ones. Without a drawn edge it keeps its box.
 * `edgeElements` is `edgeElementNodes` of the product's edges.
 */
export function withoutBoxesDrawnAsEdges(content: SceneContent, edgeElements: ReadonlySet<number>): SceneContent {
  const drawnAsEdge = new Set(content.edges.map((edge) => edge.ref?.node).filter((origin) => origin !== undefined && edgeElements.has(origin)));
  const kept = content.nodes.filter((node) => node.ref?.node === undefined || !drawnAsEdge.has(node.ref.node));
  if (kept.length === content.nodes.length) return content;
  const removed = new Set(
    [...walkNodes(content.nodes.filter((node) => !kept.includes(node)))].flatMap((node) => [node.id, ...node.ports.map((port) => port.id)]),
  );
  return { ...content, nodes: kept, edges: content.edges.filter((edge) => !removed.has(edge.source) && !removed.has(edge.target)) };
}
