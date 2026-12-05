// #region config
import StyleDictionary from "style-dictionary";

const sd = new StyleDictionary({
  source: ["definitions/**/*.json", "theme/**/*.json", "components/**/*.json"],
  platforms: {
    css: {
      transformGroup: "css",
      buildPath: `dist/`,
      files: [
        {
          destination: "variables.css",
          format: "css/variables",
          options: {
            outputReferences: true,
          },
          // Filter out the components using the token file path
          filter: (token) => !token.filePath.includes("components"),
        },
      ],
    },
  },
});
// #endregion

await sd.buildAllPlatforms();
