import { readFileSync } from "node:fs";
import path from "node:path";
import { diffExamples, fence, formatExample } from "./format.js";

export { copyableCode } from "./format.js";

const language = (file) => path.extname(file).slice(1);

/**
Includes code samples kept in their own files, so they can be linted,
type-checked and tested, in posts as fenced code blocks.

- `{% example "<file>", "<region>" %}` includes a whole file, or the code
  between `#region <name>` and `#endregion` comments.
- `{% exampleDiff "<from>", "<to>", "<region>" %}` shows a sample as a diff
  from an earlier one, like a code review.
*/
export default function examplesPlugin(
  eleventyConfig,
  { directory = "examples" } = {},
) {
  const read = (file, region) => {
    const filePath = path.join(directory, file);
    try {
      return formatExample(readFileSync(filePath, "utf8"), region);
    } catch (error) {
      throw new Error(`Can't include example ${filePath}: ${error.message}`, {
        cause: error,
      });
    }
  };

  eleventyConfig.addWatchTarget(directory);
  eleventyConfig.addShortcode("example", (file, region) =>
    fence(language(file), read(file, region)),
  );
  eleventyConfig.addShortcode("exampleDiff", (fromFile, toFile, region) =>
    fence(
      `diff-${language(toFile)}`,
      diffExamples(read(fromFile, region), read(toFile, region)),
    ),
  );
}
