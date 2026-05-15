import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    resolve: {
      tsconfigPaths: true,
    },
    test: {
      testTimeout: 30000,
      include: ["src/**/*.test.ts"],
      exclude: ["node_modules", "dist"],
      setupFiles: ["./src/utils/testing/helpers/setup.ts"],
      env: {
        ...env,
        NODE_ENV: "test",
        STREAM_API_KEY: "fake_key",
        STREAM_API_SECRET: "fake_secret_12345",
        DOTENV_CONFIG_QUIET: "true",
      },
      pool: "forks",
      fileParallelism: false,
      execArgv: ["--no-deprecation"],
      globals: true,
      environment: "node",
      coverage: {
        provider: "v8",
        reporter: ["text", "json", "html"],
        include: ["src/**/*.ts"],
        exclude: ["node_modules", "src/**/*.test.ts", "src/@types"],
      },
    },
  };
});
