// Renders a view input (`spec42 diagram <model> --view <name> --format view-input`) to SVG.
//   node src/cli.ts <view-input.json> [--theme light|dark] [--orientation horizontal|vertical] [--embed-fonts] [--csv] [-o out.svg]
// A Grid View is a table: it is written as an SVG of the table, or with --csv as CSV.
import { readFileSync, writeFileSync } from "node:fs";
import { buildGrid, createMeasurer, createDefaultRegistry, gridToCsv, gridToSvg, parseViewInput, renderView, TOKENS, type ThemeName } from "./index.ts";
import { fontFaceCss, loadFontBuffers } from "./fonts-node.ts";

const args = process.argv.slice(2);
const option = (name: string) => {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : undefined;
};
const file = args.find((arg, index) => !arg.startsWith("-") && !["--theme", "--orientation", "-o"].includes(args[index - 1] ?? ""));
if (!file) {
  console.error("usage: node src/cli.ts <view-input.json> [--theme light|dark] [--orientation horizontal|vertical] [--embed-fonts] [--csv] [-o out.svg]");
  process.exit(2);
}
const theme = (option("--theme") ?? "light") as ThemeName;
if (theme !== "light" && theme !== "dark") {
  console.error(`unknown theme ${theme}`);
  process.exit(2);
}
const orientation = option("--orientation");
if (orientation !== undefined && orientation !== "horizontal" && orientation !== "vertical") {
  console.error(`unknown orientation ${orientation}`);
  process.exit(2);
}
const input = parseViewInput(JSON.parse(readFileSync(file, "utf8")));
const output = option("-o");
const write = (text: string) => (output ? writeFileSync(output, text) : process.stdout.write(text));
if (input.product.projection.kind === "grid-view") {
  const grid = buildGrid(input);
  write(args.includes("--csv")
    ? gridToCsv(grid)
    : gridToSvg(grid, { measure: createMeasurer(TOKENS, loadFontBuffers()), theme, fontFaceCss: args.includes("--embed-fonts") ? fontFaceCss(TOKENS) : undefined }));
  process.exit(0);
}
const result = await renderView(input, {
  registry: createDefaultRegistry(),
  measure: createMeasurer(TOKENS, loadFontBuffers()),
  theme,
  orientation,
  fontFaceCss: args.includes("--embed-fonts") ? fontFaceCss(TOKENS) : undefined,
});
write(result.svg);
