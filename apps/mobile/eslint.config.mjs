import { mobileConfig } from "@pin/eslint-config/mobile";
import { defineConfig, globalIgnores } from "eslint/config";

export default defineConfig([
  ...mobileConfig,
  globalIgnores([
    ".expo/**",
    ".turbo/**",
    "android/**",
    "assets/**",
    "ios/**",
    "node_modules/**",
  ]),
]);
