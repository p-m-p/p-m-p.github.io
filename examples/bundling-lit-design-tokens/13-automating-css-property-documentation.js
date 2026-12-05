import { cssPropertiesPlugin } from "@lime-soda/cem-plugin-css-properties";
import tokens from "./design-tokens.js";

// custom-elements-manifest.config.js
export default {
  globs: ["src/components/**/*.js"],
  outdir: "dist",
  litelement: true,
  plugins: [cssPropertiesPlugin(tokens, { prefix: "my" })],
};
