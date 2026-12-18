// The fork's view panel: the canonical diagram product of one view and its specification,
// drawn by `view-renderer` (ELK layout, the fork's SVG and design tokens) inside a webview.
//
// The extension host only asks the server: `spec42/diagramPresentation` for the catalog and
// the product, `spec42/viewSpecification` for what the view exposes, filters and renders. The
// webview lays the view out and paints it, so the host stays free while ELK runs.
import * as vscode from "vscode";
import type { LspClientHandles } from "../activation/lspClient";
import { ANALYSIS_STATUS_CHANGED_METHOD } from "../generated/editor-status";
import {
  DIAGRAM_PRESENTATION_METHOD,
  type DiagramPresentationParams,
  type DiagramPresentationResult,
  type DiagramSelection,
  type DiagramViewChoice,
} from "../generated/diagram-presentation";
import type { DiagramProduct } from "../generated/diagram-product/DiagramProduct";
import type { ViewSpecificationParams } from "../generated/view-specification/ViewSpecificationParams";
import type { ViewSpecificationResult } from "../generated/view-specification/ViewSpecificationResult";
import { VIEW_SPECIFICATION_METHOD } from "../generated/view-specification/schemaVersion";
import type { ForkViewHostMessage, ForkViewOption, ForkViewWebviewMessage } from "./forkViewProtocol";

const PANEL_TYPE = "spec42.forkView";
const MODEL_GLOB = "**/*.{sysml,kerml}";

function isModelDocument(document: vscode.TextDocument | undefined): document is vscode.TextDocument {
  return !!document && (document.languageId === "sysml" || document.languageId === "kerml");
}

function optionOf(view: DiagramViewChoice): ForkViewOption {
  const kind = view.kind.replace(/-/g, " ");
  return { handle: view.handle, label: view.name, group: view.namespace ? `${view.namespace} · ${kind}` : kind };
}

/** Where a product node is declared, for navigation; `undefined` when the product names no source. */
export function productNodeSource(product: DiagramProduct, node: number): { uri: string; range: [number, number, number, number] } | undefined {
  const entry = product.projection.nodes[node];
  const source = entry ? product.sources[entry.source] : undefined;
  const document = source ? product.documents[source.document] : undefined;
  return source && document ? { uri: document.uri, range: source.range } : undefined;
}

class ForkViewPanel implements vscode.Disposable {
  private readonly disposables: vscode.Disposable[] = [];
  private selection: DiagramSelection | null = null;
  private views: DiagramViewChoice[] = [];
  private product: DiagramProduct | undefined;
  private ticket = 0;
  private refreshTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(
    private readonly panel: vscode.WebviewPanel,
    private readonly extensionUri: vscode.Uri,
    private readonly handles: LspClientHandles,
    private readonly onDispose: () => void,
  ) {
    panel.webview.html = this.html();
    this.disposables.push(
      panel.onDidDispose(() => this.dispose()),
      panel.webview.onDidReceiveMessage((message: ForkViewWebviewMessage) => void this.receive(message)),
      handles.client.onNotification(ANALYSIS_STATUS_CHANGED_METHOD, () => this.scheduleRefresh()),
    );
  }

  reveal(): void {
    this.panel.reveal(vscode.ViewColumn.Beside);
  }

  dispose(): void {
    if (this.refreshTimer) clearTimeout(this.refreshTimer);
    this.disposables.splice(0).forEach((disposable) => disposable.dispose());
    this.onDispose();
  }

  private scheduleRefresh(): void {
    if (this.refreshTimer) clearTimeout(this.refreshTimer);
    this.refreshTimer = setTimeout(() => void this.refresh(), 150);
  }

  private post(message: ForkViewHostMessage): void {
    void this.panel.webview.postMessage(message);
  }

  private async receive(message: ForkViewWebviewMessage): Promise<void> {
    switch (message.type) {
      case "ready":
        return this.refresh();
      case "select": {
        const view = this.views.find((candidate) => candidate.handle === message.handle);
        if (!view) return;
        this.selection = { kind: view.kind, reference: view.reference };
        return this.refresh();
      }
      case "navigate":
        return this.navigate(message.node);
      case "export":
        return this.exportSvg(message.svg, message.name);
      case "error":
        void vscode.window.showErrorMessage(`Spec42 view: ${message.text}`);
        return;
    }
  }

  private async anchorUri(): Promise<string | undefined> {
    const active = vscode.window.activeTextEditor?.document;
    if (isModelDocument(active)) return active.uri.toString();
    const open = vscode.workspace.textDocuments.find(isModelDocument);
    if (open) return open.uri.toString();
    const found = await vscode.workspace.findFiles(MODEL_GLOB, "**/node_modules/**", 1);
    return found[0]?.toString();
  }

  private async refresh(): Promise<void> {
    const ticket = ++this.ticket;
    const current = () => ticket === this.ticket;
    try {
      await this.handles.clientReadyPromise;
      const projectUri = await this.anchorUri();
      if (!current()) return;
      if (!projectUri) return this.post({ type: "status", text: "This workspace has no SysML files.", busy: false });
      this.post({ type: "status", text: "Updating view…", busy: true });
      const active = vscode.window.activeTextEditor?.document;
      const params: DiagramPresentationParams = {
        projectUri,
        selection: this.selection,
        preferredDocumentUri: isModelDocument(active) ? active.uri.toString() : null,
        expanded: [],
        knownProduct: null,
      };
      const result = await this.handles.client.sendRequest<DiagramPresentationResult>(DIAGRAM_PRESENTATION_METHOD, params);
      if (!current()) return;
      switch (result.state) {
        case "updating":
        case "unchanged":
          return; // The analysis wake asks again.
        case "superseded":
          return this.scheduleRefresh();
        case "failed":
        case "unavailable":
          return this.post({ type: "status", text: result.message, busy: false });
        case "cancelled":
          return this.post({ type: "status", text: "Analysis cancelled.", busy: false });
        case "empty":
          this.views = [];
          return this.post({ type: "status", text: "The model declares no views Spec42 can draw.", busy: false });
        case "ready": {
          const selected = result.views.find((view) => view.handle === result.selectedHandle);
          const product = JSON.parse(result.productJson) as DiagramProduct;
          if (!selected || product.modelDigest !== result.modelDigest) throw new Error("The diagram presentation response is incoherent.");
          const specification = await this.handles.client.sendRequest<ViewSpecificationResult>(VIEW_SPECIFICATION_METHOD, {
            modelUri: selected.source.uri,
            handle: result.selectedHandle,
            expectedModelDigest: result.modelDigest,
          } satisfies ViewSpecificationParams);
          if (!current()) return;
          if (specification.modelDigest !== result.modelDigest) return this.scheduleRefresh();
          this.views = result.views;
          this.selection = result.selection;
          this.product = product;
          this.panel.title = `View: ${selected.name}`;
          return this.post({
            type: "render",
            views: result.views.map(optionOf),
            selectedHandle: result.selectedHandle,
            input: { product, specification: specification.specification, specificationError: specification.error },
          });
        }
      }
    } catch (error) {
      if (current()) this.post({ type: "status", text: error instanceof Error ? error.message : String(error), busy: false });
    }
  }

  private async navigate(node: number): Promise<void> {
    const source = this.product ? productNodeSource(this.product, node) : undefined;
    if (!source) return;
    const [startLine, startCharacter, endLine, endCharacter] = source.range;
    const document = await vscode.workspace.openTextDocument(vscode.Uri.parse(source.uri));
    const range = new vscode.Range(startLine, startCharacter, endLine, endCharacter);
    await vscode.window.showTextDocument(document, { viewColumn: vscode.ViewColumn.One, selection: range, preserveFocus: false });
  }

  private async exportSvg(svg: string, name: string): Promise<void> {
    const folder = vscode.workspace.workspaceFolders?.[0]?.uri;
    const file = await vscode.window.showSaveDialog({
      defaultUri: folder ? vscode.Uri.joinPath(folder, `${name}.svg`) : undefined,
      filters: { SVG: ["svg"] },
    });
    if (!file) return;
    await vscode.workspace.fs.writeFile(file, new TextEncoder().encode(svg));
    void vscode.window.showInformationMessage(`Saved ${vscode.workspace.asRelativePath(file)}.`);
  }

  private html(): string {
    const webview = this.panel.webview;
    const media = vscode.Uri.joinPath(this.extensionUri, "media", "fork-view");
    const script = webview.asWebviewUri(vscode.Uri.joinPath(media, "fork-view.js"));
    const style = webview.asWebviewUri(vscode.Uri.joinPath(media, "fork-view.css"));
    const fonts = webview.asWebviewUri(vscode.Uri.joinPath(media, "fonts"));
    const nonce = Array.from({ length: 4 }, () => Math.random().toString(36).slice(2)).join("");
    const csp = [
      "default-src 'none'",
      `img-src ${webview.cspSource} data:`,
      `font-src ${webview.cspSource} data:`,
      `style-src ${webview.cspSource} 'unsafe-inline'`,
      `connect-src ${webview.cspSource}`,
      `script-src 'nonce-${nonce}'`,
    ].join("; ");
    return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<link rel="stylesheet" href="${style}">
<title>View</title></head>
<body data-fonts="${fonts}">
<header class="fv-toolbar">
  <select id="fv-views" aria-label="View"></select>
  <span class="fv-spacer"></span>
  <button id="fv-fit" title="Fit to window">Fit</button>
  <button id="fv-actual" title="Actual size">1:1</button>
  <button id="fv-export" title="Export SVG with embedded fonts">Export SVG</button>
</header>
<div id="fv-status" class="fv-status" role="status"></div>
<main id="fv-canvas" class="fv-canvas" tabindex="0"><div id="fv-stage" class="fv-stage"></div></main>
<script nonce="${nonce}" src="${script}"></script></body></html>`;
  }
}

/** Registers `spec42.forkView.open`: one panel, revealed again when it is already open. */
export function registerForkView(context: vscode.ExtensionContext, handles: LspClientHandles): void {
  let current: ForkViewPanel | undefined;
  context.subscriptions.push(
    vscode.commands.registerCommand("spec42.forkView.open", () => {
      if (current) return current.reveal();
      const panel = vscode.window.createWebviewPanel(PANEL_TYPE, "View", vscode.ViewColumn.Beside, {
        enableScripts: true,
        retainContextWhenHidden: true,
        localResourceRoots: [vscode.Uri.joinPath(context.extensionUri, "media", "fork-view")],
      });
      current = new ForkViewPanel(panel, context.extensionUri, handles, () => (current = undefined));
    }),
    { dispose: () => current?.dispose() },
  );
}
