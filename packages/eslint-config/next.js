import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier";
import { baseConfig } from "./base.js";

/**
 * Preset for Next.js apps (e.g., apps/web, apps/tenant-mgmt). Includes the
 * official eslint-config-next core-web-vitals + typescript presets, layered
 * with our base config and Prettier compatibility shim.
 */
export const nextConfig = [
  ...nextVitals,
  ...nextTs,
  ...baseConfig,
  prettier,
  {
    // TypeScript already catches undefined variables via the compiler;
    // ESLint's no-undef misfires on browser globals (React, HeadersInit, etc.)
    // and is widely disabled for TS-first projects.
    rules: {
      "no-undef": "off",
    },
  },
];
