// Messages between the fork's view panel (extension host) and its webview. Kept free of the
// `vscode` module so the webview bundle and its typecheck can share it.
import type { DiagramProduct } from "../generated/diagram-product/DiagramProduct";
import type { ViewSpecificationDocument } from "../generated/view-specification/ViewSpecificationDocument";

/** One entry of the webview's view list. */
export type ForkViewOption = { handle: string; label: string; group: string };

/** The renderer's input as the panel sends it: the shape `spec42 diagram --format view-input` writes. */
export type ForkViewInput = {
  product: DiagramProduct;
  specification: ViewSpecificationDocument | null;
  specificationError: string | null;
};

/** `spec42.views.theme`: follow the editor, or draw in one theme whatever the editor uses. */
export type ForkViewThemePreference = "auto" | "light" | "dark";

/** The reading direction a reader chose for a view; `null` keeps the view kind's own. */
export type ForkViewOrientation = "horizontal" | "vertical";

/** What the panel tells the webview. */
export type ForkViewHostMessage =
  | { type: "render"; views: ForkViewOption[]; selectedHandle: string; input: ForkViewInput; orientation: ForkViewOrientation | null }
  | { type: "status"; text: string; busy: boolean }
  | { type: "theme"; theme: ForkViewThemePreference };

/** What the webview asks of the panel. `node` is an index into the product's nodes. */
export type ForkViewWebviewMessage =
  | { type: "ready" }
  | { type: "select"; handle: string }
  | { type: "navigate"; node: number }
  | { type: "export"; svg: string; name: string }
  /** A Grid View's table as CSV or SVG, the rows and columns the reader sees. */
  | { type: "exportFile"; content: string; name: string; format: "csv" | "svg" }
  | { type: "setTheme"; theme: "light" | "dark" }
  | { type: "setOrientation"; handle: string; orientation: ForkViewOrientation }
  | { type: "error"; text: string };
