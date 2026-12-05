---
title: Bundling design tokens for Lit web components
description:
  Building a design token pipeline that keeps component styles isolated and
  supports light-dark colour schemes requires balancing automation with
  developer experience. This post demonstrates a Style Dictionary approach that
  exports JavaScript tokens for Lit elements that maintains CSS as the source of
  truth for styling.
tags:
  - posts
  - web components
  - design tokens
  - lit
  - css
date: 2025-09-21
social_card: bundling-lit-design-tokens.jpg
---

## Pipeline structure and requirements

The [Style Dictionary][style-dictionary] build transforms styles from design
tokens in [JSON format][dtcg] through to code for use in [Lit][lit] web
components. The library comes with built in formats to generate tokens for
different platforms but there doesn't yet seem to be a standard approach for
combining light and dark colour schemes into a single set of tokens that use the
[`light-dark`][light-dark] CSS function.

It's possible to create a system that automates the build process to use this
modern CSS feature thanks to the flexible API that Style Dictionary provides.
Here's one approach that combines CSS and JavaScript to provide CSS tokens for
use in Lit components.

Consider the following requirements:

- Isolation of CSS custom properties in the element module and not in a root
  style sheet
- Styles exist only in CSS and don't require JavaScript to apply customisation
- Light and dark mode support via the `light-dark` CSS function
- Properties work in Lit `css` template literals without the need for
  `unsafeCSS`
- Fast feedback loop with failed builds for any token changes not carried
  through to code
- Integration with TypeScript tooling and IDEs to provide autocompletion
- Documentation of element CSS properties in the custom element manifest

## Design token architecture

For this example the design tokens fall into [three tiers][three-tier-tokens].
The first two tiers contain primitive and semantic tokens, while the third tier
contains component tokens. The build process bundles the first two layers into a
root CSS file for inclusion in the app root and bundles component tokens
separately for their respective component modules.

Here's a basic example showing how the three token tiers work together to apply
a background colour to a button. In most cases the light and dark variants of a
token exist in the theme tier but they may also appear in components.

{% example "bundling-lit-design-tokens/01-design-token-architecture.json" %}

Building these tokens with Style Dictionary using the default format for CSS
variables using output references, the generated output looks like this:

{% example "bundling-lit-design-tokens/02-design-token-architecture.css" %}

## Isolating component tokens

Isolating the component tokens means they only get bundled or loaded when using
that component within an app. While tools exist to remove unused CSS during the
bundling phase, keeping component styles local to their module or package helps
reduce overhead and provides better separation of concerns.

To achieve this isolation the Style Dictionary build configuration needs to
respect the three token tiers. Filtering the component properties out of the
root style sheet requires a function to include only the tokens in those tiers.

This example uses the file system path, but this approach could apply to any
token attribute, including [extensions][dtcg-extensions]. The components exist
in a separate directory, and a path check removes them from the root variables
file:

{% example "bundling-lit-design-tokens/03-isolating-component-tokens.js", "config" %}

## Applying tokens to components

Lit recommends [using the static style prop][lit-styles] for component styles to
achieve the best performance. Generating properties in CSS format doesn't align
with this recommendation and lacks a strong link between the token and the
component implementation.

Generating tokens in ECMAScript module format for use with Lit requires the
[`unsafeCSS`][lit-unsafecss] function and prevents customisation through CSS
properties.

{% example "bundling-lit-design-tokens/04-applying-tokens-to-components.js" %}

A better approach is generating button properties as CSS string exports from an
ECMAScript module. This creates a strong link to the token while keeping CSS as
the source of truth for styling.

Adding a custom format for Style Dictionary creates an export of all CSS
properties with individual exports for use in style declarations. The format
wraps each export with the `css` template string tag for use with Lit.

{% example "bundling-lit-design-tokens/05-applying-tokens-to-components.js" %}

Save the files as JavaScript or TypeScript resulting in a module like this for
the button element.

{% example "bundling-lit-design-tokens/06-applying-tokens-to-components.js" %}

In the component, add `hostProperties` to the component styles and reference
them in the component styles implementation:

{% example "bundling-lit-design-tokens/07-applying-tokens-to-components.js" %}

To override the component styles, set the property value at the element.

{% example "bundling-lit-design-tokens/08-applying-tokens-to-components.css" %}

To provide a better developer experience, the format can provide the component
with unimplemented properties with an alias as the default value.

{% exampleDiff "bundling-lit-design-tokens/06-applying-tokens-to-components.js", "bundling-lit-design-tokens/09-applying-tokens-to-components.js" %}

This makes it possible to override the properties at other levels, such as the
app root.

{% exampleDiff "bundling-lit-design-tokens/08-applying-tokens-to-components.css", "bundling-lit-design-tokens/10-applying-tokens-to-components.css" %}

## Using the light-dark function for colour schemes

To create light and dark themes, each token requires two different values. A few
approaches exist to structure tokens for different colour schemes, but currently
no standardised approach exists in the [token specification][dtcg] or Style
Dictionary.

Exporting tokens from design tools like Figma or [Tokens Studio][tokens-studio]
tends to result in a full set of tokens for each mode at the theme and component
tiers. Processing these tokens with Style Dictionary requires two independent
builds to produce separate style sheets: one for light and one for dark.

To combine the separate style sheets into one with the `light-dark` syntax
requires some post-processing.

Here's a Style Dictionary build script that creates the separate builds:

{% example "bundling-lit-design-tokens/11-using-the-light-dark-function-for.js" %}

This approach creates two directories, one for light and one for dark. Using
pattern matching in a post build script merges the tokens with light and dark
values into the light-dark function syntax to create a new variables style
sheet.

{% example "bundling-lit-design-tokens/12-using-the-light-dark-function-for.js" %}

Applying a similar approach to the ECMAScript files for each component results
in a single set of exports that works for both colour schemes.

## Build failures deliver fast feedback

Feedback from [visual regression testing][visual-testing] requires more time,
tooling, and potential cost overhead than build pipeline failures that deliver
more immediate feedback to developers.

This approach provides fast feedback and offers other benefits, such as
flexibility in property naming (including changing the token prefix) and
preventing unused or unimplemented variables from accumulating in the codebase.

## Automating CSS property documentation

The [custom elements manifest][cem] analyzer generates component documentation
using a framework plugin for Lit. To include CSS properties in the documentation
requires `@cssproperty` JS Doc tags for each property but instead of adding
these manually an [analyzer plugin][cem-plugin] can add them during the
`pacakgeLinkPhase`. The plugin requires the component tokens in JavaScript
format and maps the properties to each entry in the manifest.

{% example "bundling-lit-design-tokens/13-automating-css-property-documentation.js" %}

The resulting manifest file contains the CSS property information for each
component.

{% example "bundling-lit-design-tokens/14-automating-css-property-documentation.json" %}

Check out this [brief example][stackblitz] for a working example.

[cem]: https://custom-elements-manifest.open-wc.org/analyzer/getting-started/
[cem-plugin]:
  https://github.com/lime-soda/web-components/tree/main/support/cem-plugin-css-properties
[dtcg]: https://www.designtokens.org/tr/drafts/
[dtcg-extensions]: https://www.designtokens.org/tr/drafts/format/#extensions
[light-dark]:
  https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/light-dark
[lit]: https://lit.dev/
[lit-styles]: https://lit.dev/docs/components/styles/
[lit-unsafecss]: https://lit.dev/docs/api/styles/#unsafeCSS
[stackblitz]:
  https://stackblitz.com/edit/vitejs-vite-w8jtdtqu?file=src%2Fmy-button.ts
[style-dictionary]: https://styledictionary.com/
[three-tier-tokens]:
  https://bradfrost.com/blog/post/creating-themeable-design-systems/
[tokens-studio]: https://tokens.studio/
[visual-testing]: https://www.browserstack.com/percy/visual-regression-testing
