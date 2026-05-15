import { nextConfig } from "@pin/eslint-config/next";
import { defineConfig, globalIgnores } from "eslint/config";

export default defineConfig([
  ...nextConfig,
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);
