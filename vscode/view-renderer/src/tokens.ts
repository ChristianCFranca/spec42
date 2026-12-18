// The design tokens, typed from the JSON that owns them.
import tokensJson from "./tokens.json" with { type: "json" };

export type Tokens = typeof tokensJson;
export type ThemeName = keyof Tokens["themes"];
export type ThemeTokens = Tokens["themes"]["light"];
export type TextRole = keyof Tokens["text"];
export type TextStyle = Tokens["text"][TextRole];
/** A section of a theme that colours text by role: `definition`, `usage`, `compartment`... */
export type Palette = Partial<Record<string, string>>;

export const TOKENS: Tokens = tokensJson;
export const THEMES: readonly ThemeName[] = ["light", "dark"];

export function themeTokens(tokens: Tokens, theme: ThemeName): ThemeTokens {
  return tokens.themes[theme];
}
