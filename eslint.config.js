import js from "@eslint/js";
import importPlugin from "eslint-plugin-import";
import unicornPlugin from "eslint-plugin-unicorn";
import prettierConfig from "eslint-config-prettier";
import globals from "globals";
import tseslint from "typescript-eslint";

export default [
  {
    ignores: [
      "_site/**",
      "node_modules/**",
      // Shows two alternative imports of the same name, so it can't parse
      "examples/typescript-package-entry-points/03-*.js",
    ],
  },

  js.configs.recommended,

  {
    plugins: {
      import: importPlugin,
    },
    rules: {
      ...importPlugin.configs.recommended.rules,
      // Resolves through package exports, which the node resolver doesn't read
      "import/no-unresolved": ["error", { ignore: ["^typescript-eslint$"] }],
    },
    settings: {
      "import/resolver": {
        node: {
          extensions: [".js", ".mjs"],
        },
      },
    },
  },

  {
    plugins: {
      unicorn: unicornPlugin,
    },
    rules: {
      ...unicornPlugin.configs.recommended.rules,
      // Disable some opinionated rules that might not fit all projects
      "unicorn/prevent-abbreviations": "off",
      "unicorn/filename-case": "off",
    },
  },

  {
    files: [
      ".eleventy.js",
      "_data/**/*.js",
      "blog/**/*.11tydata.js",
      "scripts/**/*.js",
    ],
    languageOptions: {
      globals: {
        ...globals.node,
      },
      ecmaVersion: "latest",
      sourceType: "module",
    },
  },

  {
    files: ["js/**/*.js"],
    languageOptions: {
      globals: {
        ...globals.browser,
      },
      ecmaVersion: "latest",
      sourceType: "module",
    },
  },

  {
    // Post code samples, which import packages that aren't installed here
    files: ["examples/**/*.{js,jsx}"],
    languageOptions: {
      globals: {
        ...globals.browser,
      },
      ecmaVersion: "latest",
      sourceType: "module",
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
    },
    rules: {
      "import/no-unresolved": "off",
      // Samples keep module state in plain variables to stay short
      "unicorn/no-top-level-assignment-in-function": "off",
    },
  },

  // TypeScript samples, including the tested micro-frontends package
  ...tseslint.configs.recommended.map((config) => ({
    ...config,
    files: ["examples/**/*.{ts,tsx}"],
  })),

  {
    files: ["examples/**/*.{ts,tsx}"],
    languageOptions: {
      globals: {
        ...globals.browser,
      },
    },
    rules: {
      "import/no-unresolved": "off",
      // TypeScript checks named imports, and this rule can't read Lit's
      "import/named": "off",
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_" },
      ],
      // Allows augmenting React's JSX namespace
      "@typescript-eslint/no-namespace": ["error", { allowDeclarations: true }],
      "unicorn/no-top-level-assignment-in-function": "off",
      // Inline selectors and callbacks read better next to their use
      "unicorn/consistent-function-scoping": "off",
    },
  },

  prettierConfig,
];
