import { nodeConfig } from "@pin/eslint-config/node";

export default [
  ...nodeConfig,
  {
    ignores: ["dist/**", "generated/**", "prisma.config.ts"],
  },
];
