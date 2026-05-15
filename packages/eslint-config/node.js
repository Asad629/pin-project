import js from "@eslint/js";
import globals from "globals";
import { baseConfig } from "./base.js";

/**
 * Preset for Node apps (e.g., apps/server). Layers js.configs.recommended
 * (which Next.js apps don't need — eslint-config-next handles it) and adds
 * Node globals.
 *
 * Apps that use the typescript-eslint type-aware lint rules should add their
 * own `parserOptions.project` / `parserOptions.tsconfigRootDir` block — those
 * options must resolve relative to the consuming app's directory, which the
 * shared preset can't know.
 */
export const nodeConfig = [
  js.configs.recommended,
  ...baseConfig,
  {
    files: ["**/*.{ts,mts,cts}"],
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
  },
];
