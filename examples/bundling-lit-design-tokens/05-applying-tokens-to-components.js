import StyleDictionary from "style-dictionary";
import { propertyFormatNames, transforms } from "style-dictionary/enums";
import { formattedVariables } from "style-dictionary/utils";

StyleDictionary.registerFormat({
  name: "javascript/litCSS",
  format: ({ dictionary, options }) => {
    return [
      `import { css } from 'lit';`,
      // Generate all properties for the host element
      `export const hostProperties = css\`:host {\n${formattedVariables({
        format: propertyFormatNames.css,
        dictionary,
        outputReferences: true,
        usesDtcg: true,
      })}\n}\`;`,
      // Export js/CSS variable references for each property
      dictionary.allTokens.map((token) => {
        // Remove the component name from the JS variable for cleaner exports
        const [, ...path] = token.path;
        const nameCamel = StyleDictionary.hooks.transforms[
          transforms.nameCamel
        ].transform({ ...token, path }, options);
        const nameKebab = StyleDictionary.hooks.transforms[
          transforms.nameKebab
        ].transform(token, options);

        return `export const ${nameCamel} = css\`var(--${nameKebab})\`;`;
      }),
    ].join("\n\n");
  },
});
