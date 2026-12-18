#!/usr/bin/env node
// Bundles the fork's view webview (view-renderer, elkjs, opentype.js) and copies its stylesheet,
// fonts (IBM Plex, SIL Open Font License) and the bundled libraries' licenses into
// media/fork-view/.
const esbuild = require("esbuild");
const fs = require("fs");
const path = require("path");

const vscodeDir = path.join(__dirname, "..");
const rendererDir = path.join(vscodeDir, "view-renderer");
const outDir = path.join(vscodeDir, "media", "fork-view");
const fontsDir = path.join(outDir, "fonts");
const FONT_PACKAGES = {
  "ibm-plex-sans": ["ibm-plex-sans-latin-400-normal", "ibm-plex-sans-latin-500-normal", "ibm-plex-sans-latin-600-normal"],
  "ibm-plex-mono": ["ibm-plex-mono-latin-400-normal"],
};

async function build() {
  if (!fs.existsSync(path.join(rendererDir, "node_modules"))) {
    throw new Error("view-renderer dependencies are missing; run `npm ci` in vscode/view-renderer first.");
  }
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(fontsDir, { recursive: true });
  fs.mkdirSync(path.join(outDir, "licenses"));
  await esbuild.build({
    entryPoints: [path.join(vscodeDir, "src", "forkView", "forkViewWebview.ts")],
    outfile: path.join(outDir, "fork-view.js"),
    bundle: true,
    platform: "browser",
    format: "iife",
    target: "es2022",
    minify: true,
    legalComments: "eof",
    nodePaths: [path.join(rendererDir, "node_modules")],
    logLevel: "info",
  });
  fs.copyFileSync(path.join(vscodeDir, "src", "forkView", "forkView.css"), path.join(outDir, "fork-view.css"));
  for (const [pkg, stems] of Object.entries(FONT_PACKAGES)) {
    const root = path.join(rendererDir, "node_modules", "@fontsource", pkg);
    for (const stem of stems) {
      for (const extension of ["woff", "woff2"]) {
        fs.copyFileSync(path.join(root, "files", `${stem}.${extension}`), path.join(fontsDir, `${stem}.${extension}`));
      }
    }
    fs.copyFileSync(path.join(root, "LICENSE"), path.join(outDir, "licenses", `${pkg}-LICENSE`));
  }
  const licenses = path.join(outDir, "licenses");
  // elkjs is EPL-2.0 OR GPL-3.0-or-later; its source is https://github.com/kieler/elkjs.
  fs.copyFileSync(path.join(rendererDir, "node_modules", "elkjs", "LICENSE.md"), path.join(licenses, "elkjs-LICENSE.md"));
  fs.copyFileSync(path.join(rendererDir, "node_modules", "opentype.js", "LICENSE"), path.join(licenses, "opentype.js-LICENSE"));
  console.log(`Fork view webview written to ${path.relative(vscodeDir, outDir)}`);
}

build().catch((error) => {
  console.error("Fork view webview build failed:", error);
  process.exit(1);
});
