// The «view» frame: a rounded rectangle with a tab naming the view, and the specification lines
// under the tab. Warnings get a tinted band so a partial drawing never looks complete.
import type { PlacedScene } from "../geometry.ts";
import type { PaintContext } from "../registry.ts";
import type { SceneFrame } from "../scene.ts";
import type { Palette } from "../tokens.ts";
import { attrs, baselineOf, n, textLine } from "./svg.ts";

export function paintFrame(frame: SceneFrame, placed: PlacedScene, context: PaintContext): string {
  const s = context.tokens.space;
  const theme = context.theme.frame;
  const box = placed.frame;
  const r = context.tokens.radius.frame;
  const tabWidth = context.measure.lineWidth(frame.title) + 2 * s.frameTabPadX + 8;
  const tabH = s.frameTabH;
  const palette = { frame: theme.text, frameStrong: theme.strong, frameCode: theme.code, frameMuted: theme.muted } as Palette;
  const parts = [
    `<rect ${attrs({ x: box.x, y: box.y, width: box.width, height: box.height, rx: r, fill: "none", stroke: theme.stroke, "stroke-width": context.tokens.stroke.frame })}/>`,
    `<path ${attrs({
      d: `M${n(box.x + r)},${n(box.y)} H${n(box.x + tabWidth)} V${n(box.y + tabH - 8)} L${n(box.x + tabWidth - 8)},${n(box.y + tabH)} H${n(box.x)} V${n(box.y + r)} Q${n(box.x)},${n(box.y)} ${n(box.x + r)},${n(box.y)} Z`,
      fill: theme.tabFill,
      stroke: theme.stroke,
      "stroke-width": context.tokens.stroke.frame,
    })}/>`,
    textLine(frame.title, box.x + s.frameTabPadX, baselineOf(frame.title, box.y + (tabH - context.measure.lineHeightOf(frame.title)) / 2, context), context, palette),
  ];
  let y = box.y + tabH + s.frameSpecPadY;
  for (const line of frame.specification) {
    parts.push(textLine(line, box.x + s.frameTabPadX, baselineOf(line, y, context), context, palette));
    y += context.measure.lineHeightOf(line);
  }
  if (frame.warnings.length > 0) {
    const height = frame.warnings.reduce((sum, line) => sum + context.measure.lineHeightOf(line), 0);
    parts.push(`<rect ${attrs({ x: box.x + s.frameTabPadX / 2, y, width: box.width - s.frameTabPadX, height, rx: 3, fill: theme.warningFill })}/>`);
    const warning = { ...palette, frameMuted: theme.warning, frameCode: theme.warning } as Palette;
    for (const line of frame.warnings) {
      parts.push(textLine(line, box.x + s.frameTabPadX, baselineOf(line, y, context), context, warning));
      y += context.measure.lineHeightOf(line);
    }
  }
  return `<g class="vr-frame">${parts.join("")}</g>`;
}
