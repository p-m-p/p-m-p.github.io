# philparsons.co.uk

The source for [philparsons.co.uk](https://philparsons.co.uk), where I write
about web components, front-end architecture and performance.

It's a static site built with [Eleventy](https://www.11ty.dev/). Posts are
Markdown, templates are Nunjucks, and the CSS is hand-written and inlined into
each page. The interactive parts, such as the theme switch and the copy buttons,
are web components from [@parsonic](https://github.com/p-m-p/parsonic).

## What's here

| Folder       | What's in it                                               |
| ------------ | ---------------------------------------------------------- |
| `blog/`      | The posts                                                  |
| `examples/`  | The code from the posts, with a folder per post or series  |
| `_includes/` | Page layouts and shared templates                          |
| `_data/`     | Site details, open source projects and front matter checks |
| `css/`       | Styles                                                     |
| `img/`       | Images, post diagrams and social cards                     |
| `docs/`      | Excalidraw sources for the diagrams, and plans for posts   |
| `scripts/`   | Social card generation and GitHub project stats            |
| `styles/`    | Rules and vocabulary for the prose checks                  |

## Code in the posts

The code samples aren't typed into the posts. They're files in `examples/`,
which a post includes in full, in part, or as a diff from an earlier sample:

```liquid
{% example "stop-using-test-ids/01-false-positives-from-test-id.js" %}
```

That way they're linted and formatted like any other code. The samples for the
[micro-frontends series](https://philparsons.co.uk/blog/ports-and-adapters-for-micro-frontends/)
go further, as a package with its own types and tests, so the code in those
posts is the code that was tested. The shortcodes come from
[@parsonic/eleventy-plugin-code-examples](https://www.npmjs.com/package/@parsonic/eleventy-plugin-code-examples).

## Running it locally

You'll need Node.js and [pnpm](https://pnpm.io/).

```sh
pnpm install
pnpm run dev
```

The site is then at <http://localhost:8080>, with any draft posts included.

## Publishing

A push to `main` runs the example tests, checks the prose with
[Vale](https://vale.sh/), generates a social card for any new post, then builds
the site and deploys it to GitHub Pages.
