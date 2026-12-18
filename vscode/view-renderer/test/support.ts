import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createMeasurer, parseViewInput, TOKENS, type ViewInput } from "../src/index.ts";
import { loadFontBuffers } from "../src/fonts-node.ts";

const here = path.dirname(fileURLToPath(import.meta.url));
export const FIXTURE_DIR = path.join(here, "fixtures");
export const GOLDEN_DIR = path.join(here, "goldens");

export function fixture(name: string): ViewInput {
  return parseViewInput(JSON.parse(readFileSync(path.join(FIXTURE_DIR, `${name}.view-input.json`), "utf8")));
}

export function fixtureNames(): string[] {
  return readdirSync(FIXTURE_DIR)
    .filter((file) => file.endsWith(".view-input.json"))
    .map((file) => file.replace(/\.view-input\.json$/, ""))
    .sort();
}

export const measurer = createMeasurer(TOKENS, loadFontBuffers());
