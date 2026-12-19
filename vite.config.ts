import { defineConfig } from "vite-plus";

export default defineConfig({
  lint: {
    plugins: ["oxc", "typescript", "unicorn", "import"],
    categories: {
      correctness: "error",
    },
    env: {
      builtin: true,
    },
    ignorePatterns: [
      "_site/**",
      // Show two alternative imports of the same name, so they can't parse
      "examples/typescript-package-entry-points/02-*.ts",
      "examples/typescript-package-entry-points/03-*.js",
    ],
    overrides: [
      {
        files: [
          ".eleventy.js",
          "_data/**/*.js",
          "blog/**/*.11tydata.js",
          "scripts/**/*.js",
        ],
        env: { node: true },
      },
      {
        // Post code samples, which import packages that aren't installed here
        files: ["examples/**/*.{js,jsx,ts,tsx}"],
        env: { browser: true },
        rules: {
          "no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
        },
      },
    ],
  },
  fmt: {
    printWidth: 80,
    proseWrap: "always",
    bracketSameLine: true,
    sortPackageJson: false,
    ignorePatterns: ["_site/**"],
    overrides: [
      {
        files: ["examples/**/*.html"],
        options: { htmlWhitespaceSensitivity: "ignore" },
      },
    ],
  },
});
