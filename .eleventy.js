import { eleventyImageTransformPlugin } from "@11ty/eleventy-img";
import { feedPlugin } from "@11ty/eleventy-plugin-rss";
import syntaxHighlight from "@11ty/eleventy-plugin-syntaxhighlight";
import { readFileSync } from "node:fs";
import path from "node:path";
import { diffArrays } from "diff";
import { DateTime } from "luxon";

const pathComment = /^\/\/ [\w./-]+\.\w+$/;
// Lines match when only their indentation changed, unless they're just
// punctuation, like a closing brace, which could belong to any block
const isSameLine = (a, b) => a === b || (a.trim() === b.trim() && /\w/.test(a));
const language = (file) => path.extname(file).slice(1);

// Reads a sample, or a region of it, without region markers, lint comments
// or shared indentation
function readExample(file, region) {
  let lines = readFileSync(path.join("examples", file), "utf8").split("\n");
  if (region) {
    // A region can be split into segments that share a name, so code the post
    // doesn't show can sit between them
    let isInRegion = false;
    lines = lines.filter((line) => {
      const marker = regionMarker(line);
      if (marker?.[1] === "region" && marker[2] === region) isInRegion = true;
      if (marker?.[1] === "endregion") isInRegion = false;
      return isInRegion;
    });
    if (lines.length === 0) {
      throw new Error(`No region "${region}" in examples/${file}`);
    }
  }
  lines = lines.filter(
    (line) => !regionMarker(line) && !/^\s*(?:\/\/|\/\*)\s*eslint-/.test(line),
  );
  const indent = Math.min(
    ...lines.filter((line) => line.trim()).map((line) => line.search(/\S/)),
  );
  return lines
    .map((line) => line.slice(indent))
    .join("\n")
    .replaceAll(/^\s*\n|\s+$/g, "");
}

// Matches `// #region name`, `/* #region name */` and `<!-- #region name -->`
const regionMarker = (line) =>
  line.match(
    /^\s*(?:\/\/|\/\*|<!--)\s*#(region|endregion)\b\s*(.*?)\s*(?:\*\/|-->)?$/,
  );

export default function eleventyConfig(eleventyConfig) {
  // Series parts that are left out of the build as drafts, keyed by series name
  // then part, so the series nav can list them as upcoming.
  const draftSeriesParts = new Map();

  eleventyConfig.addPlugin(eleventyImageTransformPlugin, {
    extensions: "html",
    formats: ["webp", "jpeg"],
    // widths: ["auto"],
    defaultAttributes: {
      loading: "lazy",
      decoding: "async",
    },
  });
  eleventyConfig.addPassthroughCopy("img");
  eleventyConfig.addPassthroughCopy(".nojekyll");

  eleventyConfig.addBundle("css");
  eleventyConfig.addWatchTarget("css");

  // Code examples live in /examples so they can be linted, type-checked and
  // tested. Posts include a whole file, or a region between `#region <name>`
  // and `#endregion` comments, as a fenced code block.
  eleventyConfig.addWatchTarget("examples");
  eleventyConfig.addShortcode(
    "example",
    (file, region) =>
      `\`\`\`${language(file)}\n${readExample(file, region)}\n\`\`\``,
  );

  // Shows how a sample changed from an earlier one, like a code review
  eleventyConfig.addShortcode("exampleDiff", (fromFile, toFile, region) => {
    let from = readExample(fromFile, region).split("\n");
    let to = readExample(toFile, region).split("\n");
    // Keep the new file's path comment rather than showing it as a change
    let header = [];
    if (pathComment.test(to[0])) {
      header = [` ${to[0]}`];
      to = to.slice(1);
      if (pathComment.test(from[0])) from = from.slice(1);
    }
    const lines = diffArrays(from, to, { comparator: isSameLine }).flatMap(
      ({ added, removed, value }) =>
        value.map((line) => (added ? "+" : removed ? "-" : " ") + line),
    );
    return `\`\`\`diff-${language(toFile)}\n${[...header, ...lines].join("\n")}\n\`\`\``;
  });

  eleventyConfig.addPassthroughCopy("js");
  eleventyConfig.addWatchTarget("js");

  eleventyConfig.addFilter("htmlDateString", (dateObject) => {
    return DateTime.fromJSDate(dateObject, { zone: "utc" }).toFormat(
      "yyyy-LL-dd",
    );
  });

  eleventyConfig.addFilter("urlencode", (value) => {
    return encodeURIComponent(value);
  });

  eleventyConfig.addFilter(
    "readableDate",
    (dateObject, format = "dd LLLL yyyy", zone = "utc") => {
      // Formatting tokens for Luxon: https://moment.github.io/luxon/#/formatting?id=table-of-tokens
      return DateTime.fromJSDate(dateObject, { zone }).toFormat(format);
    },
  );

  eleventyConfig.addFilter("head", (array, n) => {
    if (!Array.isArray(array) || array.length === 0) {
      return [];
    }
    return n < 0 ? array.slice(n) : array.slice(0, n);
  });

  eleventyConfig.addFilter("seriesPosts", (allPosts, seriesName) => {
    const parts = allPosts
      .filter((post) => post.data?.series?.name === seriesName)
      .toSorted((a, b) => a.data.series.part - b.data.series.part);

    const duplicate = parts.find(
      (post, index) =>
        index > 0 &&
        post.data.series.part === parts[index - 1].data.series.part,
    );
    if (duplicate) {
      throw new Error(
        `Series "${seriesName}" has more than one post marked as part ${duplicate.data.series.part}`,
      );
    }

    return parts;
  });

  eleventyConfig.addFilter("seriesOutline", (seriesPosts, seriesName) => {
    const published = seriesPosts.map((post) => ({
      part: post.data.series.part,
      title: post.data.title,
      url: post.url,
    }));
    const publishedParts = new Set(published.map(({ part }) => part));
    const upcoming = [...(draftSeriesParts.get(seriesName)?.values() ?? [])]
      .filter(({ part }) => !publishedParts.has(part))
      .map(({ part, title }) => ({ part, title }));

    return [...published, ...upcoming].toSorted((a, b) => a.part - b.part);
  });

  eleventyConfig.addFilter("nextInSeries", (seriesPosts, currentUrl) => {
    const index = seriesPosts.findIndex((post) => post.url === currentUrl);
    return index === -1 ? undefined : seriesPosts[index + 1];
  });

  eleventyConfig.addFilter(
    "relatedPosts",
    (allPosts, currentUrl, currentTags = [], count = 1, excludeSeries) => {
      const filteredTags = new Set(
        currentTags.filter((tag) => tag !== "posts"),
      );
      return allPosts
        .filter((post) => post.url !== currentUrl)
        .filter(
          (post) => !excludeSeries || post.data?.series?.name !== excludeSeries,
        )
        .map((post) => {
          const postTags = ((post.data || {}).tags || []).filter(
            (tag) => tag !== "posts",
          );
          const matchCount = postTags.filter((tag) =>
            filteredTags.has(tag),
          ).length;
          return { post, matchCount };
        })
        .filter(({ matchCount }) => matchCount > 0)
        .toSorted((a, b) => b.matchCount - a.matchCount)
        .slice(0, count)
        .map(({ post }) => post);
    },
  );

  eleventyConfig.addPreprocessor("drafts", "*", (data) => {
    if (!data.draft || process.env.ELEVENTY_RUN_MODE !== "build") {
      return;
    }
    if (data.series) {
      const { name, part } = data.series;
      if (!draftSeriesParts.has(name)) {
        draftSeriesParts.set(name, new Map());
      }
      draftSeriesParts.get(name).set(part, { part, title: data.title });
    }
    return false;
  });

  eleventyConfig.addPassthroughCopy("./pretty-atom-feed.xsl");
  eleventyConfig.addPlugin(feedPlugin, {
    type: "atom",
    outputPath: "/feed/feed.xml",
    stylesheet: "/pretty-atom-feed.xsl",
    collection: {
      name: "posts",
      limit: 10,
    },
    metadata: {
      language: "en",
      title: "Phil Parsons",
      subtitle: "Web developer and bike enthusiast from London, UK",
      base: "https://philparsons.co.uk/",
      author: {
        name: "Phil Parsons",
      },
    },
  });

  eleventyConfig.addPlugin(syntaxHighlight);
  eleventyConfig.amendLibrary("md", (mdLibrary) => {
    const defaultRender = mdLibrary.renderer.rules.fence;

    mdLibrary.renderer.rules.fence = function fence(...arguments_) {
      let html = defaultRender(...arguments_);

      // Copy a diff as the new code, without removed lines or +/- markers
      const [tokens, index] = arguments_;
      const { content, info } = tokens[index];
      const text = info.startsWith("diff-")
        ? content
            .split("\n")
            .filter((line) => !line.startsWith("-"))
            .map((line) => line.slice(1))
            .join("\n")
            .trim()
        : undefined;
      const textAttribute = text
        ? ` data-text="${mdLibrary.utils.escapeHtml(text)}"`
        : "";

      html = `<copy-to-clipboard${textAttribute}>${html.trim()}</copy-to-clipboard>\n`;

      return html;
    };
  });
}
