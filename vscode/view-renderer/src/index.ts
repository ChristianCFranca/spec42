// Public surface of the view renderer.
export { parseViewInput, nodeSource, ViewInputError, type ViewInput, type ViewKind } from "./input.ts";
export { createDefaultRegistry } from "./modules.ts";
export { Registry } from "./registry.ts";
export type * from "./registry.ts";
export type * from "./scene.ts";
export type * from "./geometry.ts";
export { orientationOf, type Orientation } from "./orientation.ts";
export { buildScene, paintScene, renderView, type RenderOptions, type RenderResult } from "./render.ts";
export { createMeasurer, fontFaceRules, FONT_FILES, FONT_KEYS, type FontKey, type TextMeasurer } from "./text.ts";
export { TOKENS, THEMES, type ThemeName, type Tokens } from "./tokens.ts";
