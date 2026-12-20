import { eleventyImageTransformPlugin } from "@11ty/eleventy-img";
import { feedPlugin } from "@11ty/eleventy-plugin-rss";
import syntaxHighlight from "@11ty/eleventy-plugin-syntaxhighlight";
import { existsSync } from "node:fs";
import { transform } from "lightningcss";
import { DateTime } from "luxon";
import markdownItAnchor from "markdown-it-anchor";
import codeExamples, {
  copyableCode,
} from "@parsonic/eleventy-plugin-code-examples";
import metadata from "./_data/metadata.js";

export default function eleventyConfig(eleventyConfig) {
  // Series parts that are left out of the build as drafts, keyed by series name
  // then part, so the series nav can list them as upcoming.
  const draftSeriesParts = new Map();

  eleventyConfig.addPlugin(eleventyImageTransformPlugin, {
    extensions: "html",
    formats: ["webp", "jpeg"],
    // Widths wider than an image's source are skipped. Post images fill the
    // content column, which is at most 960px wide
    widths: [480, 960, 1920],
    defaultAttributes: {
      loading: "lazy",
      decoding: "async",
      sizes: "(min-width: 1024px) 960px, 100vw",
    },
  });
  eleventyConfig.addPassthroughCopy("img");
  eleventyConfig.addPassthroughCopy(".nojekyll");
  eleventyConfig.addPassthroughCopy("robots.txt");
  // The site's web components, served from the site rather than a CDN
  eleventyConfig.addPassthroughCopy({
    "node_modules/@parsonic/all/min.js": "js/parsonic.js",
    "node_modules/@parsonic/all/min.js.map": "js/min.js.map",
  });

  // Minified, as the styles are inlined in every page. Scroll-driven animations
  // use the animation longhands, as lightningcss folds animation-timeline into
  // the animation shorthand, which browsers then ignore
  eleventyConfig.addBundle("css", {
    transforms: [
      (css) =>
        transform({
          filename: "bundle.css",
          code: Buffer.from(css),
          minify: true,
        }).code.toString(),
    ],
  });
  eleventyConfig.addWatchTarget("css");

  // Code samples live in /examples so they can be linted, type-checked and
  // tested. Lint directives stay out of posts
  eleventyConfig.addPlugin(codeExamples, {
    filter: (line) => !/^\s*(?:\/\/|\/\*)\s*eslint-/.test(line),
    context: 3,
  });

  // Live demos that posts load with `script:` in their front matter
  eleventyConfig.addPassthroughCopy({
    "examples/practical-web-component-reactivity-patterns/demo":
      "js/practical-web-component-reactivity-patterns",
  });

  // A post's social card, named after its slug, or the home page's until CI
  // has generated one
  eleventyConfig.addFilter("socialCard", (slug) =>
    existsSync(`img/socialcard/${slug}.jpg`) ? `${slug}.jpg` : "home.jpg",
  );

  eleventyConfig.addFilter("htmlDateString", (dateObject) => {
    return DateTime.fromJSDate(dateObject, { zone: "utc" }).toFormat(
      "yyyy-LL-dd",
    );
  });

  // JSON-LD for search engines: the site and its author on the home page, an
  // article on posts
  eleventyConfig.addFilter(
    "structuredData",
    ({ page, title, description, image, isPost, tags = [] }, site) => {
      const person = {
        "@type": "Person",
        name: site.title,
        url: `${site.url}/`,
        jobTitle: site.jobTitle,
        sameAs: [site.github, site.linkedIn, site.bluesky],
      };
      const url = site.url + page.url;
      let data = { "@type": "WebPage", url, name: title, description };
      if (page.url === "/") {
        data = {
          "@graph": [
            { "@type": "WebSite", url: `${site.url}/`, name: site.title },
            { ...person, description, image: `${site.url}/img/headshot.jpeg` },
          ],
        };
      } else if (isPost) {
        data = {
          "@type": "BlogPosting",
          headline: title,
          description,
          url,
          mainEntityOfPage: url,
          image,
          datePublished: DateTime.fromJSDate(page.date, {
            zone: "utc",
          }).toISODate(),
          keywords:
            tags.filter((tag) => tag !== "posts").join(", ") || undefined,
          author: person,
        };
      }
      // Keep a closing script tag in a value from ending the script early
      return JSON.stringify({
        "@context": "https://schema.org",
        ...data,
      }).replaceAll("<", String.raw`\u003c`);
    },
  );

  // 66873 as 66.9k
  eleventyConfig.addFilter("compactNumber", (value) =>
    new Intl.NumberFormat("en-GB", {
      notation: "compact",
      maximumFractionDigits: 1,
    })
      .format(value)
      .toLowerCase(),
  );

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

  // Lists posts newest first with each series as one entry, where its latest
  // part would be, so a series doesn't crowd out other posts
  eleventyConfig.addFilter("groupSeries", (posts) => {
    const entries = [];
    const seriesEntries = new Map();
    for (const post of posts.toReversed()) {
      const name = post.data?.series?.name;
      if (!name) {
        entries.push({ post });
      } else if (seriesEntries.has(name)) {
        seriesEntries.get(name).parts.push(post);
      } else {
        const entry = { series: name, post, parts: [post] };
        seriesEntries.set(name, entry);
        entries.push(entry);
      }
    }
    for (const entry of seriesEntries.values()) {
      entry.parts.sort((a, b) => a.data.series.part - b.data.series.part);
    }
    return entries;
  });

  // A post's topics, without the tag every post has
  eleventyConfig.addFilter("topics", (tags = []) =>
    tags.filter((tag) => !["posts", "all"].includes(tag)),
  );

  // Topics with their post counts, most written about first
  eleventyConfig.addCollection("topics", (collectionApi) => {
    const counts = new Map();
    for (const post of collectionApi.getFilteredByTag("posts")) {
      for (const tag of post.data.tags) {
        if (!["posts", "all"].includes(tag)) {
          counts.set(tag, (counts.get(tag) ?? 0) + 1);
        }
      }
    }
    return [...counts]
      .map(([name, count]) => ({ name, count }))
      .toSorted((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  });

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
      title: metadata.title,
      subtitle: metadata.description,
      base: `${metadata.url}/`,
      author: {
        name: "Phil Parsons",
      },
    },
  });

  eleventyConfig.addPlugin(syntaxHighlight);
  eleventyConfig.amendLibrary("md", (mdLibrary) => {
    // Section headings link to themselves, so a link to a section can be copied
    mdLibrary.use(markdownItAnchor, {
      level: [2, 3],
      slugify: eleventyConfig.getFilter("slugify"),
      tabIndex: false,
      permalink: markdownItAnchor.permalink.headerLink({
        class: "heading-link",
        safariReaderFix: true,
      }),
    });

    const defaultRender = mdLibrary.renderer.rules.fence;

    mdLibrary.renderer.rules.fence = function fence(...arguments_) {
      let html = defaultRender(...arguments_);

      // Copy a diff as the new code, without removed lines or +/- markers
      const [tokens, index] = arguments_;
      const { content, info } = tokens[index];
      const textAttribute = info.startsWith("diff-")
        ? ` data-text="${mdLibrary.utils.escapeHtml(copyableCode(content, info))}"`
        : "";

      html = `<copy-to-clipboard${textAttribute}>${html.trim()}</copy-to-clipboard>\n`;

      return html;
    };
  });
}
