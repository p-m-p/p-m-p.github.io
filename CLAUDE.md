# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with
code in this repository.

## Development Commands

- `pnpm run dev` - Start development server with live reload
- `pnpm run build` - Build the site for production (runs clean first)
- `pnpm run clean` - Remove the `_site` directory
- `pnpm run format` - Format code with Oxfmt, through Vite+ (`vp fmt`)
- `pnpm run lint` - Lint JavaScript and TypeScript with Oxlint, through Vite+
  (`vp lint`)
- `pnpm run lint:fix` - Lint and auto-fix JavaScript files
- `pnpm test` - Type-check and test the code examples in `/examples`
- `vale --no-global --minAlertLevel=error blog` - Check prose with the
  repository's Vale config only, as CI does. CI fails on errors only
- `pnpm run generate:social-cards` - Generate social cards for all posts that
  don't already have one
- `pnpm run generate:social-card` - Generate a social card for a single post
  (pass slug as argument)

## Architecture

This is an Eleventy (11ty) static site generator blog built with:

- **Content**: Markdown blog posts in `/blog/` directory
- **Templates**: Nunjucks templates in `/_includes/layouts/`
- **Data**: Global data files in `/_data/` with Zod schema validation
- **Assets**: CSS in `/css/`, images in `/img/`
- **Scripts**: Node tooling in `/scripts/` (social card generation, project
  stats)
- **Examples**: Code samples for posts in `/examples/`, a folder per post or
  series. Posts include them with `{% example "<folder>/<file>", "<region>" %}`,
  where the optional region is the code between `#region <name>` and
  `#endregion` comments. Samples are complete files, with any code the post
  doesn't show outside the region, and a region can be split into segments that
  share a name. `{% exampleDiff "<from>", "<to>", "<region>" %}` shows a sample
  as a diff from an earlier one, for code that builds on a previous sample. Live
  demos that a post loads with `script:` in its front matter live in a `demo`
  folder, which `.eleventy.js` copies to `/js/<post-slug>/`. Oxlint lints the
  JavaScript and TypeScript samples and Oxfmt formats them all. Folders with a
  `package.json` are pnpm workspace packages that `pnpm test` type-checks and
  tests
- **Output**: Generated site in `/_site/` directory

### Key Files

- `.eleventy.js` - Main Eleventy configuration with plugins and filters
- `vite.config.ts` - Vite+ config, with the Oxlint (`lint`) and Oxfmt (`fmt`)
  settings
- `_data/eleventyDataSchema.js` - Zod validation for frontmatter data
- `blog/blog.11tydata.js` - Directory data for blog posts (sets layout and tags)

### Content Structure

- Blog posts use `layouts/post.njk` layout and are tagged as "posts"
- Posts support `draft: true` frontmatter (excluded from builds)
- A post's social card is `/img/socialcard/<slug>.jpg`, which CI generates and
  commits for published posts that don't have one. Pages without a card use
  `home.jpg`
- Image optimization is automatic via eleventy-img plugin
- Syntax highlighting with copy-to-clipboard functionality

### Plugins Used

- `@11ty/eleventy-img` - Image optimization
- `@11ty/eleventy-plugin-rss` - RSS/Atom feed generation
- `@11ty/eleventy-plugin-syntaxhighlight` - Code syntax highlighting
- `@parsonic/eleventy-plugin-code-examples` - The `example` and `exampleDiff`
  shortcodes, with a filter that hides lint directives

## Package Manager

This project uses `pnpm` as specified in the packageManager field.
