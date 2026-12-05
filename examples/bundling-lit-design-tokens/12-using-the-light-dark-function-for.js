import fs from "node:fs/promises";

const light = await fs.readFile("dist/light/variables.css", "utf8");
const dark = await fs.readFile("dist/dark/variables.css", "utf8");

// Matches css properties like --theme-color-primary-background
const propertiesPattern = /(--[^:]+?):\s*([^;]+?);/g;
const lightDark = new Map();

// Collect all light tokens
for (const [, property, value] of light.matchAll(propertiesPattern)) {
  lightDark.set(property, value);
}

// Collect all dark tokens updating any existing light values
// that differ into the light-dark() syntax
for (const [, property, value] of dark.matchAll(propertiesPattern)) {
  if (!lightDark.has(property)) {
    lightDark.set(property, value);
  } else if (lightDark.get(property) !== value) {
    lightDark.set(property, `light-dark(${lightDark.get(property)}, ${value})`);
  }
}

// Create a new variables style sheet
const content = `:root {
${[...lightDark]
  .map(([property, value]) => `  ${property}: ${value};`)
  .join("\n")}
}`;
await fs.writeFile("dist/variables.css", content, "utf8");
