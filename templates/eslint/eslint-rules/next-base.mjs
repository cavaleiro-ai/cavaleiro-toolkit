// Shared official Next/TypeScript baseline for both toolkit profiles.
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import quality from "./index.cjs";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // These rule modules are CommonJS. Declaring the source type and the
    // Node globals keeps `require`/`module` from drawing no-undef noise under
    // the light profile, matching the advanced config.
    files: ["eslint-rules/**/*.cjs"],
    languageOptions: {
      sourceType: "commonjs",
      globals: { module: "readonly", require: "readonly" },
    },
    rules: { "@typescript-eslint/no-require-imports": "off" },
  },
  {
    files: ["**/*.{js,jsx,ts,tsx,mjs,cjs}"],
    plugins: { quality },
    rules: {
      "quality/max-lines": ["error", { max: 350 }],
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "coverage/**",
    "next-env.d.ts",
    ".agents/**",
    ".claude/**",
    ".codex/**",
    "graphify-out/**",
  ]),
]);
