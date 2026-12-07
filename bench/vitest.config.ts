import { defineConfig } from "vitest/config";

// Benchmarks import the built bundle (`npm run build` first) by package name,
// and Node loads it directly. Run through Vitest's module runner instead, every
// cross-module reference becomes a getter call, which skews the timings.
export default defineConfig({
  test: {
    benchmark: { include: ["bench/**/*.bench.ts"] },
    server: { deps: { external: [/\/dist\//] } },
  },
});
