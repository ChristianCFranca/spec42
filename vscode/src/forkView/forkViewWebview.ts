// The fork's view webview: lays out and paints the view input the panel sends, with the
// renderer's own fonts and design tokens. Bundled by scripts/build-fork-view-webview.js and
// typechecked with the renderer (vscode/view-renderer/tsconfig.json).
import {
  createDefaultRegistry,
  createMeasurer,
  fontFaceRules,
  FONT_FILES,
  FONT_KEYS,
  paintScene,
  parseViewInput,
  renderView,
  TOKENS,
  type FontKey,
  type RenderResult,
  type TextMeasurer,
  type ThemeName,
} from "../../view-renderer/src/index.ts";
import type { ForkViewHostMessage, ForkViewOption, ForkViewWebviewMessage } from "./forkViewProtocol";

declare function acquireVsCodeApi(): { postMessage(message: ForkViewWebviewMessage): void };

const vscode = acquireVsCodeApi();
const registry = createDefaultRegistry();
const fontBase = document.body.dataset.fonts ?? "";
const fontUrl = (key: FontKey, extension: "woff" | "woff2") => `${fontBase}/${FONT_FILES[key][1]}.${extension}`;

const select = document.getElementById("fv-views") as HTMLSelectElement;
const status = document.getElementById("fv-status") as HTMLDivElement;
const canvas = document.getElementById("fv-canvas") as HTMLElement;
const stage = document.getElementById("fv-stage") as HTMLDivElement;

let measurer: Promise<TextMeasurer> | undefined;
/** The drawn view and the measurer it was laid out with; a theme change repaints it. */
let rendered: { result: RenderResult; measure: TextMeasurer } | undefined;
let viewName = "view";
let generation = 0;
const view = { scale: 1, x: 0, y: 0 };

/** The editor's theme decides the drawing's: the body classes VS Code sets on the webview. */
function editorTheme(): ThemeName {
  const classes = document.body.classList;
  return classes.contains("vscode-dark") || classes.contains("vscode-high-contrast") && !classes.contains("vscode-high-contrast-light")
    ? "dark"
    : "light";
}

async function fontBuffer(key: FontKey, extension: "woff" | "woff2"): Promise<ArrayBuffer> {
  const response = await fetch(fontUrl(key, extension));
  if (!response.ok) throw new Error(`Font ${FONT_FILES[key][1]} did not load (${response.status}).`);
  return response.arrayBuffer();
}

function loadMeasurer(): Promise<TextMeasurer> {
  measurer ??= Promise.all(FONT_KEYS.map(async (key) => [key, await fontBuffer(key, "woff")] as const))
    .then((entries) => createMeasurer(TOKENS, Object.fromEntries(entries) as Record<FontKey, ArrayBuffer>));
  return measurer;
}

function installFontFaces(): void {
  const style = document.createElement("style");
  style.textContent = fontFaceRules(TOKENS, (key) => fontUrl(key, "woff2"));
  document.head.appendChild(style);
}

function showStatus(text: string, busy: boolean): void {
  status.textContent = text;
  status.hidden = text.length === 0;
  status.classList.toggle("fv-busy", busy);
}

function fillViews(views: ForkViewOption[], selected: string): void {
  select.replaceChildren();
  const groups = new Map<string, HTMLOptGroupElement>();
  for (const option of views) {
    let group = groups.get(option.group);
    if (!group) {
      group = document.createElement("optgroup");
      group.label = option.group;
      groups.set(option.group, group);
      select.appendChild(group);
    }
    const element = new Option(option.label, option.handle, false, option.handle === selected);
    group.appendChild(element);
  }
}

function applyTransform(): void {
  stage.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.scale})`;
}

function fit(): void {
  if (!rendered) return;
  const { width, height } = rendered.result.layout;
  const bounds = canvas.getBoundingClientRect();
  const scale = Math.min(1, (bounds.width - 24) / width, (bounds.height - 24) / height);
  view.scale = Math.max(0.05, scale);
  view.x = Math.max(12, (bounds.width - width * view.scale) / 2);
  view.y = 12;
  applyTransform();
}

function paint(): void {
  if (!rendered) return;
  const { result, measure } = rendered;
  stage.innerHTML = paintScene(result.scene, result.layout, { registry, measure, theme: editorTheme() });
}

async function render(message: Extract<ForkViewHostMessage, { type: "render" }>): Promise<void> {
  const ticket = ++generation;
  fillViews(message.views, message.selectedHandle);
  viewName = message.views.find((option) => option.handle === message.selectedHandle)?.label ?? "view";
  try {
    const input = parseViewInput(message.input);
    const measure = await loadMeasurer();
    const result = await renderView(input, { registry, measure, theme: editorTheme() });
    if (ticket !== generation) return;
    const first = !rendered;
    rendered = { result, measure };
    stage.innerHTML = result.svg;
    showStatus("", false);
    if (first) fit();
  } catch (error) {
    const text = error instanceof Error ? error.message : String(error);
    showStatus(text, false);
    vscode.postMessage({ type: "error", text });
  }
}

async function exportSvg(): Promise<void> {
  if (!rendered) return;
  const { result, measure } = rendered;
  const embedded = await Promise.all(FONT_KEYS.map(async (key) => {
    const bytes = new Uint8Array(await fontBuffer(key, "woff2"));
    let binary = "";
    for (let index = 0; index < bytes.length; index += 0x8000) binary += String.fromCharCode(...bytes.subarray(index, index + 0x8000));
    return [key, `data:font/woff2;base64,${btoa(binary)}`] as const;
  }));
  const urls = Object.fromEntries(embedded) as Record<FontKey, string>;
  const svg = paintScene(result.scene, result.layout, {
    registry,
    measure,
    theme: editorTheme(),
    fontFaceCss: fontFaceRules(TOKENS, (key) => urls[key]),
  });
  vscode.postMessage({ type: "export", svg, name: viewName.replace(/[^\w.-]+/g, "_") });
}

// A click on a drawn element opens its declaration.
stage.addEventListener("click", (event) => {
  const node = (event.target as Element).closest("[data-node]");
  const index = node ? Number(node.getAttribute("data-node")) : NaN;
  if (Number.isInteger(index)) vscode.postMessage({ type: "navigate", node: index });
});

// Wheel zooms around the pointer; dragging the background pans.
canvas.addEventListener("wheel", (event) => {
  event.preventDefault();
  const bounds = canvas.getBoundingClientRect();
  const px = event.clientX - bounds.left;
  const py = event.clientY - bounds.top;
  const factor = Math.exp(-event.deltaY * 0.0015);
  const scale = Math.min(8, Math.max(0.05, view.scale * factor));
  view.x = px - ((px - view.x) * scale) / view.scale;
  view.y = py - ((py - view.y) * scale) / view.scale;
  view.scale = scale;
  applyTransform();
}, { passive: false });

let drag: { x: number; y: number } | undefined;
canvas.addEventListener("pointerdown", (event) => {
  if ((event.target as Element).closest("[data-node]")) return;
  drag = { x: event.clientX - view.x, y: event.clientY - view.y };
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener("pointermove", (event) => {
  if (!drag) return;
  view.x = event.clientX - drag.x;
  view.y = event.clientY - drag.y;
  applyTransform();
});
canvas.addEventListener("pointerup", () => (drag = undefined));

select.addEventListener("change", () => vscode.postMessage({ type: "select", handle: select.value }));
document.getElementById("fv-fit")?.addEventListener("click", fit);
document.getElementById("fv-actual")?.addEventListener("click", () => {
  view.scale = 1;
  applyTransform();
});
document.getElementById("fv-export")?.addEventListener("click", () => void exportSvg());

// The editor theme changes the body classes; repaint without a new layout.
new MutationObserver(paint).observe(document.body, { attributes: true, attributeFilter: ["class"] });

window.addEventListener("message", (event: MessageEvent<ForkViewHostMessage>) => {
  const message = event.data;
  if (message.type === "render") void render(message);
  else showStatus(message.text, message.busy);
});

installFontFaces();
showStatus("Loading view…", true);
vscode.postMessage({ type: "ready" });
