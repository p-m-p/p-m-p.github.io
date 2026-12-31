---
name: post-diagram
description:
  How to build the SVG diagrams in this blog's posts. Use when adding, changing
  or restyling a diagram in _includes/diagrams/.
---

# Post diagrams

Diagrams are hand-written SVGs in `_includes/diagrams/`. A post includes one
inside a `<figure>`, so that it follows the site's theme:

```html
<figure>{% include "diagrams/<name>.svg" %}</figure>
```

Copy an existing diagram as a starting point.

- **Classes:** `diagram-accent` for the main part, `diagram-node` for the rest
  and `diagram-item` for parts inside another. Colours and text sizes come from
  `css/post.css`.
- **Fallbacks:** give each colour a light fallback in the SVG, for feed readers.
- **Gradients:** start their ids with the file's name, so that two diagrams on a
  page don't clash.
- **Size:** keep the `viewBox` 440 wide, so that text is readable on a phone.
- **Accessibility:** describe the diagram in `aria-label`.
- **No blank lines in the file:** they end the HTML block in Markdown.

Check the result in the light and dark themes, and at a phone's width.
