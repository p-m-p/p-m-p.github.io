// generateExports.js
import { copyFile, readFile, writeFile } from "fs/promises";
import { join } from "path";
import { glob } from "glob"; // npm install -D glob

// Assumes the script is in the project root and the TypeScript
// files have been compiled into a directory named dist
const root = import.meta.dirname;
const dist = join(root, "dist");

// Read package.json from the project root
const packageJson = JSON.parse(
  await readFile(join(root, "package.json"), "utf8"),
);

// Extend any manually added named exports
const exports = { ...packageJson.exports };

// Search for all index files in src directory and add
// named exports for the generated types and imports
for (const index of await glob("src/**/index.ts")) {
  const exportPath = index.replace(/^src(.*?)\/[^/]+$/, ".$1");

  exports[exportPath] = {
    types: `${exportPath}/index.d.ts`,
    import: `${exportPath}/index.js`,
  };
}

// Write the published package.json into the dist directory
await writeFile(
  join(dist, "package.json"),
  JSON.stringify(
    {
      ...packageJson,
      exports,
    },
    null,
    2,
  ),
  "utf8",
);

// Copy other files required in the published package
for (const file of ["README.md", "LICENCE"]) {
  await copyFile(join(root, file), join(dist, file));
}
