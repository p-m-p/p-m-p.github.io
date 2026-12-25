# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with
code in this repository.

## Development Commands

- `pnpm run dev` - Start development server with live reload, on port 8080. It
  shows drafts, and serves from `_site`
- `pnpm run build` - Build the site for production, without drafts. It deletes
  `_site` first, which breaks a running dev server. To check a build, use
  `pnpm exec eleventy --output=<temporary directory>` instead
- `pnpm run clean` - Remove the `_site` directory
- `pnpm run format` - Format code with Oxfmt, through Vite+ (`vp fmt`)
- `pnpm run lint` - Lint JavaScript and TypeScript with Oxlint, through Vite+
  (`vp lint`)
- `pnpm run lint:fix` - Lint and auto-fix JavaScript files
- `pnpm test` - Type-check and test the code examples in `/examples`
- `vale --no-global --minAlertLevel=error blog` - Check prose with the
  repository's Vale config only, as CI does. CI fails on errors only
- `pnpm run generate:social-cards` - Regenerate the social cards for the home
  page and every post, including ones that already have a card
- `pnpm run generate:social-card <slug>` - Generate the social card for one
  post, and regenerate the home page's. CI does this for new posts, so there's
  no need to when publishing

## Architecture

This is an Eleventy (11ty) static site generator blog built with:

- **Content**: Markdown blog posts in `/blog/` directory
- **Templates**: Nunjucks templates in `/_includes/layouts/`
- **Data**: Global data files in `/_data/` with Zod schema validation
- **Assets**: CSS in `/css/`, images in `/img/`
- **Scripts**: Node tooling in `/scripts/` (social card generation, project
  stats)
- **Diagrams**: Post diagrams are hand-written SVGs in `/_includes/diagrams/`,
  which a post includes inside a `<figure>` with
  `{% include "diagrams/<name>.svg" %}`, so they follow the theme. Copy an
  existing one as a starting point. Shapes use the `diagram-accent` class for
  the main part, `diagram-node` for the rest and `diagram-item` for parts inside
  another, with gradients whose ids start with the file's name. Colours and text
  sizes come from `css/post.css`, and each colour has a light fallback in the
  SVG for feed readers. Keep the `viewBox` 440 wide so that text is readable on
  a phone, describe the diagram in `aria-label`, and don't leave blank lines in
  the file, as they end the HTML block in Markdown.
- **Docs**: Post designs in `/docs/superpowers/`
- **Examples**: Code samples for posts in `/examples/`, a folder per post or
  series. Posts include them with `{% example "<folder>/<file>", "<region>" %}`,
  where the optional region is the code between `#region <name>` and
  `#endregion` comments. Samples are complete files, with any code the post
  doesn't show outside the region, and a region can be split into segments that
  share a name. `{% exampleDiff "<from>", "<to>", "<region>" %}` shows a sample
  as a diff from an earlier one, for code that builds on a previous sample. Live
  demos that a post loads with `script:` in its front matter live in a `demo`
  folder. Each one needs a passthrough copy to `/js/<post-slug>/` in
  `.eleventy.js`. Oxlint lints the JavaScript and TypeScript samples and Oxfmt
  formats them all. Folders with a `package.json` are pnpm workspace packages
  that `pnpm test` type-checks and tests
- **Output**: Generated site in `/_site/` directory

### Key Files

- `.eleventy.js` - Main Eleventy configuration with plugins and filters
- `vite.config.ts` - Vite+ config, with the Oxlint (`lint`) and Oxfmt (`fmt`)
  settings
- `_data/eleventyDataSchema.js` - Zod validation for the `draft` and `series`
  front matter
- `.eleventyignore` - Files Eleventy shouldn't build as pages. Any Markdown file
  outside `docs` and `examples` that isn't a page needs adding
- `.vale.ini` - Vale config. Words Vale should accept go in
  `styles/config/vocabularies/Blog/accept.txt`
- `blog/blog.11tydata.js` - Directory data for blog posts (sets layout and tags)

### Content Structure

- Blog posts use `layouts/post.njk` layout and are tagged as "posts"
- Posts support `draft: true` front matter, which leaves them out of production
  builds. The dev server still shows them
- A post's `date` doesn't delay it: a post without `draft: true` is published by
  the next push to `main`, even with a future date
- Posts in a series set `series.name` and `series.part` in their front matter.
  The series navigation lists draft parts as coming soon
- A post's social card is `/img/socialcard/<slug>.jpg`, named after its file.
  Pages without a card use `home.jpg`. CI only generates missing cards, so
  changing the title of a published post means regenerating its card
- Image optimization is automatic via eleventy-img plugin
- Syntax highlighting with copy-to-clipboard functionality

### Prose Checks

- Vale checks posts with its own rules and write-good's. Only errors fail CI,
  such as a spelling that isn't in the vocabulary. The write-good warnings are
  suggestions
- Turn a rule off for a passage with `<!-- vale write-good.Passive = NO -->`,
  and back on afterwards with `YES`

### Writing Style

- Don't use "I'll" in posts, such as "I'll build", "I'll use" or "I'll cover".
  Say what the post or example does instead: "This post covers…", "The example
  is…"

### Plugins Used

- `@11ty/eleventy-img` - Image optimization
- `@11ty/eleventy-plugin-rss` - RSS/Atom feed generation
- `@11ty/eleventy-plugin-syntaxhighlight` - Code syntax highlighting
- `@parsonic/eleventy-plugin-code-examples` - The `example` and `exampleDiff`
  shortcodes, with a filter that hides lint directives

## GitHub Actions

- **CI** (`build.yml`) runs on every push to `main`, and publishes the site. It
  tests the examples, checks the prose, generates missing social cards, then
  builds the site and deploys it to the `gh-pages` branch. A failing test or
  prose error stops the deploy. It doesn't lint or check formatting, so run
  those before pushing
- **Social cards** are committed back to `main` by that workflow, with
  `[skip ci]` in the message. Pull after publishing a post
- **PR** (`pr.yml`) runs on pull requests to `main`: tests, lint, prose and a
  build, with no deploy
- **Update GitHub Projects Data** (`update-projects.yml`) runs daily, and
  commits new star and fork counts to `_data/projects.js`

Renovate opens the dependency update pull requests.

## Package Manager

This project uses `pnpm` as specified in the packageManager field.
