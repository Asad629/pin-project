import { nodeConfig } from "@pin/eslint-config/node";
import globals from "globals";

export default [
  ...nodeConfig,
  {
    files: ["**/*.test.ts", "**/*.spec.ts", "tests/**/*.ts"],
    languageOptions: {
      globals: { ...globals.jest },
    },
  },
  {
    ignores: ["dist/**", "node_modules/**"],
  },
];
