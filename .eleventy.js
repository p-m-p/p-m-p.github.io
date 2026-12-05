import { eleventyImageTransformPlugin } from "@11ty/eleventy-img";
import { feedPlugin } from "@11ty/eleventy-plugin-rss";
import syntaxHighlight from "@11ty/eleventy-plugin-syntaxhighlight";
import { readFileSync } from "node:fs";
import path from "node:path";
import { DateTime } from "luxon";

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
  eleventyConfig.addShortcode("example", (file, region) => {
    let lines = readFileSync(path.join("examples", file), "utf8").split("\n");
    if (region) {
      // A region can be split into segments that share a name, so code the
      // post doesn't show can sit between them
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
    // Drop region markers and lint comments, then the shared indentation
    lines = lines.filter(
      (line) =>
        !regionMarker(line) && !/^\s*(?:\/\/|\/\*)\s*eslint-/.test(line),
    );
    const indent = Math.min(
      ...lines.filter((line) => line.trim()).map((line) => line.search(/\S/)),
    );
    const code = lines
      .map((line) => line.slice(indent))
      .join("\n")
      .replaceAll(/^\s*\n|\s+$/g, "");
    return `\`\`\`${path.extname(file).slice(1)}\n${code}\n\`\`\``;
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

      html = `<copy-to-clipboard>${html.trim()}</copy-to-clipboard>\n`;

      return html;
    };
  });
}
