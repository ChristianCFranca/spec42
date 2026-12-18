// Font loading for Node (CLI and tests): the WOFF files measure, the WOFF2 files embed.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { FONT_FILES, FONT_KEYS, fontFaceRules, type FontKey } from "./text.ts";
import type { Tokens } from "./tokens.ts";

const require = createRequire(import.meta.url);

function fontPath(key: FontKey, extension: "woff" | "woff2"): string {
  const [pkg, stem] = FONT_FILES[key];
  const root = path.dirname(require.resolve(`@fontsource/${pkg}/package.json`));
  return path.join(root, "files", `${stem}.${extension}`);
}

export function loadFontBuffers(): Record<FontKey, ArrayBuffer> {
  return Object.fromEntries(
    FONT_KEYS.map((key) => {
      const buffer = readFileSync(fontPath(key, "woff"));
      return [key, buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength)];
    }),
  ) as Record<FontKey, ArrayBuffer>;
}

/** `@font-face` rules with the fonts inlined, for a self-contained SVG. */
export function fontFaceCss(tokens: Tokens): string {
  return fontFaceRules(tokens, (key) => `data:font/woff2;base64,${readFileSync(fontPath(key, "woff2")).toString("base64")}`);
}
